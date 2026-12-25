/* 12 صورة شخصية (أفاتار) بأسلوب الألعاب — SVG ملونة وخفيفة */
(function () {
  "use strict";

  const AVATARS = [
    {
      id: "star",
      label: "نجمة التفوق",
      bg: "linear-gradient(135deg,#0f6b54,#2ab38a)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f6b54"/><stop offset="100%" stop-color="#28b087"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g1)"/><circle cx="32" cy="32" r="25" fill="rgba(255,255,255,0.12)"/><path d="M32 12l5.6 11.4 12.6 1.8-9.1 8.9 2.2 12.5L32 40.7l-11.3 5.9 2.2-12.5-9.1-8.9 12.6-1.8z" fill="#ffd666" stroke="#fff4cc" stroke-width="1.8" stroke-linejoin="round"/><circle cx="27" cy="30" r="2" fill="#5c3d00"/><circle cx="37" cy="30" r="2" fill="#5c3d00"/><path d="M28 35c2 2.2 6 2.2 8 0" fill="none" stroke="#5c3d00" stroke-width="2" stroke-linecap="round"/></svg>'
    },
    {
      id: "girl-scholar",
      label: "طالبة متفوقة",
      bg: "linear-gradient(135deg,#7c3aed,#ec4899)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g2)"/><path d="M16 58c1-12 8-18 16-18s15 6 16 18" fill="#fdf2f8"/><path d="M18 35c0-11 6-19 14-19s14 8 14 19v13H18z" fill="#4c1d95"/><circle cx="32" cy="32" r="11" fill="#fde2c8"/><path d="M21 29c2-7 20-7 22 0-4-3-18-3-22 0z" fill="#5b21b6"/><circle cx="28" cy="32" r="1.7" fill="#2e1065"/><circle cx="36" cy="32" r="1.7" fill="#2e1065"/><path d="M29 36.5c1.8 1.8 4.2 1.8 6 0" fill="none" stroke="#9d174d" stroke-width="1.8" stroke-linecap="round"/><path d="M20 18l12-5 12 5-12 5z" fill="#fbbf24"/><rect x="42" y="18" width="2" height="7" rx="1" fill="#fbbf24"/></svg>'
    },
    {
      id: "boy-scholar",
      label: "طالب متفوق",
      bg: "linear-gradient(135deg,#1d4ed8,#06b6d4)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#06b6d4"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g3)"/><path d="M15 58c1.5-11.5 8-17 17-17s15.5 5.5 17 17" fill="#e0f2fe"/><circle cx="32" cy="33" r="11.5" fill="#fbd7b5"/><path d="M20 29c1-9 7-13 12-13s11 4 12 13c-3-4-8-5-12-5s-9 1-12 5z" fill="#1e293b"/><circle cx="28" cy="33" r="1.7" fill="#0f172a"/><circle cx="36" cy="33" r="1.7" fill="#0f172a"/><path d="M28.5 38c2 1.8 5 1.8 7 0" fill="none" stroke="#7c2d12" stroke-width="1.8" stroke-linecap="round"/><path d="M19 17l13-5 13 5-13 4.8z" fill="#facc15"/><circle cx="45" cy="23" r="2" fill="#facc15"/></svg>'
    },
    {
      id: "scientist",
      label: "عالمة مبدعة",
      bg: "linear-gradient(135deg,#0d9488,#3b82f6)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0d9488"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g4)"/><path d="M26 15h12v4l-2 2v8l11 17c1.5 2.4-.2 5-3 5H20c-2.8 0-4.5-2.6-3-5l11-17v-8l-2-2z" fill="#ffffff" stroke="#ccfbf1" stroke-width="1.6"/><path d="M21 44l5-8h12l5 8c.7 1.2-.1 3-1.5 3H22.5c-1.4 0-2.2-1.8-1.5-3z" fill="#34d399"/><circle cx="29" cy="42" r="2.2" fill="#ecfdf5"/><circle cx="36" cy="44" r="1.6" fill="#ecfdf5"/><circle cx="33" cy="31" r="2" fill="#fef08a"/><circle cx="38" cy="24" r="1.5" fill="#fef08a"/></svg>'
    },
    {
      id: "astronaut",
      label: "رائد فضاء",
      bg: "linear-gradient(135deg,#1e1b4b,#4338ca)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#4338ca"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g5)"/><circle cx="14" cy="18" r="1.5" fill="#fef08a"/><circle cx="50" cy="16" r="1.8" fill="#ffffff"/><circle cx="52" cy="36" r="1.2" fill="#93c5fd"/><path d="M16 58c2-10 8-15 16-15s14 5 16 15" fill="#e2e8f0"/><circle cx="32" cy="31" r="15" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/><rect x="21" y="22" width="22" height="16" rx="8" fill="#0f172a"/><path d="M25 26c3-2 8-2 11 0" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/><circle cx="28" cy="31" r="1.8" fill="#38bdf8"/><circle cx="36" cy="31" r="1.8" fill="#38bdf8"/></svg>'
    },
    {
      id: "crown",
      label: "تاج الإنجاز",
      bg: "linear-gradient(135deg,#b45309,#f59e0b)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#b45309"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g6)"/><path d="M13 43l4-20 10 9 5-14 5 14 10-9 4 20z" fill="#fef08a" stroke="#fffbeb" stroke-width="1.8" stroke-linejoin="round"/><rect x="14" y="43" width="36" height="6" rx="3" fill="#fde047"/><circle cx="17" cy="21" r="2.6" fill="#ffffff"/><circle cx="32" cy="16" r="3" fill="#ffffff"/><circle cx="47" cy="21" r="2.6" fill="#ffffff"/><circle cx="32" cy="36" r="3" fill="#ef4444"/><circle cx="22" cy="37" r="2.2" fill="#10b981"/><circle cx="42" cy="37" r="2.2" fill="#3b82f6"/></svg>'
    },
    {
      id: "book",
      label: "كتاب المعرفة",
      bg: "linear-gradient(135deg,#15803d,#65a30d)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#15803d"/><stop offset="100%" stop-color="#65a30d"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g7)"/><path d="M13 21c6-2 13-1 19 3v24c-6-4-13-5-19-3z" fill="#ffffff"/><path d="M51 21c-6-2-13-1-19 3v24c6-4 13-5 19-3z" fill="#f0fdf4"/><line x1="32" y1="24" x2="32" y2="48" stroke="#15803d" stroke-width="2"/><line x1="17" y1="28" x2="28" y2="30" stroke="#86efac" stroke-width="2" stroke-linecap="round"/><line x1="17" y1="34" x2="28" y2="36" stroke="#86efac" stroke-width="2" stroke-linecap="round"/><line x1="47" y1="28" x2="36" y2="30" stroke="#86efac" stroke-width="2" stroke-linecap="round"/><line x1="47" y1="34" x2="36" y2="36" stroke="#86efac" stroke-width="2" stroke-linecap="round"/><path d="M32 10l2.4 5 5.6.8-4 3.9.9 5.5L32 22.6l-4.9 2.6.9-5.5-4-3.9 5.6-.8z" fill="#fde047"/></svg>'
    },
    {
      id: "owl",
      label: "بومة حكيمة",
      bg: "linear-gradient(135deg,#4f46e5,#8b5cf6)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g8" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#8b5cf6"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g8)"/><ellipse cx="32" cy="38" rx="16" ry="17" fill="#c4b5fd"/><path d="M18 22l5 6 9-3 9 3 5-6-2 12H20z" fill="#a78bfa"/><ellipse cx="32" cy="43" rx="10" ry="10" fill="#ede9fe"/><circle cx="25" cy="31" r="6.5" fill="#ffffff"/><circle cx="39" cy="31" r="6.5" fill="#ffffff"/><circle cx="25.5" cy="31" r="3.2" fill="#1e1b4b"/><circle cx="38.5" cy="31" r="3.2" fill="#1e1b4b"/><circle cx="26.5" cy="29.8" r="1.1" fill="#ffffff"/><circle cx="39.5" cy="29.8" r="1.1" fill="#ffffff"/><path d="M29 36l3 4 3-4z" fill="#f59e0b"/></svg>'
    },
    {
      id: "trophy",
      label: "كأس البطولة",
      bg: "linear-gradient(135deg,#0f766e,#14b8a6)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g9" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f766e"/><stop offset="100%" stop-color="#14b8a6"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g9)"/><path d="M21 16h22v12c0 7-5 12-11 12s-11-5-11-12z" fill="#facc15" stroke="#fef9c3" stroke-width="1.6"/><path d="M21 19h-6c0 7 3 10 7 10" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round"/><path d="M43 19h6c0 7-3 10-7 10" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round"/><rect x="29" y="39" width="6" height="8" fill="#eab308"/><rect x="22" y="47" width="20" height="5" rx="2.5" fill="#fef08a"/><path d="M32 21l1.7 3.5 3.8.6-2.8 2.7.7 3.8L32 29.8l-3.4 1.8.7-3.8-2.8-2.7 3.8-.6z" fill="#ffffff"/></svg>'
    },
    {
      id: "rocket",
      label: "صاروخ الطموح",
      bg: "linear-gradient(135deg,#be123c,#f97316)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g10" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#be123c"/><stop offset="100%" stop-color="#f97316"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g10)"/><path d="M32 11c7 6 10 15 10 25l-4 5H26l-4-5c0-10 3-19 10-25z" fill="#ffffff"/><path d="M22 33l-7 8 8 1z" fill="#fde047"/><path d="M42 33l7 8-8 1z" fill="#fde047"/><circle cx="32" cy="27" r="4.8" fill="#38bdf8" stroke="#bae6fd" stroke-width="2"/><path d="M28 42l4 11 4-11z" fill="#fef08a"/></svg>'
    },
    {
      id: "butterfly",
      label: "فراشة الإبداع",
      bg: "linear-gradient(135deg,#db2777,#a855f7)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g11" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#db2777"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g11)"/><ellipse cx="21" cy="27" rx="11" ry="9" fill="#fbcfe8"/><ellipse cx="43" cy="27" rx="11" ry="9" fill="#fbcfe8"/><ellipse cx="23" cy="40" rx="8" ry="7" fill="#fde68a"/><ellipse cx="41" cy="40" rx="8" ry="7" fill="#fde68a"/><circle cx="20" cy="26" r="3.2" fill="#f472b6"/><circle cx="44" cy="26" r="3.2" fill="#f472b6"/><rect x="30" y="21" width="4" height="24" rx="2" fill="#4c1d95"/><path d="M31 22c-2-4-5-5-6-5M33 22c2-4 5-5 6-5" fill="none" stroke="#fdf4ff" stroke-width="1.8" stroke-linecap="round"/></svg>'
    },
    {
      id: "lion",
      label: "أسد التحدي",
      bg: "linear-gradient(135deg,#c2410c,#eab308)",
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="av-g12" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c2410c"/><stop offset="100%" stop-color="#eab308"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#av-g12)"/><circle cx="32" cy="34" r="19" fill="#92400e"/><circle cx="20" cy="20" r="5" fill="#d97706"/><circle cx="44" cy="20" r="5" fill="#d97706"/><circle cx="32" cy="34" r="13.5" fill="#fcd34d"/><circle cx="27" cy="32" r="2" fill="#451a03"/><circle cx="37" cy="32" r="2" fill="#451a03"/><path d="M29 37l3 3 3-3z" fill="#78350f"/><path d="M28 42c2 2 6 2 8 0" fill="none" stroke="#78350f" stroke-width="1.8" stroke-linecap="round"/></svg>'
    }
  ];

  const MAP = {};
  AVATARS.forEach((a) => { MAP[a.id] = a; });

  window.AVATARS = AVATARS;
  window.getAvatarMeta = function (id) {
    return MAP[id] || AVATARS[0];
  };
  window.renderAvatar = function (id, size) {
    const meta = MAP[id] || AVATARS[0];
    const s = Number(size) || 40;
    return (
      '<span class="avatar-ring" style="width:' + s + 'px;height:' + s + 'px" title="' + meta.label + '">' +
        meta.svg +
      '</span>'
    );
  };
})();
