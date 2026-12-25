/* طبقة الحسابات والمزامنة السحابية ولوحة الشرف — Supabase Auth & Profiles */
(function () {
  "use strict";

  const GUEST_KEY = "central_exams_guest_mode_v1";
  const PROFILE_CACHE_KEY = "central_exams_profile_cache_v1";
  const GRADE_LABELS = {
    g3: "ثالث ابتدائي",
    g6: "سادس ابتدائي",
    m3: "ثالث متوسط"
  };

  let sb = null;
  let hooks = {
    render: function () {},
    showToast: function () {},
    getProgressPayload: function () { return { completedLessons: 0, quizPoints: 0, grade: "m3", progressJson: {} }; },
    applyCloudProgress: function () {},
    setGrade: function () {},
    getSkin: function () { return "calm"; }
  };

  const auth = {
    ready: false,
    user: null,
    profile: null,
    guestMode: false,
    tab: "signup", // signup | login
    otpStage: null, recoveryMode: false, // null | verify
    busy: false,
    error: "",
    info: "",
    form: {
      username: "",
      email: "",
      confirmEmail: "",
      grade: "m3",
      gender: "female",
      avatar: "star",
      otp: "", password: "", confirmPassword: "", newPassword: ""
    },
    modalOpen: false,
    modalBusy: false,
    modalErr: "",
    modalMsg: "",
    editForm: {
      username: "",
      grade: "m3",
      gender: "female",
      avatar: "star",
      code: "", newPassword: ""
    },
    lb: {
      grade: "all",
      rows: [],
      loading: false,
      loaded: false,
      error: ""
    }
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initClient() {
    if (sb) return sb;
    try {
      const cfg = window.APP_CONFIG || {};
      if (window.supabase && typeof window.supabase.createClient === "function" && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
        sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
          }
        });
      }
    } catch (_) {
      sb = null;
    }
    return sb;
  }

  function loadCachedState() {
    try {
      auth.guestMode = localStorage.getItem(GUEST_KEY) === "1";
      const raw = localStorage.getItem(PROFILE_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id) auth.profile = parsed;
      }
    } catch (_) {}
  }

  function saveProfileCache(p) {
    try {
      if (p) localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(p));
      else localStorage.removeItem(PROFILE_CACHE_KEY);
    } catch (_) {}
  }

  function setGuestMode(val) {
    auth.guestMode = !!val;
    try {
      if (val) localStorage.setItem(GUEST_KEY, "1");
      else localStorage.removeItem(GUEST_KEY);
    } catch (_) {}
  }

  function isPremiumActive(p) {
    if (!p || !p.is_premium) return false;
    if (!p.premium_until) return true;
    return new Date(p.premium_until).getTime() > Date.now();
  }

  function formatArabicDate(iso) {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" });
    } catch (_) {
      return String(iso).slice(0, 10);
    }
  }

  function renderAvatarSafe(id, size) {
    if (typeof window.renderAvatar === "function") return window.renderAvatar(id, size);
    return '<span class="avatar-ring" style="width:' + (size || 36) + 'px;height:' + (size || 36) + 'px">⭐</span>';
  }

  async function fetchProfile(userId) {
    if (!sb || !userId) return null;
    try {
      const { data, error } = await sb
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      if (error) return null;
      if (data) {
        auth.profile = data;
        saveProfileCache(data);
        return data;
      }
    } catch (_) {}
    return null;
  }

  async function upsertProfile(user, fields) {
    if (!sb || !user) return null;
    const payload = hooks.getProgressPayload ? hooks.getProgressPayload() : {};
    const row = {
      id: user.id,
      username: (fields.username || "طالب متميز").trim(),
      email: user.email || fields.email || "",
      grade: fields.grade || payload.grade || "m3",
      gender: fields.gender || "female",
      avatar: fields.avatar || "star",
      completed_lessons: Number(payload.completedLessons) || 0,
      quiz_points: Number(payload.quizPoints) || 0,
      progress_json: payload.progressJson || {},
      updated_at: new Date().toISOString()
    };
    const { data, error } = await sb
      .from("profiles")
      .upsert(row, { onConflict: "id" })
      .select()
      .single();
    if (error) throw error;
    auth.profile = data;
    saveProfileCache(data);
    return data;
  }

  async function bootstrapSession() {
    loadCachedState();
    initClient();
    if (!sb) {
      auth.ready = true;
      hooks.render();
      return;
    }
    try {
      const { data } = await sb.auth.getSession();
      const session = data && data.session;
      if (session && session.user) {
        auth.user = session.user;
        setGuestMode(false);
        const prof = await fetchProfile(session.user.id);
        if (prof) {
          if (prof.progress_json && Object.keys(prof.progress_json).length && hooks.applyCloudProgress) {
            hooks.applyCloudProgress(prof.progress_json, prof.quiz_points);
          }
          if (prof.grade && hooks.setGrade) {
            hooks.setGrade(prof.grade, true);
          }
        }
      }
    } catch (_) {
      // Offline or network unavailable — keep cached profile or guest mode smoothly
    }
    auth.ready = true;
    hooks.render();

    try {
      sb.auth.onAuthStateChange(async (event, session) => {
        if (event === "PASSWORD_RECOVERY") {
          auth.recoveryMode = true;
          auth.error = "";
          auth.info = "أدخل كلمة المرور الجديدة لحسابك الآن.";
          hooks.render();
          return;
        }
        if (event === "SIGNED_OUT") {
          auth.user = null;
          auth.profile = null;
          saveProfileCache(null);
          hooks.render();
        } else if (session && session.user) {
          auth.user = session.user;
          if (event === "SIGNED_IN" || event === "INITIAL_SESSION") {
            let pending = null;
            try {
              const rawP = window.localStorage.getItem("central_exams_pending_signup_v1");
              if (rawP) pending = JSON.parse(rawP);
            } catch (_) {}
            if (pending && (!pending.email || pending.email === (session.user.email || "").toLowerCase())) {
              const row = {
                id: session.user.id,
                username: pending.username || (session.user.email || "طالب").split("@")[0],
                email: session.user.email || pending.email || "",
                grade: GRADE_LABELS[pending.grade] ? pending.grade : "m3",
                gender: pending.gender === "male" ? "male" : "female",
                avatar: pending.avatar || "star",
                updated_at: new Date().toISOString()
              };
              const { data: upData } = await sb.from("profiles").upsert(row, { onConflict: "id" }).select("*").maybeSingle();
              auth.profile = upData || row;
              saveProfileCache(auth.profile);
              try { window.localStorage.removeItem("central_exams_pending_signup_v1"); } catch (_) {}
            } else if (!auth.profile) {
              const prof = await fetchProfile(session.user.id);
              if (prof) {
                auth.profile = prof;
                saveProfileCache(prof);
              }
            }
            auth.guest = false;
            try { window.localStorage.removeItem(GUEST_KEY); } catch (_) {}
            if (auth.profile && hooks.onSignedIn) hooks.onSignedIn(auth.profile);
            hooks.render();
          }
        }
      });
    } catch (_) {}
  }

  // === Cloud Progress Sync (debounced, non-blocking) ===
  let syncTimer = null;
  function syncCloudProgress(payload) {
    if (!sb || !auth.user) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(async () => {
      try {
        const p = payload || (hooks.getProgressPayload ? hooks.getProgressPayload() : null);
        if (!p || !auth.user) return;
        const completed = Number(p.completedLessons) || 0;
        const qPoints = Number(p.quizPoints) || 0;
        const patch = {
          completed_lessons: completed,
          quiz_points: qPoints,
          progress_json: p.progressJson || {},
          updated_at: new Date().toISOString()
        };
        if (p.grade && GRADE_LABELS[p.grade]) patch.grade = p.grade;
        const { data, error } = await sb
          .from("profiles")
          .update(patch)
          .eq("id", auth.user.id)
          .select()
          .maybeSingle();
        if (!error && data) {
          auth.profile = data;
          saveProfileCache(data);
        }
      } catch (_) {
        // Silent fail when offline
      }
    }, 600);
  }

  window.syncCloudProgress = syncCloudProgress;

  // === OTP Send & Verify ===
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  async function handleAuthSubmit() {
    auth.error = "";
    auth.info = "";
    const email = (auth.form.email || "").trim().toLowerCase();
    const password = String(auth.form.password || "");

    if (auth.tab === "forgot") {
      if (!isValidEmail(email)) {
        auth.error = "يرجى إدخال بريدك الإلكتروني المسجّل لاستعادة كلمة المرور.";
        hooks.render();
        return;
      }
      initClient();
      if (!sb) {
        auth.error = "تعذّر الاتصال بالخادم حاليًا. تأكد من الإنترنت وحاول مجددًا.";
        hooks.render();
        return;
      }
      auth.busy = true;
      hooks.render();
      try {
        const redirectUrl = (window.location.origin && window.location.origin !== "null")
          ? (window.location.origin + window.location.pathname)
          : undefined;
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl });
        if (error) {
          const msg = String(error.message || "");
          if (/rate limit|seconds|too many/i.test(msg)) {
            auth.error = "تم إرسال رسالة استعادة قبل قليل — انتظر دقيقة ثم حاول مجددًا.";
          } else {
            auth.error = "تعذّر إرسال رابط الاستعادة: " + msg;
          }
        } else {
          auth.info = "تم إرسال رابط استعادة كلمة المرور إلى " + email + " — افتحه من بريدك لتعيين كلمة مرور جديدة.";
        }
      } catch (_) {
        auth.error = "حدث خطأ في الاتصال بالإنترنت.";
      } finally {
        auth.busy = false;
        hooks.render();
      }
      return;
    }

    if (auth.tab === "signup") {
      const uname = (auth.form.username || "").trim();
      const confirmEmail = (auth.form.confirmEmail || "").trim().toLowerCase();
      const confirmPass = String(auth.form.confirmPassword || "");
      if (uname.length < 2 || uname.length > 24) {
        auth.error = "يرجى كتابة اسم المستخدم (من حرفين إلى 24 حرفًا).";
        hooks.render();
        return;
      }
      if (!isValidEmail(email)) {
        auth.error = "يرجى إدخال بريد إلكتروني صحيح.";
        hooks.render();
        return;
      }
      if (email !== confirmEmail) {
        auth.error = "البريد الإلكتروني وتأكيد البريد غير متطابقين! يرجى التحقق منهما.";
        hooks.render();
        return;
      }
      if (password.length < 6) {
        auth.error = "كلمة المرور يجب أن تكون 6 أحرف أو أرقام على الأقل.";
        hooks.render();
        return;
      }
      if (password !== confirmPass) {
        auth.error = "كلمة المرور وتأكيدها غير متطابقين.";
        hooks.render();
        return;
      }
    } else {
      if (!isValidEmail(email)) {
        auth.error = "يرجى إدخال بريد إلكتروني صحيح.";
        hooks.render();
        return;
      }
      if (password.length < 6) {
        auth.error = "يرجى إدخال كلمة المرور (6 أحرف على الأقل).";
        hooks.render();
        return;
      }
    }

    initClient();
    if (!sb) {
      auth.error = "تعذّر الاتصال بالخادم حاليًا (تأكد من الاتصال بالإنترنت، أو استخدم التصفح كضيف).";
      hooks.render();
      return;
    }

    auth.busy = true;
    hooks.render();
    try {
      const redirectUrl = (window.location.origin && window.location.origin !== "null")
        ? (window.location.origin + window.location.pathname)
        : undefined;

      if (auth.tab === "signup") {
        const pendingData = {
          email: email,
          username: (auth.form.username || "").trim(),
          grade: auth.form.grade || "m3",
          gender: auth.form.gender || "female",
          avatar: auth.form.avatar || "star"
        };
        try {
          window.localStorage.setItem("central_exams_pending_signup_v1", JSON.stringify(pendingData));
        } catch (_) {}

        const { data, error } = await sb.auth.signUp({
          email: email,
          password: password,
          options: { emailRedirectTo: redirectUrl }
        });
        if (error) {
          const msg = String(error.message || "");
          if (/already registered|already exists/i.test(msg)) {
            auth.error = "هذا البريد مسجّل مسبقًا! جرّب «تسجيل الدخول» أو «نسيت كلمة المرور».";
          } else if (/rate limit|seconds|too many/i.test(msg)) {
            auth.error = "تم إرسال طلب قبل قليل — انتظر لحظات ثم حاول مجددًا.";
          } else {
            auth.error = "تعذّر إنشاء الحساب: " + msg;
          }
        } else if (data && data.session && data.user) {
          auth.user = data.user;
          const row = {
            id: data.user.id,
            username: pendingData.username,
            email: email,
            grade: GRADE_LABELS[pendingData.grade] ? pendingData.grade : "m3",
            gender: pendingData.gender === "male" ? "male" : "female",
            avatar: pendingData.avatar || "star",
            updated_at: new Date().toISOString()
          };
          const { data: upData } = await sb.from("profiles").upsert(row, { onConflict: "id" }).select("*").maybeSingle();
          auth.profile = upData || row;
          saveProfileCache(auth.profile);
          try { window.localStorage.removeItem("central_exams_pending_signup_v1"); } catch (_) {}
          setGuestMode(false);
          auth.form.password = "";
          auth.form.confirmPassword = "";
          if (hooks.onSignedIn) hooks.onSignedIn(auth.profile);
          hooks.showToast("أهلاً بك يا " + auth.profile.username + "! تم إنشاء حسابك بنجاح 🎉");
        } else {
          auth.info = "تم إنشاء الحساب! أرسلنا رسالة تأكيد إلى " + email + " — افتح الرابط في بريدك لتفعيل الحساب والدخول.";
        }
      } else {
        const { data, error } = await sb.auth.signInWithPassword({
          email: email,
          password: password
        });
        if (error || !data || !data.user) {
          const msg = String((error && error.message) || "");
          if (/invalid login credentials/i.test(msg)) {
            auth.error = "البريد الإلكتروني أو كلمة المرور غير صحيحة. تأكد منهما أو اضغط «نسيت كلمة المرور».";
          } else if (/email not confirmed/i.test(msg)) {
            auth.error = "يرجى تأكيد البريد الإلكتروني أولًا من الرسالة المرسلة إليك، أو إيقاف شرط تأكيد الإيميل في إعدادات Supabase.";
          } else {
            auth.error = "تعذّر تسجيل الدخول: " + msg;
          }
        } else {
          auth.user = data.user;
          let prof = await fetchProfile(data.user.id);
          if (!prof) {
            const fallbackRow = {
              id: data.user.id,
              username: (email.split("@")[0] || "طالب"),
              email: email,
              grade: "m3",
              gender: "female",
              avatar: "star",
              updated_at: new Date().toISOString()
            };
            const { data: upData } = await sb.from("profiles").upsert(fallbackRow, { onConflict: "id" }).select("*").maybeSingle();
            prof = upData || fallbackRow;
          }
          auth.profile = prof;
          saveProfileCache(prof);
          setGuestMode(false);
          auth.form.password = "";
          if (hooks.onSignedIn) hooks.onSignedIn(prof);
          hooks.showToast("مرحبًا بعودتك يا " + prof.username + " 👋");
        }
      }
    } catch (err) {
      auth.error = "حدث خطأ في الاتصال بالإنترنت. حاول مجددًا أو تصفّح كضيف.";
    } finally {
      auth.busy = false;
      hooks.render();
    }
  }

  async function handleUpdateRecoveredPassword() {
    auth.error = "";
    auth.info = "";
    const np = String(auth.form.newPassword || "");
    if (np.length < 6) {
      auth.error = "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.";
      hooks.render();
      return;
    }
    initClient();
    if (!sb) return;
    auth.busy = true;
    hooks.render();
    try {
      const { error } = await sb.auth.updateUser({ password: np });
      if (error) {
        auth.error = "تعذّر تحديث كلمة المرور: " + error.message;
      } else {
        auth.recoveryMode = false;
        auth.form.newPassword = "";
        if (auth.user) await fetchProfile(auth.user.id);
        hooks.showToast("تم تحديث كلمة المرور بنجاح ✓");
      }
    } catch (_) {
      auth.error = "حدث خطأ في الاتصال.";
    } finally {
      auth.busy = false;
      hooks.render();
    }
  }

  async function handleVerifyOtp() {
    auth.error = "";
    const email = (auth.form.email || "").trim().toLowerCase();
    const token = String(auth.form.otp || "").replace(/\s+/g, "");
    if (!/^\d{6,8}$/.test(token)) {
      auth.error = "يرجى إدخال رمز التفعيل المكوّن من 6 إلى 8 أرقام.";
      hooks.render();
      return;
    }

    initClient();
    if (!sb) {
      auth.error = "لا يوجد اتصال بالخادم حاليًا.";
      hooks.render();
      return;
    }

    auth.busy = true;
    hooks.render();
    try {
      const { data, error } = await sb.auth.verifyOtp({
        email: email,
        token: token,
        type: "email"
      });
      if (error || !data || !data.user) {
        auth.error = "رمز التفعيل غير صحيح أو منتهي الصلاحية. تأكد من الرقم أو أعد الإرسال.";
        auth.busy = false;
        hooks.render();
        return;
      }

      auth.user = data.user;
      setGuestMode(false);

      if (auth.tab === "signup") {
        try {
          await upsertProfile(data.user, {
            username: auth.form.username,
            email: email,
            grade: auth.form.grade,
            gender: auth.form.gender,
            avatar: auth.form.avatar
          });
          if (hooks.setGrade) hooks.setGrade(auth.form.grade, true);
        } catch (profErr) {
          // Even if schema isn't run yet, let user enter and notify softly
          auth.profile = {
            id: data.user.id,
            username: auth.form.username.trim(),
            email: email,
            grade: auth.form.grade,
            gender: auth.form.gender,
            avatar: auth.form.avatar,
            completed_lessons: 0,
            quiz_points: 0,
            total_score: 0,
            is_premium: false
          };
          saveProfileCache(auth.profile);
          if (hooks.setGrade) hooks.setGrade(auth.form.grade, true);
        }
        hooks.showToast("مرحبًا بك يا " + auth.form.username.trim() + "! تم إنشاء حسابك بنجاح 🎉");
      } else {
        let prof = await fetchProfile(data.user.id);
        if (!prof) {
          const fallbackName = email.split("@")[0].slice(0, 20) || "طالب متميز";
          try {
            prof = await upsertProfile(data.user, {
              username: fallbackName,
              email: email,
              grade: "m3",
              gender: "female",
              avatar: "star"
            });
          } catch (_) {
            prof = { id: data.user.id, username: fallbackName, email: email, grade: "m3", gender: "female", avatar: "star", is_premium: false };
            auth.profile = prof;
          }
        }
        if (prof && prof.progress_json && Object.keys(prof.progress_json).length && hooks.applyCloudProgress) {
          hooks.applyCloudProgress(prof.progress_json, prof.quiz_points);
        }
        if (prof && prof.grade && hooks.setGrade) {
          hooks.setGrade(prof.grade, true);
        }
        hooks.showToast("أهلًا بعودتك يا " + (prof ? prof.username : "بطل") + " 👋");
      }

      auth.otpStage = null;
      auth.form.otp = "";
      auth.info = "";
      auth.error = "";
    } catch (_) {
      auth.error = "تعذّر التحقق من الرمز. يرجى المحاولة مجددًا.";
    } finally {
      auth.busy = false;
      hooks.render();
    }
  }

  // === Leaderboard ===
  async function loadLeaderboard(gradeFilter) {
    if (gradeFilter) auth.lb.grade = gradeFilter;
    initClient();
    if (!sb) {
      auth.lb.error = "تحتاج لوحة الشرف إلى اتصال بالإنترنت لعرض الترتيب المباشر.";
      auth.lb.loaded = true;
      hooks.render();
      return;
    }
    auth.lb.loading = true;
    auth.lb.error = "";
    hooks.render();
    try {
      const { data, error } = await sb.rpc("get_leaderboard", { p_grade: auth.lb.grade });
      if (error) {
        auth.lb.error = "لم يتم تفعيل جدول لوحة الشرف بعد في Supabase (تأكد من تشغيل ملف supabase-schema.sql في SQL Editor).";
        auth.lb.rows = [];
      } else {
        auth.lb.rows = Array.isArray(data) ? data : [];
      }
    } catch (_) {
      auth.lb.error = "تعذّر جلب لوحة الشرف حاليًا. تحقق من اتصالك بالإنترنت.";
      auth.lb.rows = [];
    } finally {
      auth.lb.loading = false;
      auth.lb.loaded = true;
      hooks.render();
    }
  }

  // === Account Modal Actions ===
  function openAccountModal() {
    if (!auth.user) {
      setGuestMode(false);
      auth.tab = "signup";
      auth.otpStage = null;
      auth.error = "";
      auth.info = "";
      hooks.render();
      return;
    }
    const p = auth.profile || {};
    auth.editForm = {
      username: p.username || "",
      grade: p.grade || "m3",
      gender: p.gender || "female",
      avatar: p.avatar || "star",
      code: ""
    };
    auth.modalErr = "";
    auth.modalMsg = "";
    auth.modalOpen = true;
    hooks.render();
  }

  async function saveProfileEdits() {
    auth.modalErr = "";
    auth.modalMsg = "";
    const uname = (auth.editForm.username || "").trim();
    if (uname.length < 2 || uname.length > 24) {
      auth.modalErr = "يرجى كتابة اسم المستخدم (من حرفين إلى 24 حرفًا).";
      hooks.render();
      return;
    }
    initClient();
    if (!sb || !auth.user) {
      auth.modalErr = "لا يوجد اتصال بالخادم حاليًا.";
      hooks.render();
      return;
    }
    auth.modalBusy = true;
    hooks.render();
    try {
      const grade = GRADE_LABELS[auth.editForm.grade] ? auth.editForm.grade : "m3";
      const gender = auth.editForm.gender === "male" ? "male" : "female";
      const avatar = auth.editForm.avatar || "star";
      const row = {
        id: auth.user.id,
        email: auth.user.email || (auth.profile && auth.profile.email) || "",
        username: uname,
        grade: grade,
        gender: gender,
        avatar: avatar,
        updated_at: new Date().toISOString()
      };
      const { data, error } = await sb
        .from("profiles")
        .upsert(row, { onConflict: "id" })
        .select("*")
        .maybeSingle();
      if (error) {
        auth.modalErr = "تعذّر حفظ التعديلات: " + error.message;
      } else {
        auth.profile = data || Object.assign({}, auth.profile || {}, row);
        saveProfileCache(auth.profile);
        if (hooks.setGrade) hooks.setGrade(grade, true);
        auth.modalMsg = "✓ تم حفظ بياناتك والأفاتار بنجاح!";
        hooks.showToast("تم حفظ التعديلات ✓");
      }
    } catch (_) {
      auth.modalErr = "حدث خطأ أثناء الاتصال بالخادم.";
    } finally {
      auth.modalBusy = false;
      hooks.render();
    }
  }

  async function handleChangePasswordFromModal() {
    auth.modalErr = "";
    auth.modalMsg = "";
    const np = String(auth.editForm.newPassword || "");
    if (np.length < 6) {
      auth.modalErr = "كلمة المرور الجديدة يجب أن تكون 6 أحرف أو أرقام على الأقل.";
      hooks.render();
      return;
    }
    initClient();
    if (!sb || !auth.user) {
      auth.modalErr = "يجب تسجيل الدخول أولًا لتغيير كلمة المرور.";
      hooks.render();
      return;
    }
    auth.modalBusy = true;
    hooks.render();
    try {
      const { error } = await sb.auth.updateUser({ password: np });
      if (error) {
        auth.modalErr = "تعذّر تحديث كلمة المرور: " + error.message;
      } else {
        auth.editForm.newPassword = "";
        auth.modalMsg = "🔐 تم تعيين كلمة المرور الجديدة بنجاح! يمكنك استخدامها في تسجيل الدخول من أي جهاز.";
        hooks.showToast("تم حفظ كلمة المرور الجديدة ✓");
      }
    } catch (_) {
      auth.modalErr = "حدث خطأ أثناء الاتصال بالخادم.";
    } finally {
      auth.modalBusy = false;
      hooks.render();
    }
  }

  async function redeemCode() {
    auth.modalErr = "";
    auth.modalMsg = "";
    const code = (auth.editForm.code || "").trim().toUpperCase();
    if (!code) {
      auth.modalErr = "يرجى إدخال كود التفعيل أولًا (مثال: TEST-2026-01).";
      hooks.render();
      return;
    }
    initClient();
    if (!sb || !auth.user) {
      auth.modalErr = "يجب تسجيل الدخول أولًا لتفعيل الكود.";
      hooks.render();
      return;
    }
    auth.modalBusy = true;
    hooks.render();
    try {
      const { data, error } = await sb.rpc("redeem_activation_code", { p_code: code });
      if (error) {
        auth.modalErr = "تعذّر التحقق من الكود (تأكد من تشغيل supabase-schema.sql).";
      } else if (data && data.ok) {
        await fetchProfile(auth.user.id);
        auth.editForm.code = "";
        auth.modalMsg = "🎉 تم تفعيل «" + (data.plan_label || "الاشتراك") + "» بنجاح حتى " + formatArabicDate(data.premium_until) + "!";
        hooks.showToast("تم تفعيل اشتراكك بنجاح ★");
      } else {
        auth.modalErr = (data && data.error) || "كود التفعيل غير صالح.";
      }
    } catch (_) {
      auth.modalErr = "حدث خطأ أثناء الاتصال بالخادم.";
    } finally {
      auth.modalBusy = false;
      hooks.render();
    }
  }

  async function handleSignOut() {
    try {
      if (sb) await sb.auth.signOut();
    } catch (_) {}
    auth.user = null;
    auth.profile = null;
    auth.modalOpen = false;
    setGuestMode(false);
    saveProfileCache(null);
    auth.tab = "login";
    auth.otpStage = null;
    auth.error = "";
    auth.info = "";
    hooks.showToast("تم تسجيل الخروج بنجاح");
    hooks.render();
  }

  // === Renderers ===
  function renderAvatarGrid(selectedId, actionName) {
    const list = window.AVATARS || [];
    return (
      '<div class="avatar-grid" role="radiogroup" aria-label="اختر صورتك الشخصية">' +
        list.map((av) => {
          const sel = av.id === selectedId ? " selected" : "";
          return (
            '<button type="button" class="avatar-opt' + sel + '" data-action="' + actionName + '" data-val="' + esc(av.id) + '" title="' + esc(av.label) + '" aria-pressed="' + (sel ? "true" : "false") + '">' +
              renderAvatarSafe(av.id, 46) +
              '<span class="avatar-opt-label">' + esc(av.label) + '</span>' +
            '</button>'
          );
        }).join("") +
      '</div>'
    );
  }

  function renderWelcomeView() {
    const skin = hooks.getSkin ? hooks.getSkin() : "calm";
    const f = auth.form;
    const isSignup = auth.tab === "signup";
    const inVerify = auth.otpStage === "verify";

    let formBody = "";
    if (auth.recoveryMode) {
      formBody = (
        '<form id="auth-recovery-form" class="auth-form" novalidate>' +
          '<div class="otp-banner">' +
            '<div class="otp-banner-icon">🔐</div>' +
            '<div>' +
              '<div class="otp-banner-title">تعيين كلمة مرور جديدة</div>' +
              '<div class="otp-banner-sub">أدخل كلمة المرور الجديدة لحسابك</div>' +
            '</div>' +
          '</div>' +
          '<label class="auth-field">' +
            '<span>كلمة المرور الجديدة (6 أحرف فأكثر)</span>' +
            '<input id="auth-new-pass" type="password" autocomplete="new-password" minlength="6" placeholder="••••••" value="' + esc(f.newPassword) + '" class="auth-input" dir="ltr" required />' +
          '</label>' +
          (auth.error ? '<div class="auth-alert is-err">⚠️ ' + esc(auth.error) + '</div>' : '') +
          (auth.info ? '<div class="auth-alert is-ok">✓ ' + esc(auth.info) + '</div>' : '') +
          '<button type="submit" class="btn btn-primary auth-submit" ' + (auth.busy ? 'disabled' : '') + '>' +
            (auth.busy ? 'جارٍ الحفظ...' : '✓ حفظ كلمة المرور والدخول') +
          '</button>' +
        '</form>'
      );
    } else if (auth.tab === "forgot") {
      formBody = (
        '<form id="auth-send-form" class="auth-form" novalidate>' +
          '<label class="auth-field">' +
            '<span>البريد الإلكتروني المسجّل</span>' +
            '<input id="auth-email" type="email" autocomplete="email" placeholder="name@example.com" value="' + esc(f.email) + '" class="auth-input" dir="ltr" required />' +
          '</label>' +
          '<div class="auth-hint">سنرسل لك رابطًا على بريدك الإلكتروني لتعيين كلمة مرور جديدة فورًا.</div>' +
          (auth.error ? '<div class="auth-alert is-err">⚠️ ' + esc(auth.error) + '</div>' : '') +
          (auth.info ? '<div class="auth-alert is-ok">✓ ' + esc(auth.info) + '</div>' : '') +
          '<button type="submit" class="btn btn-primary auth-submit" ' + (auth.busy ? 'disabled' : '') + '>' +
            (auth.busy ? 'جارٍ الإرسال...' : '📩 إرسال رابط استعادة كلمة المرور') +
          '</button>' +
          '<div class="auth-sub-actions">' +
            '<button type="button" class="btn btn-soft" data-action="auth-tab" data-val="login">← العودة لتسجيل الدخول</button>' +
          '</div>' +
        '</form>'
      );
    } else if (isSignup) {
      formBody = (
        '<form id="auth-send-form" class="auth-form" novalidate>' +
          '<label class="auth-field">' +
            '<span>اسم المستخدم (يظهر في لوحة الشرف)</span>' +
            '<input id="auth-username" type="text" minlength="2" maxlength="24" placeholder="مثال: سارة المتميزة أو عمر البطل" value="' + esc(f.username) + '" class="auth-input" required />' +
          '</label>' +
          '<div class="auth-row-2">' +
            '<label class="auth-field">' +
              '<span>البريد الإلكتروني (لاستعادة كلمة المرور)</span>' +
              '<input id="auth-email" type="email" autocomplete="email" placeholder="name@example.com" value="' + esc(f.email) + '" class="auth-input" dir="ltr" required />' +
            '</label>' +
            '<label class="auth-field">' +
              '<span>تأكيد البريد الإلكتروني</span>' +
              '<input id="auth-confirm-email" type="email" autocomplete="email" placeholder="أعد كتابة البريد للتأكيد" value="' + esc(f.confirmEmail) + '" class="auth-input" dir="ltr" required />' +
            '</label>' +
          '</div>' +
          '<div class="auth-row-2">' +
            '<label class="auth-field">' +
              '<span>كلمة المرور (6 أحرف فأكثر)</span>' +
              '<input id="auth-password" type="password" autocomplete="new-password" minlength="6" placeholder="••••••" value="' + esc(f.password) + '" class="auth-input" dir="ltr" required />' +
            '</label>' +
            '<label class="auth-field">' +
              '<span>تأكيد كلمة المرور</span>' +
              '<input id="auth-confirm-password" type="password" autocomplete="new-password" minlength="6" placeholder="أعد كتابة كلمة المرور" value="' + esc(f.confirmPassword) + '" class="auth-input" dir="ltr" required />' +
            '</label>' +
          '</div>' +
          '<div class="auth-row-2">' +
            '<div class="auth-field">' +
              '<span>الصف الدراسي</span>' +
              '<div class="choice-pills">' +
                '<button type="button" class="choice-pill' + (f.grade === "g3" ? " active" : "") + '" data-action="auth-grade" data-val="g3">🌱 ثالث ابتدائي</button>' +
                '<button type="button" class="choice-pill' + (f.grade === "g6" ? " active" : "") + '" data-action="auth-grade" data-val="g6">🚀 سادس ابتدائي</button>' +
                '<button type="button" class="choice-pill' + (f.grade === "m3" ? " active" : "") + '" data-action="auth-grade" data-val="m3">🎓 ثالث متوسط</button>' +
              '</div>' +
            '</div>' +
            '<div class="auth-field">' +
              '<span>الجنس</span>' +
              '<div class="choice-pills">' +
                '<button type="button" class="choice-pill' + (f.gender === "female" ? " active" : "") + '" data-action="auth-gender" data-val="female">👩‍🎓 طالبة</button>' +
                '<button type="button" class="choice-pill' + (f.gender === "male" ? " active" : "") + '" data-action="auth-gender" data-val="male">👨‍🎓 طالب</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="auth-field">' +
            '<span>اختر صورتك الشخصية (أفاتار بأسلوب الألعاب)</span>' +
            renderAvatarGrid(f.avatar, "auth-avatar") +
          '</div>' +
          (auth.error ? '<div class="auth-alert is-err">⚠️ ' + esc(auth.error) + '</div>' : '') +
          (auth.info ? '<div class="auth-alert is-ok">✓ ' + esc(auth.info) + '</div>' : '') +
          '<button type="submit" class="btn btn-primary auth-submit" ' + (auth.busy ? 'disabled' : '') + '>' +
            (auth.busy ? 'جارٍ إنشاء الحساب...' : '✨ إنشاء الحساب والدخول فورًا') +
          '</button>' +
        '</form>'
      );
    } else {
      formBody = (
        '<form id="auth-send-form" class="auth-form" novalidate>' +
          '<label class="auth-field">' +
            '<span>البريد الإلكتروني</span>' +
            '<input id="auth-email" type="email" autocomplete="email" placeholder="name@example.com" value="' + esc(f.email) + '" class="auth-input" dir="ltr" required />' +
          '</label>' +
          '<label class="auth-field">' +
            '<span>كلمة المرور</span>' +
            '<input id="auth-password" type="password" autocomplete="current-password" minlength="6" placeholder="••••••" value="' + esc(f.password) + '" class="auth-input" dir="ltr" required />' +
          '</label>' +
          (auth.error ? '<div class="auth-alert is-err">⚠️ ' + esc(auth.error) + '</div>' : '') +
          (auth.info ? '<div class="auth-alert is-ok">✓ ' + esc(auth.info) + '</div>' : '') +
          '<button type="submit" class="btn btn-primary auth-submit" ' + (auth.busy ? 'disabled' : '') + '>' +
            (auth.busy ? 'جارٍ تسجيل الدخول...' : '🔑 تسجيل الدخول') +
          '</button>' +
          '<div class="auth-sub-actions">' +
            '<button type="button" class="btn btn-soft" data-action="auth-tab" data-val="forgot">نسيت كلمة المرور؟ استعادتها عبر البريد</button>' +
          '</div>' +
        '</form>'
      );
    }

    return (
      '<div class="welcome-shell">' +
        '<div class="welcome-top">' +
          '<div class="welcome-brand">' +
            '<img src="./icons/icon-192.png" alt="شعار المنصة" width="38" height="38" class="welcome-logo" />' +
            '<div>' +
              '<div class="welcome-brand-title">الاختبارات المركزية ونافس</div>' +
              '<div class="welcome-brand-sub">منصة المذاكرة التفاعلية الذكية</div>' +
            '</div>' +
          '</div>' +
          '<div class="segmented" aria-label="تغيير الثيم">' +
            '<button class="seg-btn' + (skin === "calm" ? " active" : "") + '" data-action="skin" data-val="calm">🌿 الهادئ</button>' +
            '<button class="seg-btn' + (skin === "night" ? " active" : "") + '" data-action="skin" data-val="night">🌙 الليلي</button>' +
          '</div>' +
        '</div>' +

        '<section class="welcome-hero">' +
          '<span class="welcome-kicker">✨ طريقك الأسرع للدرجة الكاملة</span>' +
          '<h1>استعدّ بثقة للاختبارات المركزية ونافس وتصدّر لوحة الشرف!</h1>' +
          '<p>شروحات مبسّطة، رسومات توضيحية، بطاقات استذكار، اختبارات محاكاة بمؤقّت، وحفظ تلقائي لإنجازك عبر جميع أجهزتك.</p>' +
          '<div class="welcome-stats">' +
            '<span class="w-stat">🎓 3 صفوف دراسية</span>' +
            '<span class="w-stat">📚 10 مواد مركزية</span>' +
            '<span class="w-stat">📖 80 درسًا مشروحًا</span>' +
            '<span class="w-stat">🎨 28 رسمًا توضيحيًا</span>' +
            '<span class="w-stat">⏱ اختبارات محاكاة</span>' +
            '<span class="w-stat">🏆 لوحة الشرف</span>' +
          '</div>' +
        '</section>' +

        '<section class="card auth-card">' +
          '<div class="auth-tabs" role="tablist">' +
            '<button type="button" class="auth-tab' + (isSignup ? " active" : "") + '" data-action="auth-tab" data-val="signup">✨ إنشاء حساب جديد</button>' +
            '<button type="button" class="auth-tab' + (!isSignup ? " active" : "") + '" data-action="auth-tab" data-val="login">🔑 تسجيل الدخول</button>' +
          '</div>' +
          formBody +
          '<div class="auth-divider"><span>أو</span></div>' +
          '<button type="button" class="btn btn-soft auth-guest-btn" data-action="auth-guest">👀 التصفح كضيف (تجربة سريعة بدون تسجيل)</button>' +
        '</section>' +
      '</div>'
    );
  }

  function renderProfileBar() {
    if (auth.user) {
      const p = auth.profile || { username: auth.user.email || "طالب متميز", grade: "m3", avatar: "star", is_premium: false, total_score: 0 };
      const prem = isPremiumActive(p);
      return (
        '<div class="profile-bar no-print">' +
          '<div class="profile-bar-info">' +
            renderAvatarSafe(p.avatar, 38) +
            '<div>' +
              '<div class="profile-bar-name">' + esc(p.username) + '</div>' +
              '<div class="profile-bar-meta">' +
                '<span class="p-badge">' + esc(GRADE_LABELS[p.grade] || "ثالث متوسط") + '</span>' +
                '<span class="p-badge ' + (prem ? 'is-premium' : '') + '">' + (prem ? '★ مشترك' : 'مجاني') + '</span>' +
                (p.total_score != null ? '<span class="p-badge is-pts">⚡ ' + Number(p.total_score || 0) + ' نقطة</span>' : '') +
              '</div>' +
            '</div>' +
          '</div>' +
          ((auth.profile && auth.profile.is_admin) ? '<button type="button" class="btn btn-sm adm-entry-btn" data-action="nav" data-val="admin">🛡️ الإدارة</button>' : '') +
          '<button type="button" class="btn btn-soft btn-sm" data-action="account-open">⚙️ حسابي</button>' +
        '</div>'
      );
    }

    return (
      '<div class="profile-bar is-guest no-print">' +
        '<div class="profile-bar-info">' +
          renderAvatarSafe("star", 34) +
          '<div>' +
            '<div class="profile-bar-name">وضع الضيف</div>' +
            '<div class="profile-bar-meta">سجّل دخولك لحفظ تقدمك سحابيًا والمنافسة في لوحة الشرف 🏆</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="account-open">تسجيل الدخول / إنشاء حساب</button>' +
      '</div>'
    );
  }

  function renderLeaderboardView() {
    const lb = auth.lb;
    const filters = [
      { id: "all", label: "الكل" },
      { id: "g3", label: "🌱 ثالث ابتدائي" },
      { id: "g6", label: "🚀 سادس ابتدائي" },
      { id: "m3", label: "🎓 ثالث متوسط" }
    ];

    let bodyHtml = "";
    if (lb.loading) {
      bodyHtml = '<div class="card empty-state"><div class="empty-icon">⏳</div><h3>جارٍ تحميل لوحة الشرف...</h3><p>يتم جلب أحدث ترتيب للأبطال من السحابة.</p></div>';
    } else if (lb.error) {
      bodyHtml = (
        '<div class="card empty-state">' +
          '<div class="empty-icon">📡</div>' +
          '<h3>تعذّر تحميل لوحة الشرف</h3>' +
          '<p>' + esc(lb.error) + '</p>' +
          '<button class="btn btn-primary" data-action="lb-refresh">🔄 إعادة المحاولة</button>' +
        '</div>'
      );
    } else if (!lb.rows.length) {
      bodyHtml = (
        '<div class="card empty-state">' +
          '<div class="empty-icon">🏆</div>' +
          '<h3>كن أول المتصدرين في لوحة الشرف!</h3>' +
          '<p>أكمل الدروس وخُض الاختبارات التجريبية لتجمع النقاط وتظهر في الصدارة.</p>' +
          (!auth.user ? '<button class="btn btn-primary" data-action="account-open">✨ أنشئ حسابك الآن</button>' : '') +
        '</div>'
      );
    } else {
      bodyHtml = (
        '<div class="lb-list">' +
          lb.rows.map((row, idx) => {
            const rank = idx + 1;
            const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "#" + rank;
            const isMe = auth.user && row.id === auth.user.id;
            return (
              '<div class="card lb-row' + (isMe ? " is-me" : "") + (rank <= 3 ? " is-top" : "") + '">' +
                '<div class="lb-rank">' + medal + '</div>' +
                renderAvatarSafe(row.avatar, 44) +
                '<div class="lb-user">' +
                  '<div class="lb-name">' +
                    esc(row.username) +
                    (isMe ? ' <span class="p-badge is-me-tag">أنت</span>' : '') +
                    (row.is_premium ? ' <span class="p-badge is-premium">★ مشترك</span>' : '') +
                  '</div>' +
                  '<div class="lb-sub">' +
                    esc(GRADE_LABELS[row.grade] || row.grade) +
                    ' • ✓ ' + Number(row.completed_lessons || 0) + ' درسًا' +
                    ' • 🎯 ' + Number(row.quiz_points || 0) + ' نقطة اختبار' +
                  '</div>' +
                '</div>' +
                '<div class="lb-score">' +
                  '<div class="lb-score-val">' + Number(row.total_score || 0) + '</div>' +
                  '<div class="lb-score-lbl">نقطة</div>' +
                '</div>' +
              '</div>'
            );
          }).join("") +
        '</div>'
      );
    }

    return (
      '<section class="card lb-header">' +
        '<div class="lb-header-top">' +
          '<div>' +
            '<h2>🏆 لوحة الشرف — ترتيب الطلاب</h2>' +
            '<p>كل درس مكتمل = <strong>10 نقاط</strong> • كل إجابة صحيحة في الاختبار التجريبي = <strong>5 نقاط</strong></p>' +
          '</div>' +
          '<button class="btn btn-soft btn-sm" data-action="lb-refresh">🔄 تحديث</button>' +
        '</div>' +
        '<div class="unit-pills lb-filters">' +
          filters.map((fl) => (
            '<button class="pill' + (lb.grade === fl.id ? " active" : "") + '" data-action="lb-filter" data-val="' + fl.id + '">' + fl.label + '</button>'
          )).join("") +
        '</div>' +
      '</section>' +
      bodyHtml
    );
  }

  function renderAccountModal() {
    if (!auth.modalOpen || !auth.user) return "";
    const p = auth.profile || {};
    const prem = isPremiumActive(p);
    const ef = auth.editForm;

    return (
      '<div class="modal-backdrop no-print" data-action="account-close-bg">' +
        '<div class="card modal-card" role="dialog" aria-modal="true" aria-label="إعدادات الحساب">' +
          '<div class="modal-head">' +
            '<div style="display:flex;align-items:center;gap:10px">' +
              renderAvatarSafe(ef.avatar, 44) +
              '<div>' +
                '<h3>حسابي واشتراكي</h3>' +
                '<div class="modal-email" dir="ltr">' + esc(auth.user.email || p.email || "") + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-soft btn-sm" data-action="account-close">✕</button>' +
          '</div>' +

          '<div class="sub-status-box ' + (prem ? 'is-premium' : '') + '">' +
            '<div>' +
              '<div class="sub-status-title">' + (prem ? '★ اشتراكك فعّال (مشترك مميز)' : 'الباقة الحالية: مجاني') + '</div>' +
              '<div class="sub-status-sub">' +
                (prem && p.premium_until ? 'سارٍ حتى: ' + formatArabicDate(p.premium_until) : 'أدخل كود تفعيل الاشتراك أدناه للحصول على شارة ★ مشترك وفتح جميع المزايا.') +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="modal-section">' +
            '<h4>🎟️ تفعيل كود اشتراك</h4>' +
            '<div class="redeem-row">' +
              '<input id="acc-code" type="text" placeholder="أدخل الكود (مثال: TEST-2026-01)" value="' + esc(ef.code) + '" class="auth-input" dir="ltr" />' +
              '<button type="button" class="btn btn-warm" data-action="account-redeem" ' + (auth.modalBusy ? 'disabled' : '') + '>تفعيل</button>' +
            '</div>' +
          '</div>' +

          (auth.modalErr ? '<div class="auth-alert is-err">⚠️ ' + esc(auth.modalErr) + '</div>' : '') +
          (auth.modalMsg ? '<div class="auth-alert is-ok">✓ ' + esc(auth.modalMsg) + '</div>' : '') +

          '<form id="account-edit-form" class="modal-section auth-form" novalidate>' +
            '<h4>✏️ تعديل البيانات الشخصية والأفاتار</h4>' +
            '<label class="auth-field">' +
              '<span>اسم المستخدم</span>' +
              '<input id="acc-username" type="text" minlength="2" maxlength="24" value="' + esc(ef.username) + '" class="auth-input" required />' +
            '</label>' +
            '<div class="auth-row-2">' +
              '<div class="auth-field">' +
                '<span>الصف الدراسي</span>' +
                '<div class="choice-pills">' +
                  '<button type="button" class="choice-pill' + (ef.grade === "g3" ? " active" : "") + '" data-action="acc-grade" data-val="g3">ثالث ابتدائي</button>' +
                  '<button type="button" class="choice-pill' + (ef.grade === "g6" ? " active" : "") + '" data-action="acc-grade" data-val="g6">سادس ابتدائي</button>' +
                  '<button type="button" class="choice-pill' + (ef.grade === "m3" ? " active" : "") + '" data-action="acc-grade" data-val="m3">ثالث متوسط</button>' +
                '</div>' +
              '</div>' +
              '<div class="auth-field">' +
                '<span>الجنس</span>' +
                '<div class="choice-pills">' +
                  '<button type="button" class="choice-pill' + (ef.gender === "female" ? " active" : "") + '" data-action="acc-gender" data-val="female">طالبة</button>' +
                  '<button type="button" class="choice-pill' + (ef.gender === "male" ? " active" : "") + '" data-action="acc-gender" data-val="male">طالب</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="auth-field">' +
              '<span>الصورة الشخصية (الأفاتار)</span>' +
              renderAvatarGrid(ef.avatar, "acc-avatar") +
            '</div>' +
            '<div class="modal-actions">' +
              '<button type="submit" class="btn btn-primary" ' + (auth.modalBusy ? 'disabled' : '') + '>' + (auth.modalBusy ? 'جارٍ الحفظ...' : '💾 حفظ التعديلات') + '</button>' +
              '<button type="button" class="btn btn-soft is-danger" data-action="account-signout">🚪 تسجيل الخروج</button>' +
            '</div>' +
          '</form>' +
          '<div class="modal-section">' +
            '<h4>🔐 تعيين أو تغيير كلمة المرور</h4>' +
            '<div class="redeem-row">' +
              '<input id="acc-new-pass" type="password" autocomplete="new-password" minlength="6" placeholder="كلمة المرور الجديدة (6 أحرف فأكثر)" value="' + esc(ef.newPassword || "") + '" class="auth-input" dir="ltr" />' +
              '<button type="button" class="btn btn-soft" data-action="account-set-pass" ' + (auth.modalBusy ? 'disabled' : '') + '>حفظ كلمة المرور</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  // === DOM Event Binding after render() ===
  function bindDomEvents() {
    const bindVal = (id, obj, key) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", (e) => { obj[key] = e.target.value; });
    };
    bindVal("auth-username", auth.form, "username");
    bindVal("auth-email", auth.form, "email");
    bindVal("auth-confirm-email", auth.form, "confirmEmail");
    bindVal("auth-password", auth.form, "password");
    bindVal("auth-confirm-password", auth.form, "confirmPassword");
    bindVal("auth-new-pass", auth.form, "newPassword");
    bindVal("auth-otp", auth.form, "otp");
    bindVal("acc-username", auth.editForm, "username");
    bindVal("acc-code", auth.editForm, "code");
    bindVal("acc-new-pass", auth.editForm, "newPassword");

    const sendForm = document.getElementById("auth-send-form");
    if (sendForm) {
      sendForm.addEventListener("submit", (e) => {
        e.preventDefault();
        handleAuthSubmit();
      });
    }
    const recForm = document.getElementById("auth-recovery-form");
    if (recForm) {
      recForm.addEventListener("submit", (e) => {
        e.preventDefault();
        handleUpdateRecoveredPassword();
      });
    }
    const verifyForm = document.getElementById("auth-verify-form");
    if (verifyForm) {
      verifyForm.addEventListener("submit", (e) => {
        e.preventDefault();
        handleVerifyOtp();
      });
    }
    const editForm = document.getElementById("account-edit-form");
    if (editForm) {
      editForm.addEventListener("submit", (e) => {
        e.preventDefault();
        saveProfileEdits();
      });
    }
  }

  // === Action Delegation ===
  function handleAction(action, target, e) {
    if (action === "auth-tab") {
      auth.tab = target.dataset.val === "login" ? "login" : target.dataset.val === "forgot" ? "forgot" : "signup";
      auth.otpStage = null;
      auth.error = "";
      auth.info = "";
      hooks.render();
      return true;
    }
    if (action === "auth-grade") {
      auth.form.grade = target.dataset.val;
      hooks.render();
      return true;
    }
    if (action === "auth-gender") {
      auth.form.gender = target.dataset.val;
      hooks.render();
      return true;
    }
    if (action === "auth-avatar") {
      auth.form.avatar = target.dataset.val;
      hooks.render();
      return true;
    }
    if (action === "auth-resend") {
      handleSendOtp();
      return true;
    }
    if (action === "auth-back-email") {
      auth.otpStage = null;
      auth.error = "";
      auth.info = "";
      hooks.render();
      return true;
    }
    if (action === "auth-guest") {
      setGuestMode(true);
      hooks.showToast("مرحبًا بك في وضع الضيف — يمكنك التسجيل في أي وقت!");
      hooks.render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return true;
    }
    if (action === "account-open") {
      openAccountModal();
      return true;
    }
    if (action === "account-close") {
      auth.modalOpen = false;
      hooks.render();
      return true;
    }
    if (action === "account-close-bg") {
      if (e && e.target === target) {
        auth.modalOpen = false;
        hooks.render();
      }
      return true;
    }
    if (action === "acc-grade") {
      auth.editForm.grade = target.dataset.val;
      hooks.render();
      return true;
    }
    if (action === "acc-gender") {
      auth.editForm.gender = target.dataset.val;
      hooks.render();
      return true;
    }
    if (action === "acc-avatar") {
      auth.editForm.avatar = target.dataset.val;
      hooks.render();
      return true;
    }
    if (action === "account-redeem") {
      redeemCode();
      return true;
    }
    if (action === "account-set-pass") {
      handleChangePasswordFromModal();
      return true;
    }
    if (action === "account-signout") {
      handleSignOut();
      return true;
    }
    if (action === "lb-filter") {
      loadLeaderboard(target.dataset.val);
      return true;
    }
    if (action === "lb-refresh") {
      loadLeaderboard(auth.lb.grade);
      return true;
    }
    return false;
  }

  window.AuthApp = {
    init: function (appHooks) {
      hooks = Object.assign(hooks, appHooks || {});
      bootstrapSession();
    },
    shouldShowWelcome: function () {
      return auth.recoveryMode || (!auth.user && !auth.guestMode);
    },
    onOpenLeaderboard: function () {
      if (!auth.lb.loaded || !auth.lb.rows.length) {
        loadLeaderboard(auth.lb.grade);
      }
    },
    renderWelcomeView: renderWelcomeView,
    renderProfileBar: renderProfileBar,
    renderLeaderboardView: renderLeaderboardView,
    renderAccountModal: renderAccountModal,
    bindDomEvents: bindDomEvents,
    handleAction: handleAction,
    syncCloudProgress: syncCloudProgress,
    isAdmin: function () {
      return !!(auth.user && auth.profile && auth.profile.is_admin === true);
    },
    getClient: function () {
      return initClient();
    }
  };
})();
