/* لوحة الإدارة الآمنة — تظهر فقط لحساب الأدمن، وكل العمليات محمية على خادم Supabase */
(function () {
  "use strict";

  const GRADE_LABELS = { g3: "ثالث ابتدائي", g4: "رابع ابتدائي", g6: "سادس ابتدائي", m2: "ثاني متوسط", m3: "ثالث متوسط" };
  let hooks = {
    render: function () {},
    showToast: function () {},
    goHome: function () {}
  };

  const st = {
    loading: false,
    loaded: false,
    error: "",
    denied: false,
    stats: null,
    users: [],
    usersLoading: false,
    search: "",
    grade: "all",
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
        rpc("admin_list_users", { p_search: st.search || "", p_grade: st.grade || "all" })
      ]);
      st.stats = results[0] || {};
      st.users = Array.isArray(results[1]) ? results[1] : [];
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

  // ===== Renderers =====
  function renderStats() {
    const s = st.stats || {};
    const g = s.grades || {};
    const total = Number(s.total_users || 0);
    const grades = ["g3", "g4", "g6", "m2", "m3"].map(function (id) {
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
        '<div class="adm-stat"><div class="adm-stat-ico">📚</div><div class="adm-stat-val">' + num(s.completed_lessons) + '</div><div class="adm-stat-lbl">إجمالي الدروس المكتملة</div></div>' +
      '</div>' +
      '<div class="adm-card">' +
        '<div class="adm-card-title">📊 توزيع الطلاب حسب الصف</div>' +
        grades +
      '</div>'
    );
  }

  function renderUsersTab() {
    const filters = [["all", "الكل"], ["g3", "ثالث ابتدائي"], ["g4", "رابع ابتدائي"], ["g6", "سادس ابتدائي"], ["m2", "ثاني متوسط"], ["m3", "ثالث متوسط"]].map(function (f) {
      return '<button type="button" class="choice-pill' + (st.grade === f[0] ? " active" : "") + '" data-action="adm-grade" data-val="' + f[0] + '">' + f[1] + '</button>';
    }).join("");

    const list = st.users.length
      ? st.users.map(function (u) {
          return (
            '<div class="adm-user">' +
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
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }).join("")
      : '<div class="adm-empty">' + (st.usersLoading ? "جارٍ البحث..." : "لا يوجد طلاب مطابقون للبحث.") + '</div>';

    return (
      '<div class="adm-card">' +
        '<div class="adm-card-title">👥 الطلاب والطالبات (' + num(st.users.length) + ')</div>' +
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
      body = renderStats() + renderUsersTab();
    }

    return (
      '<section class="adm-wrap">' +
        '<div class="adm-header">' +
          '<div>' +
            '<h2>🛡️ لوحة الإدارة</h2>' +
            '<p>متابعة الطلاب والطالبات وإحصاءات التعلم</p>' +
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
    if (action === "adm-grade") {
      st.grade = target.dataset.val || "all";
      loadUsers().catch(function (err) { hooks.showToast(friendlyError(err)); }).then(function () { hooks.render(); });
      hooks.render();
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
      st.users = [];
    },
    renderAdminView: renderAdminView,
    bindDomEvents: bindDomEvents,
    handleAction: handleAction
  };
})();
