/* لوحة الإدارة الآمنة — تظهر فقط لحساب الأدمن، وكل العمليات محمية على خادم Supabase */
(function () {
  "use strict";

  const APP_URL = "https://alzahimi.github.io/grade9-central-exams/";
  const GRADE_LABELS = { g3: "ثالث ابتدائي", g6: "سادس ابتدائي", m3: "ثالث متوسط" };
  const PLANS = {
    term: { label: "اشتراك فصل دراسي", days: 120, title: "فصل دراسي (120 يومًا)" },
    year: { label: "اشتراك عام دراسي", days: 365, title: "عام دراسي (365 يومًا)" },
    month: { label: "اشتراك شهري", days: 30, title: "شهر (30 يومًا)" }
  };

  let hooks = {
    render: function () {},
    showToast: function () {},
    goHome: function () {}
  };

  const st = {
    tab: "codes", // codes | users
    loading: false,
    loaded: false,
    error: "",
    denied: false,
    stats: null,
    codes: [],
    users: [],
    usersLoading: false,
    search: "",
    grade: "all",
    gen: { plan: "term", count: 5, prefix: "VIP" },
    fresh: [],
    busy: false,
    busyUser: "",
    msg: "",
    msgErr: false
  };

  let searchTimer = null;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isAdmin() {
    return !!(window.AuthApp && typeof window.AuthApp.isAdmin === "function" && window.AuthApp.isAdmin());
  }

  function client() {
    if (window.AuthApp && typeof window.AuthApp.getClient === "function") return window.AuthApp.getClient();
    return null;
  }

  function renderAvatarSafe(id, size) {
    if (typeof window.renderAvatar === "function") return window.renderAvatar(id, size);
    return '<span class="avatar-ring" style="width:' + (size || 36) + 'px;height:' + (size || 36) + 'px">⭐</span>';
  }

  function formatDate(iso) {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleDateString("ar-SA", { year: "numeric", month: "short", day: "numeric" });
    } catch (_) {
      return String(iso).slice(0, 10);
    }
  }

  function num(n) {
    const v = Number(n || 0);
    try { return v.toLocaleString("ar-SA"); } catch (_) { return String(v); }
  }

  function friendlyError(err) {
    const m = String((err && err.message) || err || "");
    if (/Forbidden/i.test(m)) return "هذا الحساب لا يملك صلاحية الإدارة.";
    if (/Could not find the function|does not exist|schema cache/i.test(m)) {
      return "لم يتم إعداد لوحة الإدارة في قاعدة البيانات بعد. شغّل ملف admin-schema.sql في Supabase SQL Editor ثم أعد المحاولة.";
    }
    if (/Failed to fetch|NetworkError|network/i.test(m)) return "تعذّر الاتصال بالخادم. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.";
    return "حدث خطأ: " + m;
  }

  async function rpc(name, args) {
    const sb = client();
    if (!sb) throw new Error("لا يوجد اتصال بالخادم حاليًا.");
    const { data, error } = await sb.rpc(name, args || {});
    if (error) throw error;
    return data;
  }

  async function loadUsers() {
    st.usersLoading = true;
    try {
      const rows = await rpc("admin_list_users", { p_search: st.search || "", p_grade: st.grade || "all" });
      st.users = Array.isArray(rows) ? rows : [];
    } finally {
      st.usersLoading = false;
    }
  }

  async function loadAll(silent) {
    if (st.loading) return;
    st.loading = true;
    if (!silent) st.error = "";
    hooks.render();
    try {
      // تحقق خادمي أولًا من صلاحية الأدمن (لا يمكن تزويره من المتصفح)
      const ok = await rpc("is_current_user_admin", {});
      if (ok !== true) {
        st.denied = true;
        st.loaded = true;
        return;
      }
      st.denied = false;
      const results = await Promise.all([
        rpc("admin_get_stats", {}),
        rpc("admin_list_codes", {}),
        rpc("admin_list_users", { p_search: st.search || "", p_grade: st.grade || "all" })
      ]);
      st.stats = results[0] || {};
      st.codes = Array.isArray(results[1]) ? results[1] : [];
      st.users = Array.isArray(results[2]) ? results[2] : [];
      st.error = "";
      st.loaded = true;
    } catch (err) {
      st.error = friendlyError(err);
      st.loaded = true;
    } finally {
      st.loading = false;
      hooks.render();
    }
  }

  async function refreshStatsAndCodes() {
    try {
      const results = await Promise.all([rpc("admin_get_stats", {}), rpc("admin_list_codes", {})]);
      st.stats = results[0] || st.stats;
      st.codes = Array.isArray(results[1]) ? results[1] : st.codes;
    } catch (_) {}
  }

  async function generateCodes() {
    if (st.busy) return;
    const plan = PLANS[st.gen.plan] || PLANS.term;
    const count = [1, 5, 10].indexOf(Number(st.gen.count)) >= 0 ? Number(st.gen.count) : 5;
    const prefixEl = document.getElementById("adm-prefix");
    if (prefixEl) st.gen.prefix = prefixEl.value;
    const prefix = String(st.gen.prefix || "VIP").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10) || "VIP";
    st.busy = true;
    st.msg = "";
    hooks.render();
    try {
      const rows = await rpc("admin_generate_codes", {
        p_count: count,
        p_plan_label: plan.label,
        p_duration_days: plan.days,
        p_prefix: prefix
      });
      st.fresh = Array.isArray(rows) ? rows : [];
      st.msgErr = false;
      st.msg = "✨ تم توليد " + num(st.fresh.length) + " كود جديد بنجاح!";
      hooks.showToast(st.msg);
      await refreshStatsAndCodes();
    } catch (err) {
      st.msgErr = true;
      st.msg = friendlyError(err);
    } finally {
      st.busy = false;
      hooks.render();
    }
  }

  async function setPremium(userId, enable) {
    if (!userId || st.busyUser) return;
    if (!enable) {
      const u = st.users.filter(function (x) { return x.id === userId; })[0];
      const name = u ? u.username : "هذا الطالب";
      if (!window.confirm("هل تريد إلغاء اشتراك «" + name + "»؟")) return;
    }
    st.busyUser = userId;
    hooks.render();
    try {
      const res = await rpc("admin_set_premium", { p_user_id: userId, p_enable: !!enable, p_days: 120 });
      if (res && res.ok) {
        hooks.showToast(enable
          ? "★ تم تفعيل اشتراك «" + (res.username || "") + "» حتى " + formatDate(res.premium_until)
          : "تم إلغاء اشتراك «" + (res.username || "") + "»");
        await Promise.all([
          loadUsers(),
          rpc("admin_get_stats", {}).then(function (s) { st.stats = s || st.stats; })
        ]);
      } else {
        hooks.showToast((res && res.error) || "تعذّر تنفيذ العملية.");
      }
    } catch (err) {
      hooks.showToast(friendlyError(err));
    } finally {
      st.busyUser = "";
      hooks.render();
    }
  }

  function findCode(code) {
    const all = st.fresh.concat(st.codes);
    for (let i = 0; i < all.length; i++) if (all[i].code === code) return all[i];
    return { code: code, plan_label: "", duration_days: "" };
  }

  function whatsappText(c) {
    const lines = [
      "مرحبًا 👋",
      "هذا كود اشتراكك في تطبيق «الاختبارات المركزية ونافس»:",
      "",
      "🎟️ الكود: " + c.code
    ];
    if (c.plan_label) lines.push("📦 الباقة: " + c.plan_label + (c.duration_days ? " (" + c.duration_days + " يومًا)" : ""));
    lines.push(
      "",
      "طريقة التفعيل:",
      "1️⃣ افتح التطبيق: " + APP_URL,
      "2️⃣ سجّل الدخول إلى حسابك.",
      "3️⃣ اضغط «⚙️ حسابي» ثم أدخل الكود في خانة «تفعيل كود اشتراك».",
      "",
      "بالتوفيق والنجاح 🌟"
    );
    return lines.join("\n");
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  async function copyText(text, doneMsg) {
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (_) {}
    if (!ok) ok = fallbackCopy(text);
    hooks.showToast(ok ? doneMsg : "تعذّر النسخ تلقائيًا. انسخ الكود يدويًا: " + text);
  }

  // ===== Renderers =====
  function renderStats() {
    const s = st.stats || {};
    const g = s.grades || {};
    const total = Number(s.total_users || 0);
    const grades = ["g3", "g6", "m3"].map(function (id) {
      const n = Number(g[id] || 0);
      const pct = total ? Math.round((n / total) * 100) : 0;
      return (
        '<div class="adm-grade-row">' +
          '<span class="adm-grade-name">' + GRADE_LABELS[id] + '</span>' +
          '<span class="adm-grade-track"><span class="adm-grade-fill adm-g-' + id + '" style="width:' + pct + '%"></span></span>' +
          '<span class="adm-grade-val">' + num(n) + ' <small>(' + num(pct) + '٪)</small></span>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="adm-stats">' +
        '<div class="adm-stat"><div class="adm-stat-ico">👥</div><div class="adm-stat-val">' + num(s.total_users) + '</div><div class="adm-stat-lbl">إجمالي الطلاب</div></div>' +
        '<div class="adm-stat is-warm"><div class="adm-stat-ico">★</div><div class="adm-stat-val">' + num(s.premium_active) + '</div><div class="adm-stat-lbl">المشتركون</div></div>' +
        '<div class="adm-stat"><div class="adm-stat-ico">🎟️</div><div class="adm-stat-val">' + num(s.codes_available) + '</div><div class="adm-stat-lbl">الأكواد المتاحة</div></div>' +
        '<div class="adm-stat"><div class="adm-stat-ico">📚</div><div class="adm-stat-val">' + num(s.completed_lessons) + '</div><div class="adm-stat-lbl">إجمالي الدروس المكتملة</div></div>' +
      '</div>' +
      '<div class="adm-card">' +
        '<div class="adm-card-title">📊 توزيع الطلاب حسب الصف <span class="adm-muted">• الأكواد المستخدمة: ' + num(s.codes_used) + '</span></div>' +
        grades +
      '</div>'
    );
  }

  function codeActions(code) {
    return (
      '<div class="adm-code-actions">' +
        '<button type="button" class="btn btn-soft btn-sm" data-action="adm-copy" data-code="' + esc(code) + '">📋 نسخ الكود</button>' +
        '<a class="btn btn-sm adm-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(whatsappText(findCode(code))) + '">📤 واتساب</a>' +
      '</div>'
    );
  }

  function renderCodesTab() {
    const planPills = Object.keys(PLANS).map(function (k) {
      return '<button type="button" class="choice-pill' + (st.gen.plan === k ? " active" : "") + '" data-action="adm-plan" data-val="' + k + '">' + PLANS[k].title + '</button>';
    }).join("");
    const countPills = [1, 5, 10].map(function (n) {
      return '<button type="button" class="choice-pill' + (Number(st.gen.count) === n ? " active" : "") + '" data-action="adm-count" data-val="' + n + '">' + num(n) + '</button>';
    }).join("");

    const freshHtml = st.fresh.length
      ? '<div class="adm-card adm-fresh">' +
          '<div class="adm-card-title">🆕 الأكواد المولّدة الآن (' + num(st.fresh.length) + ')' +
            '<button type="button" class="btn btn-soft btn-sm" data-action="adm-copy-fresh">📋 نسخ الكل</button>' +
          '</div>' +
          st.fresh.map(function (c) {
            return '<div class="adm-code-row"><div><div class="adm-code" dir="ltr">' + esc(c.code) + '</div><div class="adm-muted">' + esc(c.plan_label) + ' • ' + num(c.duration_days) + ' يومًا</div></div>' + codeActions(c.code) + '</div>';
          }).join("") +
        '</div>'
      : "";

    const available = st.codes.filter(function (c) { return !c.used_by; });
    const used = st.codes.filter(function (c) { return !!c.used_by; });

    const availHtml = available.length
      ? available.map(function (c) {
          return '<div class="adm-code-row"><div><div class="adm-code" dir="ltr">' + esc(c.code) + '</div><div class="adm-muted">' + esc(c.plan_label) + ' • ' + num(c.duration_days) + ' يومًا • أُنشئ ' + formatDate(c.created_at) + '</div></div>' + codeActions(c.code) + '</div>';
        }).join("")
      : '<div class="adm-empty">لا توجد أكواد متاحة حاليًا. ولّد أكوادًا جديدة من النموذج أعلاه.</div>';

    const usedHtml = used.length
      ? used.map(function (c) {
          return (
            '<div class="adm-code-row is-used">' +
              '<div>' +
                '<div class="adm-code" dir="ltr">' + esc(c.code) + '</div>' +
                '<div class="adm-muted">' + esc(c.plan_label) + ' • ' + num(c.duration_days) + ' يومًا</div>' +
                '<div class="adm-used-by">👤 استخدمه: <b>' + esc(c.used_by_name || "مستخدم محذوف") + '</b>' +
                  (c.used_by_email ? ' <span dir="ltr">(' + esc(c.used_by_email) + ')</span>' : '') +
                  ' • ' + formatDate(c.used_at) +
                '</div>' +
              '</div>' +
              '<span class="p-badge">مستخدم ✓</span>' +
            '</div>'
          );
        }).join("")
      : '<div class="adm-empty">لم يُستخدم أي كود بعد.</div>';

    return (
      '<div class="adm-card">' +
        '<div class="adm-card-title">✨ توليد أكواد اشتراك جديدة</div>' +
        '<div class="auth-field"><span>الباقة</span><div class="choice-pills">' + planPills + '</div></div>' +
        '<div class="adm-gen-row">' +
          '<div class="auth-field"><span>عدد الأكواد</span><div class="choice-pills">' + countPills + '</div></div>' +
          '<label class="auth-field adm-prefix"><span>البادئة</span><input id="adm-prefix" type="text" maxlength="10" class="auth-input" dir="ltr" value="' + esc(st.gen.prefix) + '" /></label>' +
        '</div>' +
        '<button type="button" class="btn btn-primary adm-gen-btn" data-action="adm-generate" ' + (st.busy ? "disabled" : "") + '>' + (st.busy ? "جارٍ التوليد..." : "✨ توليد أكواد جديدة") + '</button>' +
        (st.msg ? '<div class="auth-alert ' + (st.msgErr ? "is-err" : "is-ok") + '">' + (st.msgErr ? "⚠️ " : "") + esc(st.msg) + '</div>' : "") +
      '</div>' +
      freshHtml +
      '<div class="adm-card">' +
        '<div class="adm-card-title">🎟️ الأكواد المتاحة (' + num(available.length) + ')</div>' +
        availHtml +
      '</div>' +
      '<div class="adm-card">' +
        '<div class="adm-card-title">✅ الأكواد المستخدمة (' + num(used.length) + ')</div>' +
        usedHtml +
      '</div>'
    );
  }

  function renderUsersTab() {
    const filters = [["all", "الكل"], ["g3", "ثالث ابتدائي"], ["g6", "سادس ابتدائي"], ["m3", "ثالث متوسط"]].map(function (f) {
      return '<button type="button" class="choice-pill' + (st.grade === f[0] ? " active" : "") + '" data-action="adm-grade" data-val="' + f[0] + '">' + f[1] + '</button>';
    }).join("");

    const list = st.users.length
      ? st.users.map(function (u) {
          const prem = !!u.is_premium;
          const busy = st.busyUser === u.id;
          return (
            '<div class="adm-user' + (prem ? " is-premium" : "") + '">' +
              '<div class="adm-user-main">' +
                renderAvatarSafe(u.avatar, 44) +
                '<div class="adm-user-info">' +
                  '<div class="adm-user-name">' + esc(u.username) + (u.is_admin ? ' <span class="p-badge is-admin">🛡️ أدمن</span>' : '') + '</div>' +
                  '<div class="adm-muted" dir="ltr" style="text-align:right">' + esc(u.email || "—") + '</div>' +
                  '<div class="profile-bar-meta">' +
                    '<span class="p-badge">' + esc(GRADE_LABELS[u.grade] || u.grade) + '</span>' +
                    '<span class="p-badge">' + (u.gender === "male" ? "👨‍🎓 طالب" : "👩‍🎓 طالبة") + '</span>' +
                    '<span class="p-badge">📚 ' + num(u.completed_lessons) + ' درس</span>' +
                    '<span class="p-badge is-pts">⚡ ' + num(u.total_score) + ' نقطة</span>' +
                    '<span class="p-badge ' + (prem ? "is-premium" : "") + '">' + (prem ? "★ مشترك" + (u.premium_until ? " حتى " + formatDate(u.premium_until) : "") : "مجاني") + '</span>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="adm-user-actions">' +
                (prem
                  ? '<button type="button" class="btn btn-soft btn-sm is-danger" data-action="adm-premium" data-id="' + esc(u.id) + '" data-enable="0" ' + (busy ? "disabled" : "") + '>' + (busy ? "..." : "إلغاء الاشتراك") + '</button>'
                  : '<button type="button" class="btn btn-warm btn-sm" data-action="adm-premium" data-id="' + esc(u.id) + '" data-enable="1" ' + (busy ? "disabled" : "") + '>' + (busy ? "..." : "★ تفعيل 120 يوم") + '</button>') +
              '</div>' +
            '</div>'
          );
        }).join("")
      : '<div class="adm-empty">' + (st.usersLoading ? "جارٍ البحث..." : "لا يوجد طلاب مطابقون للبحث.") + '</div>';

    return (
      '<div class="adm-card">' +
        '<div class="adm-card-title">👥 الطلاب والمشتركون (' + num(st.users.length) + ')</div>' +
        '<input id="adm-search" type="search" class="auth-input" placeholder="🔎 ابحث بالاسم أو البريد الإلكتروني..." value="' + esc(st.search) + '" />' +
        '<div class="choice-pills adm-filters">' + filters + '</div>' +
      '</div>' +
      '<div class="adm-users">' + list + '</div>'
    );
  }

  function renderAdminView() {
    if (!isAdmin()) {
      return (
        '<section class="adm-wrap"><div class="adm-card adm-empty">🛡️ هذه الصفحة مخصصة للإدارة فقط.</div></section>'
      );
    }
    if (!st.loaded && !st.loading) {
      setTimeout(function () { loadAll(false); }, 0);
    }

    let body = "";
    if (st.loading && !st.stats) {
      body = '<div class="adm-card adm-empty">⏳ جارٍ تحميل بيانات لوحة الإدارة...</div>';
    } else if (st.denied) {
      body = '<div class="adm-card adm-empty">🛡️ الخادم لم يؤكد صلاحية الإدارة لهذا الحساب.</div>';
    } else if (st.error) {
      body = '<div class="adm-card"><div class="auth-alert is-err">⚠️ ' + esc(st.error) + '</div><button type="button" class="btn btn-primary" data-action="adm-refresh">🔄 إعادة المحاولة</button></div>';
    } else {
      body =
        renderStats() +
        '<div class="adm-tabs" role="tablist">' +
          '<button type="button" class="adm-tab' + (st.tab === "codes" ? " active" : "") + '" data-action="adm-tab" data-val="codes">🎟️ توليد وإدارة الأكواد</button>' +
          '<button type="button" class="adm-tab' + (st.tab === "users" ? " active" : "") + '" data-action="adm-tab" data-val="users">👥 الطلاب والمشتركون</button>' +
        '</div>' +
        (st.tab === "users" ? renderUsersTab() : renderCodesTab());
    }

    return (
      '<section class="adm-wrap">' +
        '<div class="adm-header">' +
          '<div>' +
            '<h2>🛡️ لوحة الإدارة</h2>' +
            '<p>متابعة الطلاب والمشتركين وتوليد أكواد الاشتراك وإرسالها</p>' +
          '</div>' +
          '<div class="adm-header-actions">' +
            '<button type="button" class="btn btn-soft btn-sm" data-action="adm-refresh" ' + (st.loading ? "disabled" : "") + '>🔄 تحديث</button>' +
            '<button type="button" class="btn btn-soft btn-sm" data-action="nav" data-val="home">🏠 الرئيسية</button>' +
          '</div>' +
        '</div>' +
        body +
      '</section>'
    );
  }

  function bindDomEvents() {
    const prefix = document.getElementById("adm-prefix");
    if (prefix) prefix.addEventListener("input", function (e) { st.gen.prefix = e.target.value; });

    const search = document.getElementById("adm-search");
    if (search) {
      search.addEventListener("input", function (e) {
        st.search = e.target.value;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(async function () {
          try {
            await loadUsers();
          } catch (err) {
            hooks.showToast(friendlyError(err));
          }
          hooks.render();
          const next = document.getElementById("adm-search");
          if (next) {
            next.focus();
            try { next.setSelectionRange(next.value.length, next.value.length); } catch (_) {}
          }
        }, 350);
      });
    }
  }

  function handleAction(action, target) {
    if (!action || action.indexOf("adm-") !== 0) return false;
    if (!isAdmin()) return true;

    if (action === "adm-refresh") {
      loadAll(false);
      return true;
    }
    if (action === "adm-tab") {
      st.tab = target.dataset.val === "users" ? "users" : "codes";
      hooks.render();
      return true;
    }
    if (action === "adm-plan") {
      if (PLANS[target.dataset.val]) st.gen.plan = target.dataset.val;
      hooks.render();
      return true;
    }
    if (action === "adm-count") {
      st.gen.count = Number(target.dataset.val) || 5;
      hooks.render();
      return true;
    }
    if (action === "adm-generate") {
      generateCodes();
      return true;
    }
    if (action === "adm-copy") {
      copyText(target.dataset.code || "", "📋 تم نسخ الكود: " + (target.dataset.code || ""));
      return true;
    }
    if (action === "adm-copy-fresh") {
      copyText(st.fresh.map(function (c) { return c.code; }).join("\n"), "📋 تم نسخ جميع الأكواد الجديدة");
      return true;
    }
    if (action === "adm-grade") {
      st.grade = target.dataset.val || "all";
      loadUsers().catch(function (err) { hooks.showToast(friendlyError(err)); }).then(function () { hooks.render(); });
      hooks.render();
      return true;
    }
    if (action === "adm-premium") {
      setPremium(target.dataset.id, target.dataset.enable === "1");
      return true;
    }
    return true;
  }

  window.AdminApp = {
    init: function (appHooks) {
      hooks = Object.assign(hooks, appHooks || {});
    },
    onOpen: function () {
      loadAll(true);
    },
    reset: function () {
      st.loaded = false;
      st.stats = null;
      st.codes = [];
      st.users = [];
      st.fresh = [];
    },
    renderAdminView: renderAdminView,
    bindDomEvents: bindDomEvents,
    handleAction: handleAction
  };
})();
