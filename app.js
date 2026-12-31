/* الاختبارات المركزية ونافس — جميع الصفوف المستهدفة (PWA Application v2) */
(function () {
  "use strict";

  const GRADE_ORDER = ["g3", "g4", "g6", "m2", "m3"];
  const GRADES = window.GRADES_DATA || {};

  function getGrade(gradeId) {
    const id = gradeId || state.grade;
    return GRADES[id] || GRADES.m3 || GRADES.g6 || GRADES.g3 || {
      id: "m3", name: "الصف الثالث المتوسط", shortName: "ثالث متوسط", term: "الفصل الدراسي الأول",
      badge: "4 مواد", subtitle: "", icon: "🎓", subjects: [], extraExamQuestions: [], flashcards: [], nightSummaries: {}
    };
  }
  function getSubjects(gradeId) { return getGrade(gradeId).subjects || []; }
  function getExtraQuestions(gradeId) { return getGrade(gradeId).extraExamQuestions || []; }
  function getFlashcards(gradeId) { return getGrade(gradeId).flashcards || []; }
  const EXTRA_SUBJECT_LABEL = "إثرائي — ليست ضمن الاختبار المركزي";
  function isExtraSubject(s) { return !!(s && s.extraSubject); }
  function getExamSubjects() { return getSubjects().filter((s) => !isExtraSubject(s)); }
  function comprehensiveExamLabel(n) {
    const labels = { 1: "مادة واحدة", 2: "المادتين", 3: "المواد الثلاث", 4: "المواد الأربع", 5: "المواد الخمس" };
    return "شامل (" + (labels[n] || (n + " مواد")) + ")";
  }
  function centralSubjectNames() {
    const names = { lughati: "اللغة العربية", math: "الرياضيات", science: "العلوم", english: "اللغة الإنجليزية" };
    return getExamSubjects().map((s) => names[s.id] || s.name).join("، ");
  }
  function subjectLabel(s) { return s.shortName + (isExtraSubject(s) ? " (إثرائي)" : ""); }
  function getNightSummaries(gradeId) { return getGrade(gradeId).nightSummaries || {}; }

  const STORAGE_KEY = "central_exams_all_grades_pwa_v2";
  const LEGACY_STORAGE_KEY = "central_exams_g9_pwa_v1";

  function emptyBucket() {
    return { doneMap: {}, starredMap: {}, mistakes: {}, lastLesson: null };
  }

  // === State ===
  const state = {
    grade: "m3", // g3 | g6 | m3
    skin: "calm",
    fontSize: "md",
    view: "home", // home | lughati | math | science | english | exam | mistakes | flashcards | summary
    activeUnit: "all",
    query: "",
    gradeStore: { g3: emptyBucket(), g4: emptyBucket(), g6: emptyBucket(), m2: emptyBucket(), m3: emptyBucket() },
    doneMap: {},
    starredMap: {},
    mistakes: {},
    lastLesson: null,
    openLessons: {},
    picked: {},
    showQuizAns: {},
    showExAns: {},
    // Tools state
    mistakesTab: "errors", // errors | starred
    fcSub: "all",
    fcOrder: [],
    fcIndex: 0,
    fcFlipped: false,
    fcKnown: {},
    summarySub: "all",
    // Mock exam state
    examConfig: { sub: "all", count: 10, minutes: 10 },
    examSession: null, // { questions, answers, idx, remainingSec, timerId, finished }
    quizPoints: 0,
    swReady: false,
    isOnline: navigator.onLine !== false
  };

  function bindActiveGradeBucket() {
    if (!state.gradeStore[state.grade]) state.gradeStore[state.grade] = emptyBucket();
    const b = state.gradeStore[state.grade];
    state.doneMap = b.doneMap || (b.doneMap = {});
    state.starredMap = b.starredMap || (b.starredMap = {});
    state.mistakes = b.mistakes || (b.mistakes = {});
    state.lastLesson = b.lastLesson || null;
  }

  function switchGrade(newGrade, silent) {
    if (!GRADES[newGrade]) return;
    stopExamTimer();
    state.examSession = null;
    // Sync current bucket before leaving
    state.gradeStore[state.grade] = {
      doneMap: state.doneMap,
      starredMap: state.starredMap,
      mistakes: state.mistakes,
      lastLesson: state.lastLesson
    };
    state.grade = newGrade;
    bindActiveGradeBucket();
    state.view = "home";
    state.activeUnit = "all";
    state.query = "";
    state.examConfig.sub = "all";
    state.summarySub = "all";
    state.fcKnown = {};
    initFlashcards("all", false);
    document.title = (getGrade().heroPrefix || "الاختبارات المركزية") + " — " + getGrade().shortName + " (ف1)";
    saveState();
    if (!silent) {
      showToast("تم التبديل إلى " + getGrade().name + " ✓");
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  // === Persistence ===
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.grade && GRADES[saved.grade]) state.grade = saved.grade;
        if (saved.skin === "calm" || saved.skin === "night") state.skin = saved.skin;
        if (saved.fontSize === "sm" || saved.fontSize === "md" || saved.fontSize === "lg") state.fontSize = saved.fontSize;
        if (typeof saved.quizPoints === "number" && saved.quizPoints >= 0) state.quizPoints = saved.quizPoints;
        if (saved.gradeStore && typeof saved.gradeStore === "object") {
          for (const gId of GRADE_ORDER) {
            const b = saved.gradeStore[gId];
            if (b && typeof b === "object") {
              state.gradeStore[gId] = {
                doneMap: (b.doneMap && typeof b.doneMap === "object") ? b.doneMap : {},
                starredMap: (b.starredMap && typeof b.starredMap === "object") ? b.starredMap : {},
                mistakes: (b.mistakes && typeof b.mistakes === "object") ? b.mistakes : {},
                lastLesson: (b.lastLesson && typeof b.lastLesson === "object") ? b.lastLesson : null
              };
            }
          }
        }
      } else {
        // Migrate legacy v1 (m3) progress seamlessly
        const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw) {
          const old = JSON.parse(legacyRaw);
          if (old.skin === "calm" || old.skin === "night") state.skin = old.skin;
          if (old.fontSize === "sm" || old.fontSize === "md" || old.fontSize === "lg") state.fontSize = old.fontSize;
          state.gradeStore.m3 = {
            doneMap: (old.doneMap && typeof old.doneMap === "object") ? old.doneMap : {},
            starredMap: (old.starredMap && typeof old.starredMap === "object") ? old.starredMap : {},
            mistakes: (old.mistakes && typeof old.mistakes === "object") ? old.mistakes : {},
            lastLesson: (old.lastLesson && typeof old.lastLesson === "object") ? old.lastLesson : null
          };
        }
      }
    } catch (_) {}
    bindActiveGradeBucket();
    document.title = (getGrade().heroPrefix || "الاختبارات المركزية") + " — " + getGrade().shortName + " (ف1)";
  }

  function saveState() {
    try {
      state.gradeStore[state.grade] = {
        doneMap: state.doneMap,
        starredMap: state.starredMap,
        mistakes: state.mistakes,
        lastLesson: state.lastLesson
      };
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          grade: state.grade,
          skin: state.skin,
          fontSize: state.fontSize,
          quizPoints: state.quizPoints,
          gradeStore: state.gradeStore
        })
      );
    } catch (_) {}
  }

  function applyThemeAndFont() {
    document.documentElement.dataset.skin = state.skin;
    document.documentElement.dataset.fontSize = state.fontSize;
    const meta = document.getElementById("meta-theme-color");
    if (meta) meta.setAttribute("content", state.skin === "night" ? "#0d2e26" : "#14624f");
  }

  // === Utilities ===
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderRich(text) {
    const safe = esc(text);
    return safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function normalizeArabic(s) {
    return String(s || "")
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .toLowerCase();
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function getSubject(subId) {
    return getSubjects().find((s) => s.id === subId) || null;
  }

  function getLessonInfo(lessonId) {
    for (const s of getSubjects()) {
      const l = s.lessons.find((item) => item.id === lessonId);
      if (l) return { subject: s, lesson: l };
    }
    return null;
  }

  function getSubAccent(sub) {
    if (!sub) return "var(--accent)";
    return state.skin === "night" ? sub.accentDark : sub.accent;
  }

  function getProgressStats(gradeId) {
    const gId = gradeId || state.grade;
    const subs = getSubjects(gId);
    const dMap = (gId === state.grade) ? state.doneMap : ((state.gradeStore[gId] && state.gradeStore[gId].doneMap) || {});
    let total = 0;
    let done = 0;
    for (const s of subs) {
      total += s.lessons.length;
      for (const l of s.lessons) {
        if (dMap[l.id]) done++;
      }
    }
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  }

  // === Speech Synthesis (Feature #5) ===
  function getTotalCompletedAllGrades() {
    state.gradeStore[state.grade] = {
      doneMap: state.doneMap,
      starredMap: state.starredMap,
      mistakes: state.mistakes,
      lastLesson: state.lastLesson
    };
    let totalDone = 0;
    for (const gId of GRADE_ORDER) {
      const b = state.gradeStore[gId];
      if (b && b.doneMap) {
        totalDone += Object.values(b.doneMap).filter(Boolean).length;
      }
    }
    return totalDone;
  }

  function getCloudProgressPayload() {
    return {
      completedLessons: getTotalCompletedAllGrades(),
      quizPoints: state.quizPoints || 0,
      grade: state.grade,
      progressJson: {
        grade: state.grade,
        quizPoints: state.quizPoints || 0,
        gradeStore: state.gradeStore
      }
    };
  }

  function applyCloudProgress(cloudJson, cloudQuizPoints) {
    if (!cloudJson || typeof cloudJson !== "object") return;
    if (cloudJson.gradeStore && typeof cloudJson.gradeStore === "object") {
      for (const gId of GRADE_ORDER) {
        const cb = cloudJson.gradeStore[gId];
        if (!cb || typeof cb !== "object") continue;
        const lb = state.gradeStore[gId] || emptyBucket();
        state.gradeStore[gId] = {
          doneMap: Object.assign({}, lb.doneMap, cb.doneMap || {}),
          starredMap: Object.assign({}, lb.starredMap, cb.starredMap || {}),
          mistakes: Object.assign({}, lb.mistakes, cb.mistakes || {}),
          lastLesson: cb.lastLesson || lb.lastLesson || null
        };
      }
    }
    const pts = Math.max(
      Number(state.quizPoints) || 0,
      Number(cloudQuizPoints) || 0,
      Number(cloudJson.quizPoints) || 0
    );
    state.quizPoints = pts;
    bindActiveGradeBucket();
    saveState();
  }

  function triggerCloudSync() {
    if (typeof window.syncCloudProgress === "function") {
      window.syncCloudProgress(getCloudProgressPayload());
    }
  }

  // === English pronunciation: prerecorded clips (audio/) + best device voice as fallback ===
  let currentAudio = null;
  let speakToken = 0;
  let cachedVoice = null;

  function normalizeSpeakText(t) {
    return String(t || "").replace(/\s+/g, " ").trim();
  }

  function clearSpeakingUI() {
    document.querySelectorAll(".speak-btn.speaking").forEach((b) => b.classList.remove("speaking"));
  }

  function stopCurrentSpeech() {
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (_) {}
      currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function scoreEnglishVoice(v) {
    const lang = String(v.lang || "").replace("_", "-").toLowerCase();
    if (!/^en(-|$)/.test(lang)) return -1;
    const name = String(v.name || "");
    let score = 0;
    if (lang === "en-us") score += 20;
    else if (lang === "en-gb") score += 15;
    else score += 5;
    if (/enhanced|premium|neural|natural/i.test(name)) score += 100;
    if (/samantha|\bava\b|allison|google us english|microsoft (aria|jenny)|\baria\b|\bjenny\b/i.test(name)) score += 50;
    if (/compact/i.test(name)) score -= 10;
    if (v.localService) score += 1;
    return score;
  }

  function pickBestEnglishVoice() {
    if (!("speechSynthesis" in window)) return null;
    let voices = [];
    try { voices = window.speechSynthesis.getVoices() || []; } catch (_) { voices = []; }
    if (!voices.length) return cachedVoice;
    let best = null;
    let bestScore = -1;
    voices.forEach((v) => {
      const sc = scoreEnglishVoice(v);
      if (sc > bestScore) { bestScore = sc; best = v; }
    });
    cachedVoice = bestScore >= 0 ? best : null;
    return cachedVoice;
  }

  if ("speechSynthesis" in window) {
    try {
      pickBestEnglishVoice();
      const onVoices = () => { cachedVoice = null; pickBestEnglishVoice(); };
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", onVoices);
      } else {
        window.speechSynthesis.onvoiceschanged = onVoices;
      }
    } catch (_) {}
  }

  function speakWithDeviceVoice(text, btnEl, token) {
    if (!("speechSynthesis" in window)) {
      if (btnEl) btnEl.classList.remove("speaking");
      showToast("النطق الصوتي غير مدعوم في هذا المتصفح");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = "en-US";
      utt.rate = 0.85;
      utt.pitch = 1;
      const voice = pickBestEnglishVoice();
      if (voice) {
        utt.voice = voice;
        if (voice.lang) utt.lang = voice.lang;
      }
      const done = () => { if (token === speakToken && btnEl) btnEl.classList.remove("speaking"); };
      utt.onend = done;
      utt.onerror = done;
      window.speechSynthesis.speak(utt);
    } catch (_) {
      if (btnEl) btnEl.classList.remove("speaking");
      showToast("تعذّر تشغيل النطق الصوتي الآن");
    }
  }

  function speakEnglish(text, btnEl) {
    if (!text) return;
    const token = ++speakToken;
    stopCurrentSpeech();
    clearSpeakingUI();
    if (btnEl) btnEl.classList.add("speaking");

    const map = window.EN_AUDIO_MAP || {};
    const src = map[normalizeSpeakText(text)];
    if (src && typeof Audio !== "undefined") {
      try {
        const audio = new Audio(src);
        audio.preload = "auto";
        currentAudio = audio;
        let fellBack = false;
        const fallback = () => {
          if (fellBack || token !== speakToken) return;
          fellBack = true;
          if (currentAudio === audio) currentAudio = null;
          speakWithDeviceVoice(text, btnEl, token);
        };
        audio.onended = () => {
          if (token !== speakToken) return;
          if (currentAudio === audio) currentAudio = null;
          if (btnEl) btnEl.classList.remove("speaking");
        };
        audio.onerror = fallback;
        const p = audio.play(); // called synchronously inside the tap handler (iOS requirement)
        if (p && typeof p.catch === "function") p.catch(fallback);
        return;
      } catch (_) {
        currentAudio = null;
      }
    }
    speakWithDeviceVoice(text, btnEl, token);
  }

  // === Share Helpers (Feature #9) ===
  async function shareOrCopy(title, text, url) {
    if (navigator.share) {
      try {
        const payload = { title, text };
        if (url) payload.url = url;
        await navigator.share(payload);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    const combined = url ? text + "\n" + url : text;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(combined);
        showToast("تم النسخ إلى الحافظة بنجاح ✓");
        return;
      } catch (_) {}
    }
    // Fallback textarea copy
    const ta = document.createElement("textarea");
    ta.value = combined;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("تم النسخ إلى الحافظة بنجاح ✓");
    } catch (_) {
      showToast("انسخ النص يدويًا للمشاركة");
    }
    document.body.removeChild(ta);
  }

  function shareProgress() {
    const grade = getGrade();
    const stats = getProgressStats();
    const lines = [
      "📚 ملخص إنجازي في " + (grade.heroPrefix || "الاختبارات المركزية") + " — " + grade.name + " (" + grade.term + ")",
      "التقدم العام: " + stats.done + " / " + stats.total + " درس (" + stats.pct + "%)"
    ];
    for (const s of getSubjects()) {
      const sd = s.lessons.filter((l) => !!state.doneMap[l.id]).length;
      const sp = Math.round((sd / s.lessons.length) * 100);
      lines.push("• " + subjectLabel(s) + ": " + sd + "/" + s.lessons.length + " (" + sp + "%)");
    }
    const starCount = Object.values(state.starredMap).filter(Boolean).length;
    const errCount = Object.keys(state.mistakes).length;
    lines.push("★ الدروس المهمة للمراجعة: " + starCount + " | أخطائي للتدريب: " + errCount);
    const baseUrl = window.location.origin + window.location.pathname;
    shareOrCopy("تقدمي في " + (grade.heroPrefix || "الاختبارات المركزية") + " — " + grade.shortName, lines.join("\n"), baseUrl);
  }

  function shareLesson(subId, lessonId) {
    const info = getLessonInfo(lessonId);
    if (!info) return;
    const baseUrl = window.location.origin + window.location.pathname;
    const url = baseUrl + "#lesson=" + encodeURIComponent(state.grade + "-" + subId + "-" + lessonId);
    const text = "📖 درس للمراجعة (" + getGrade().shortName + " • " + info.subject.shortName + "): " + info.lesson.t;
    shareOrCopy(info.lesson.t, text, url);
  }

  // === Deep Linking (#lesson=<grade>-<subId>-<lessonId> & backward compatible #lesson=<subId>-<lessonId>) ===
  function jumpToLesson(subId, lessonId, updateHash) {
    const sub = getSubject(subId);
    if (!sub) return;
    const lesson = sub.lessons.find((l) => l.id === lessonId);
    if (!lesson) return;
    stopExamTimer();
    state.view = subId;
    state.activeUnit = "all";
    state.query = "";
    state.openLessons[lessonId] = true;
    state.lastLesson = {
      subId: sub.id,
      lessonId: lesson.id,
      title: lesson.t,
      subjectName: sub.shortName
    };
    saveState();
    if (updateHash) {
      try {
        history.replaceState(null, "", "#lesson=" + encodeURIComponent(state.grade + "-" + subId + "-" + lessonId));
      } catch (_) {}
    }
    render();
    setTimeout(() => {
      const card = document.getElementById("lesson-card-" + lessonId);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  function handleHashRoute() {
    const hash = window.location.hash || "";
    if (!hash.startsWith("#lesson=")) return false;
    const raw = decodeURIComponent(hash.slice("#lesson=".length));
    // Format 1: <grade>-<subId>-<lessonId>
    const mGrade = raw.match(/^(g3|g4|g6|m2|m3)-([a-z]+)-(.+)$/i);
    if (mGrade) {
      const gId = mGrade[1].toLowerCase();
      const subId = mGrade[2];
      const lessonId = mGrade[3];
      if (GRADES[gId]) {
        if (state.grade !== gId) switchGrade(gId, true);
        const sub = getSubject(subId);
        if (sub && sub.lessons.some((l) => l.id === lessonId)) {
          jumpToLesson(subId, lessonId, false);
          return true;
        }
      }
    }
    // Format 2 (legacy): <subId>-<lessonId>
    const mLegacy = raw.match(/^([a-z]+)-(.+)$/i);
    if (mLegacy) {
      const subId = mLegacy[1];
      const lessonId = mLegacy[2];
      const searchOrder = [state.grade, ...GRADE_ORDER.filter((g) => g !== state.grade)];
      for (const gId of searchOrder) {
        const sub = getSubjects(gId).find((s) => s.id === subId);
        if (sub && sub.lessons.some((l) => l.id === lessonId)) {
          if (state.grade !== gId) switchGrade(gId, true);
          jumpToLesson(subId, lessonId, false);
          return true;
        }
      }
    }
    return false;
  }

  // === Question Bank & Mistakes (Features #1 & #2) ===
  function buildQuestionBank(subFilter) {
    const bank = [];
    for (const s of getSubjects()) {
      if (subFilter === "all" && isExtraSubject(s)) continue;
      if (subFilter !== "all" && s.id !== subFilter) continue;
      for (const l of s.lessons) {
        if (l.q) {
          bank.push({
            id: "q-" + l.id,
            sub: s.id,
            lessonId: l.id,
            title: l.t,
            q: l.q[0],
            opts: l.q[1],
            ans: l.q[2],
            exp: l.q[3]
          });
        }
      }
    }
    for (const ex of getExtraQuestions()) {
      if (subFilter === "all" && getSubjects().some((s) => isExtraSubject(s) && s.id === (ex.sub || ex.subId))) continue;
      if (subFilter !== "all" && ex.sub !== subFilter) continue;
      bank.push(ex);
    }
    return bank;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function recordMistake(qObj) {
    if (!qObj || !qObj.id) return;
    state.mistakes[qObj.id] = {
      id: qObj.id,
      sub: qObj.sub,
      lessonId: qObj.lessonId,
      title: qObj.title,
      q: qObj.q,
      opts: qObj.opts,
      ans: qObj.ans,
      exp: qObj.exp,
      addedAt: Date.now()
    };
    saveState();
  }

  function stopExamTimer() {
    if (state.examSession && state.examSession.timerId) {
      clearInterval(state.examSession.timerId);
      state.examSession.timerId = null;
    }
  }

  function startMockExam() {
    stopExamTimer();
    const { sub, count, minutes } = state.examConfig;
    const rawBank = buildQuestionBank(sub);
    const total = count === "all" ? rawBank.length : Math.min(Number(count) || 10, rawBank.length);
    let questions = [];
    if (sub === "all") {
      const subs = getExamSubjects();
      const bySub = subs.map((s) => rawBank.filter((q) => (q.sub || q.subId) === s.id));
      if (count === "all") {
        bySub.forEach((arr) => { questions = questions.concat(arr); });
      } else {
        const quotas = bySub.map(() => 0);
        let remaining = total;
        let round = 0;
        while (remaining > 0 && round < 100) {
          let progressed = false;
          for (let i = 0; i < bySub.length && remaining > 0; i++) {
            if (quotas[i] < bySub[i].length) {
              quotas[i]++;
              remaining--;
              progressed = true;
            }
          }
          if (!progressed) break;
          round++;
        }
        bySub.forEach((arr, i) => {
          questions = questions.concat(arr.slice(0, quotas[i]));
        });
      }
    } else {
      questions = rawBank.slice(0, total);
    }
    if (!questions.length && rawBank.length) {
      questions = rawBank.slice(0, total);
    }
    const remainingSec = Number(minutes) > 0 ? Number(minutes) * 60 : 0;

    state.examSession = {
      questions,
      answers: {},
      idx: 0,
      hasTimer: remainingSec > 0,
      remainingSec,
      timerId: null,
      finished: false
    };

    if (remainingSec > 0) {
      state.examSession.timerId = setInterval(() => {
        if (!state.examSession || state.examSession.finished) {
          stopExamTimer();
          return;
        }
        state.examSession.remainingSec--;
        const timerEl = document.getElementById("exam-timer-val");
        if (timerEl) {
          timerEl.textContent = formatTime(state.examSession.remainingSec);
          if (state.examSession.remainingSec <= 60) {
            timerEl.classList.add("urgent");
          }
        }
        if (state.examSession.remainingSec <= 0) {
          finishMockExam(true);
        }
      }, 1000);
    }
    render();
  }

  function finishMockExam(byTimeout) {
    if (!state.examSession || state.examSession.finished) return;
    stopExamTimer();
    state.examSession.finished = true;
    let addedErrors = 0;
    let correctCount = 0;
    state.examSession.questions.forEach((q, idx) => {
      const picked = state.examSession.answers[idx];
      if (picked === q.ans) {
        correctCount++;
      } else {
        recordMistake(q);
        addedErrors++;
      }
    });
    const earnedPoints = correctCount * 5;
    if (earnedPoints > 0) {
      state.quizPoints = (state.quizPoints || 0) + earnedPoints;
      saveState();
    }
    triggerCloudSync();
    if (byTimeout) {
      showToast("انتهى وقت الاختبار — حصلت على +" + earnedPoints + " نقطة!");
    } else if (addedErrors > 0) {
      showToast("+" + earnedPoints + " نقطة • حُفظ " + addedErrors + " خطأ في «أخطائي» للمراجعة");
    } else {
      showToast("ممتاز! إجابات كاملة (+" + earnedPoints + " نقطة) 🏆");
    }
    render();
  }

  function formatTime(sec) {
    const s = Math.max(0, sec);
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return mm + ":" + ss;
  }

  // === Flashcards Logic (Feature #3) ===
  function initFlashcards(subFilter, doShuffle) {
    state.fcSub = subFilter;
    let list = getFlashcards().filter((c) => subFilter === "all" || c.sub === subFilter).map((c) => c.id);
    if (doShuffle) list = shuffleArray(list);
    state.fcOrder = list;
    state.fcIndex = 0;
    state.fcFlipped = false;
  }

  // === Render Helpers ===
  function renderRuleList(items) {
    if (!items || !items.length) return "";
    return '<ul class="rule-list">' + items.map((item) => {
      if (Array.isArray(item)) {
        return "<li>" + renderRich(item[0]) + renderRuleList(item[1]) + "</li>";
      }
      return "<li>" + renderRich(item) + "</li>";
    }).join("") + "</ul>";
  }

  function renderTopBar() {
    const offlineCls = state.isOnline ? "" : " is-offline";
    const offlineText = !state.isOnline
      ? "✈ وضع عدم الاتصال"
      : (state.swReady ? "✓ جاهز بدون إنترنت" : "📱 تطبيق ويب PWA");

    return (
      '<header class="top-bar no-print">' +
        '<div class="top-bar-group">' +
          '<span class="offline-pill' + offlineCls + '">' + offlineText + '</span>' +
        '</div>' +
        '<div class="top-bar-group">' +
          '<div class="segmented" aria-label="حجم الخط">' +
            '<button class="seg-btn' + (state.fontSize === "sm" ? " active" : "") + '" data-action="font" data-val="sm" title="خط صغير">أ-</button>' +
            '<button class="seg-btn' + (state.fontSize === "md" ? " active" : "") + '" data-action="font" data-val="md" title="خط متوسط">أ</button>' +
            '<button class="seg-btn' + (state.fontSize === "lg" ? " active" : "") + '" data-action="font" data-val="lg" title="خط كبير">أ+</button>' +
          '</div>' +
          '<div class="segmented" aria-label="تغيير الثيم">' +
            '<button class="seg-btn' + (state.skin === "calm" ? " active" : "") + '" data-action="skin" data-val="calm">🌿 الهادئ</button>' +
            '<button class="seg-btn' + (state.skin === "night" ? " active" : "") + '" data-action="skin" data-val="night">🌙 الليلي</button>' +
          '</div>' +
        '</div>' +
      '</header>'
    );
  }


  function renderGradeBar() {
    const chips = GRADE_ORDER.filter((id) => !!GRADES[id]).map((id) => {
      const g = GRADES[id];
      const active = state.grade === id ? " active" : "";
      return '<button class="grade-chip' + active + '" data-action="grade" data-val="' + id + '">' + esc(g.icon || "📘") + ' ' + esc(g.shortName) + '</button>';
    }).join("");
    return (
      '<div class="grade-bar no-print" role="region" aria-label="اختيار الصف الدراسي">' +
        '<span class="grade-bar-label">🎓 الصف الدراسي المستهدف:</span>' +
        '<div class="grade-chips">' + chips + '</div>' +
      '</div>'
    );
  }

  function renderNav() {
    const errCount = Object.keys(state.mistakes).length;
    const starCount = Object.values(state.starredMap).filter(Boolean).length;
    const reviewTotal = errCount + starCount;

    const subjectBtns = getSubjects().map((s) => {
      const act = state.view === s.id ? " active" : "";
      return '<button class="nav-btn' + act + '" data-action="nav" data-val="' + s.id + '"' + (isExtraSubject(s) ? ' title="' + esc(EXTRA_SUBJECT_LABEL) + '"' : '') + '>' + esc(subjectLabel(s)) + '</button>';
    }).join("");

    return (
      '<nav class="nav-wrap no-print" aria-label="التنقل الرئيسي">' +
        '<div class="nav-row">' +
          '<button class="nav-btn' + (state.view === "home" ? " active" : "") + '" data-action="nav" data-val="home">🏠 الرئيسية</button>' +
          subjectBtns +
        '</div>' +
        '<div class="nav-row">' +
          '<button class="nav-btn tool-btn' + (state.view === "exam" ? " active" : "") + '" data-action="nav" data-val="exam">⏱ اختبار تجريبي</button>' +
          '<button class="nav-btn tool-btn' + (state.view === "mistakes" ? " active" : "") + '" data-action="nav" data-val="mistakes">★ أخطائي والمهمة' +
            (reviewTotal > 0 ? ' <span class="nav-badge">' + reviewTotal + '</span>' : '') +
          '</button>' +
          '<button class="nav-btn tool-btn' + (state.view === "flashcards" ? " active" : "") + '" data-action="nav" data-val="flashcards">🃏 بطاقات الاستذكار</button>' +
          '<button class="nav-btn tool-btn' + (state.view === "summary" ? " active" : "") + '" data-action="nav" data-val="summary">📄 ملخص ليلة الاختبار</button>' +
          '<button class="nav-btn tool-btn' + (state.view === "leaderboard" ? " active" : "") + '" data-action="nav" data-val="leaderboard">🏆 لوحة الشرف</button>' +
        '</div>' +
      '</nav>'
    );
  }

  function renderHome() {
    const stats = getProgressStats();
    const errCount = Object.keys(state.mistakes).length;
    const starCount = Object.values(state.starredMap).filter(Boolean).length;

    let resumeHtml = "";
    if (state.lastLesson) {
      resumeHtml = (
        '<section class="resume-card">' +
          '<div>' +
            '<div class="resume-label">🔖 أكمل من حيث توقفت</div>' +
            '<div class="resume-title">' + esc(state.lastLesson.title) + '</div>' +
            '<div class="resume-sub">مادة ' + esc(state.lastLesson.subjectName) + '</div>' +
          '</div>' +
          '<button class="btn btn-warm" data-action="jump-lesson" data-sub="' + esc(state.lastLesson.subId) + '" data-lesson="' + esc(state.lastLesson.lessonId) + '">متابعة الدرس ←</button>' +
        '</section>'
      );
    }

    const subjectCards = getSubjects().map((s) => {
      const sDone = s.lessons.filter((l) => !!state.doneMap[l.id]).length;
      const sPct = Math.round((sDone / s.lessons.length) * 100);
      const col = getSubAccent(s);
      return (
        '<article class="card subject-card" data-action="nav" data-val="' + s.id + '">' +
          '<div><span class="sub-badge">' + esc(s.badge) + '</span>' +
            (isExtraSubject(s) ? '<div style="margin-top:6px"><span class="sub-badge extra-subject-badge" style="background:var(--soft);color:var(--text,inherit);border:1px solid currentColor;border-radius:10px">' + esc(EXTRA_SUBJECT_LABEL) + '</span></div>' : '') +
          '</div>' +
          '<h2>' + esc(s.name) + '</h2>' +
          '<p>' + esc(s.subtitle) + '</p>' +
          '<div style="margin-top:auto">' +
            '<div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:700;color:var(--sub)">' +
              '<span>' + s.units.length + ' وحدات • ' + s.lessons.length + ' دروس</span>' +
              '<span style="color:' + col + '">' + sDone + '/' + s.lessons.length + ' (' + sPct + '%)</span>' +
            '</div>' +
            '<div class="mini-track"><div class="mini-fill" style="width:' + sPct + '%;background:' + col + '"></div></div>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    const grade = getGrade();
    const bankCount = buildQuestionBank("all").length;
    const gradeCardsHtml = GRADE_ORDER.filter((id) => !!GRADES[id]).map((id) => {
      const g = GRADES[id];
      const gs = getProgressStats(id);
      const act = state.grade === id ? " active" : "";
      return (
        '<article class="grade-card' + act + '" data-action="grade" data-val="' + id + '">' +
          '<div class="grade-card-top">' +
            '<span class="grade-card-title">' + esc(g.icon || "📘") + ' ' + esc(g.shortName) + '</span>' +
            '<span class="grade-card-badge">' + esc(g.badge) + '</span>' +
          '</div>' +
          '<div class="grade-card-sub">' + esc(g.stage) + ' • ' + gs.done + '/' + gs.total + ' درس (' + gs.pct + '%)</div>' +
          '<div class="mini-track"><div class="mini-fill" style="width:' + gs.pct + '%;background:var(--accent)"></div></div>' +
        '</article>'
      );
    }).join("");

    return (
      '<section class="hero">' +
        '<div class="hero-top">' +
          '<div>' +
            '<h1>' + esc(grade.icon || "🎓") + ' ' + esc(grade.heroPrefix || "الاختبارات المركزية") + ' — ' + esc(grade.name) + '</h1>' +
            '<p>' + esc(grade.term) + ' • ' + esc(grade.subtitle) + ' — يعمل بدون إنترنت</p>' +
          '</div>' +
        '</div>' +
        '<div class="progress-box">' +
          '<div class="progress-meta">' +
            '<span>إنجاز المذاكرة (' + esc(grade.shortName) + ')</span>' +
            '<span>' + stats.done + ' من ' + stats.total + ' درسًا (' + stats.pct + '%)</span>' +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + stats.pct + '%"></div></div>' +
        '</div>' +
        '<div class="hero-actions">' +
          '<button class="hero-btn" data-action="share-progress">📤 مشاركة التقدم</button>' +
          '<button class="hero-btn" data-action="nav" data-val="exam">⏱ ابدأ اختبارًا تجريبيًا</button>' +
          '<button class="hero-btn" data-action="nav" data-val="summary">📄 ملخص ليلة الاختبار</button>' +
          '<button class="hero-btn" data-action="nav" data-val="leaderboard">🏆 لوحة الشرف</button>' +
        '</div>' +
      '</section>' +
      '<section class="grade-grid no-print" aria-label="الصفوف المستهدفة">' + gradeCardsHtml + '</section>' +
      resumeHtml +
      '<div class="grid-2">' + subjectCards + '</div>' +
      '<section class="grid-4">' +
        '<div class="card tool-card" data-action="nav" data-val="exam">' +
          '<div class="tool-card-icon">⏱</div>' +
          '<div class="tool-card-title">الاختبار التجريبي بمؤقّت</div>' +
          '<div class="tool-card-desc">' + (grade.isCentral === false ? 'اختبار تجريبي شامل' : 'محاكاة الاختبار المركزي') + ' (' + bankCount + ' سؤالًا) مع تصحيح وتعليل فوري</div>' +
        '</div>' +
        '<div class="card tool-card" data-action="nav" data-val="mistakes">' +
          '<div class="tool-card-icon">★</div>' +
          '<div class="tool-card-title">أخطائي والمهمة للمراجعة</div>' +
          '<div class="tool-card-desc">' + errCount + ' سؤال للمراجعة • ' + starCount + ' درس محفوظ بالنجمة</div>' +
        '</div>' +
        '<div class="card tool-card" data-action="nav" data-val="flashcards">' +
          '<div class="tool-card-icon">🃏</div>' +
          '<div class="tool-card-title">بطاقات الاستذكار السريعة</div>' +
          '<div class="tool-card-desc">' + getFlashcards().length + ' بطاقة قابلة للقلب للقوانين والقواعد والمفردات</div>' +
        '</div>' +
        '<div class="card tool-card" data-action="nav" data-val="summary">' +
          '<div class="tool-card-icon">📄</div>' +
          '<div class="tool-card-title">ملخص ليلة الاختبار</div>' +
          '<div class="tool-card-desc">ورقة مكثفة لكل مادة جاهزة للمراجعة السريعة والطباعة PDF</div>' +
        '</div>' +
        '<div class="card tool-card tool-card-gold" data-action="nav" data-val="leaderboard">' +
          '<div class="tool-card-icon">🏆</div>' +
          '<div class="tool-card-title">لوحة الشرف والترتيب</div>' +
          '<div class="tool-card-desc">نافس زملاءك واجمع النقاط من الدروس والاختبارات لتصدّر الترتيب</div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderSubject(sub) {
    const sDone = sub.lessons.filter((l) => !!state.doneMap[l.id]).length;
    const sPct = Math.round((sDone / sub.lessons.length) * 100);
    const acc = getSubAccent(sub);
    const nq = normalizeArabic(state.query.trim());

    const filtered = sub.lessons.filter((l) => {
      if (state.activeUnit !== "all" && l.u !== state.activeUnit) return false;
      if (!nq) return true;
      const hay = normalizeArabic(
        l.t + " " + l.g + " " + JSON.stringify(l.r) + " " + JSON.stringify(l.e) + " " + JSON.stringify(l.voc || [])
      );
      return hay.includes(nq);
    });

    const unitPills =
      '<button class="pill' + (state.activeUnit === "all" ? " active" : "") + '" data-action="unit" data-val="all">جميع الوحدات (' + sub.lessons.length + ')</button>' +
      sub.units.map((u) => {
        const cnt = sub.lessons.filter((l) => l.u === u[0]).length;
        return '<button class="pill' + (state.activeUnit === u[0] ? " active" : "") + '" data-action="unit" data-val="' + esc(u[0]) + '">' + esc(u[1].split(":")[0]) + ' (' + cnt + ')</button>';
      }).join("");

    let unitsHtml = "";
    for (const u of sub.units) {
      const uLessons = filtered.filter((l) => l.u === u[0]);
      if (!uLessons.length) continue;

      const lessonsHtml = uLessons.map((l) => {
        const isOpen = !!state.openLessons[l.id];
        const isDone = !!state.doneMap[l.id];
        const isStar = !!state.starredMap[l.id];
        const pickedOpt = state.picked[l.id];
        const showQ = !!state.showQuizAns[l.id];
        const allExOpen = l.x.every((_, idx) => !!state.showExAns[l.id + "-" + idx]);
        const isEng = sub.id === "english" || !!l.ltr;

        let bodyHtml = "";
        if (isOpen) {
          // Rules
          bodyHtml += '<div class="sec-title">📘 الشرح والقواعد الأساسية</div>' + renderRuleList(l.r);

          // Notes
          if (l.n && l.n.length) {
            bodyHtml += '<div class="note-box"><strong>💡 ' + (getGrade().isCentral === false || isExtraSubject(sub) ? 'تنبيهات مهمة للاختبار:' : 'تنبيهات مهمة للاختبار المركزي:') + '</strong>' + renderRuleList(l.n) + '</div>';
          }

          // SVG Diagram
          const diagKey = l.v || l.d;
          if (diagKey && typeof window.renderDiagram === "function") {
            bodyHtml += window.renderDiagram(diagKey, acc);
          }

          // English Vocab with TTS
          if (l.voc && l.voc.length) {
            bodyHtml += '<div class="sec-title">🔤 المفردات الأساسية (مع النطق الصوتي)</div><div class="vocab-grid">' +
              l.voc.map((v) =>
                '<div class="vocab-card">' +
                  '<div class="vocab-top">' +
                    '<span class="vocab-word" dir="ltr">' + esc(v[0]) + '</span>' +
                    '<button class="speak-btn" data-action="speak" data-text="' + esc(v[0] + ". " + v[2]) + '" title="استمع للنطق">🔊 نطق</button>' +
                  '</div>' +
                  '<div class="vocab-ar">' + esc(v[1]) + '</div>' +
                  '<div class="vocab-ex">' + esc(v[2]) + '</div>' +
                '</div>'
              ).join("") +
            '</div>';
          }

          // Examples
          if (l.e && l.e.length) {
            bodyHtml += '<div class="sec-title">✨ أمثلة توضيحية</div><div class="examples-list">' +
              l.e.map((ex) =>
                '<div class="ex-item">' +
                  '<div class="ex-head">' +
                    '<span' + (isEng ? ' dir="ltr"' : '') + '>' + renderRich(ex[0]) + '</span>' +
                    (isEng ? '<button class="speak-btn" data-action="speak" data-text="' + esc(ex[0]) + '" title="استمع للمثال">🔊</button>' : '') +
                  '</div>' +
                  '<div class="ex-explain">' + renderRich(ex[1]) + '</div>' +
                '</div>'
              ).join("") +
            '</div>';
          }

          // Table
          if (l.h && l.h.length && l.w && l.w.length) {
            bodyHtml += '<div class="sec-title">📊 جدول توضيحي</div><div class="table-wrap"><table class="data-table"' + (isEng ? ' dir="ltr"' : '') + '>' +
              '<thead><tr>' + l.h.map((th) => '<th>' + esc(th) + '</th>').join("") + '</tr></thead>' +
              '<tbody>' + l.w.map((row) => '<tr>' + row.map((td) => '<td>' + renderRich(td) + '</td>').join("") + '</tr>').join("") + '</tbody>' +
            '</table></div>';
          }

          // Central Exam Question
          if (l.q) {
            const qOptsHtml = l.q[1].map((opt, oi) => {
              let cls = "quiz-opt";
              if (showQ || pickedOpt !== undefined) {
                if (oi === l.q[2]) cls += " correct";
                else if (pickedOpt === oi) cls += " wrong";
              }
              return '<button class="' + cls + '" data-action="pick-quiz" data-sub="' + sub.id + '" data-lesson="' + l.id + '" data-opt="' + oi + '">' +
                '<span class="opt-key">' + esc(opt[0]) + '</span>' +
                '<span>' + esc(opt[1]) + '</span>' +
              '</button>';
            }).join("");

            let fbHtml = "";
            if (pickedOpt !== undefined || showQ) {
              const isRight = pickedOpt === l.q[2];
              const fbCls = pickedOpt === undefined ? "ok" : (isRight ? "ok" : "bad");
              const fbPrefix = pickedOpt === undefined
                ? "✓ الإجابة الصحيحة (" + esc(l.q[1][l.q[2]][0]) + "): "
                : (isRight ? "✓ أحسنتِ! إجابة صحيحة — " : "✗ إجابة غير صحيحة (أُضيفت تلقائيًا إلى «أخطائي») — الصواب (" + esc(l.q[1][l.q[2]][0]) + "): ");
              fbHtml = '<div class="quiz-feedback ' + fbCls + '">' + fbPrefix + renderRich(l.q[3]) + '</div>';
            }

            bodyHtml += '<div class="sec-title">🎯 ' + (getGrade().isCentral === false || isExtraSubject(sub) ? 'نموذج سؤال بأسلوب الاختبار' : 'نموذج سؤال بأسلوب الاختبار المركزي') + '</div>' +
              '<div class="quiz-box">' +
                '<div class="quiz-q">' + renderRich(l.q[0]) + '</div>' +
                '<div class="quiz-opts">' + qOptsHtml + '</div>' +
                '<button class="btn btn-sm" data-action="toggle-quiz-ans" data-lesson="' + l.id + '">' + (showQ ? "إخفاء الإجابة" : "إظهار الإجابة والتعليل") + '</button>' +
                fbHtml +
              '</div>';
          }

          // Exercises
          if (l.x && l.x.length) {
            bodyHtml += '<div class="sec-title" style="justify-content:space-between">' +
              '<span>✏️ تمارين تطبيقية (' + l.x.length + ')</span>' +
              '<button class="btn btn-sm" data-action="toggle-all-ex" data-lesson="' + l.id + '">' + (allExOpen ? "إخفاء كل الإجابات" : "إظهار كل الإجابات") + '</button>' +
            '</div>' +
            l.x.map((ex, xi) => {
              const exKey = l.id + "-" + xi;
              const isExOpen = !!state.showExAns[exKey];
              return '<div class="ex-card">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
                  '<span><strong>' + (xi + 1) + '.</strong> ' + renderRich(ex[0]) + '</span>' +
                  '<button class="btn btn-sm" data-action="toggle-ex" data-key="' + exKey + '">' + (isExOpen ? "إخفاء" : "إظهار الإجابة") + '</button>' +
                '</div>' +
                (isExOpen ? '<div class="ex-ans">✓ ' + renderRich(ex[1]) + '</div>' : '') +
              '</div>';
            }).join("");
          }

          bodyHtml = '<div class="lesson-body">' + bodyHtml + '</div>';
        }

        return (
          '<article id="lesson-card-' + esc(l.id) + '" class="lesson-card' + (isOpen ? " is-open" : "") + (isDone ? " is-done" : "") + '">' +
            '<div class="lesson-head" data-action="toggle-lesson" data-sub="' + sub.id + '" data-lesson="' + l.id + '">' +
              '<div class="lesson-title-wrap">' +
                '<span class="lesson-cat">' + esc(l.g) + '</span>' +
                '<span class="lesson-title">' + esc(l.t) + '</span>' +
              '</div>' +
              '<div class="lesson-head-actions">' +
                '<button class="icon-btn' + (isStar ? " starred" : "") + '" data-action="star-lesson" data-lesson="' + l.id + '" title="حفظ في الدروس المهمة">' + (isStar ? "★" : "☆") + '</button>' +
                '<button class="icon-btn" data-action="share-lesson" data-sub="' + sub.id + '" data-lesson="' + l.id + '" title="مشاركة رابط هذا الدرس">🔗</button>' +
                '<button class="icon-btn done-btn' + (isDone ? " active" : "") + '" data-action="done-lesson" data-lesson="' + l.id + '" title="تمت المذاكرة">' + (isDone ? "✓ تمت" : "تم") + '</button>' +
                '<span class="chevron">▾</span>' +
              '</div>' +
            '</div>' +
            bodyHtml +
          '</article>'
        );
      }).join("");

      unitsHtml += (
        '<section class="unit-section">' +
          '<div class="unit-header">' +
            '<h3>' + esc(u[1]) + '</h3>' +
            '<p>' + esc(u[2]) + '</p>' +
          '</div>' +
          lessonsHtml +
        '</section>'
      );
    }

    if (!unitsHtml) {
      unitsHtml = '<div class="card empty-state">لا توجد دروس مطابقة لبحثك «' + esc(state.query) + '». جرّبي كلمة أخرى.</div>';
    }

    return (
      '<section class="hero">' +
        '<div class="hero-top">' +
          '<div>' +
            '<h1>' + esc(sub.name) + '</h1>' +
            '<p>' + esc(sub.subtitle) + '</p>' +
            (isExtraSubject(sub) ? '<p><strong>' + esc(EXTRA_SUBJECT_LABEL) + '</strong> — متاحة للمراجعة الإضافية.</p>' : '') +
          '</div>' +
        '</div>' +
        '<div class="progress-box">' +
          '<div class="progress-meta">' +
            '<span>تقدمك في ' + esc(sub.shortName) + '</span>' +
            '<span>' + sDone + ' / ' + sub.lessons.length + ' درس (' + sPct + '%)</span>' +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + sPct + '%"></div></div>' +
        '</div>' +
      '</section>' +
      '<div class="controls-bar">' +
        '<input type="search" id="subject-search" class="search-input" placeholder="ابحثي داخل ' + esc(sub.shortName) + '..." value="' + esc(state.query) + '" />' +
        '<button class="btn btn-sm" data-action="expand-all" data-sub="' + sub.id + '" data-open="1">توسيع الكل</button>' +
        '<button class="btn btn-sm" data-action="expand-all" data-sub="' + sub.id + '" data-open="0">طي الكل</button>' +
      '</div>' +
      '<div class="unit-pills">' + unitPills + '</div>' +
      unitsHtml
    );
  }

  // === Feature #1: Timed Mock Exam ===
  function renderExam() {
    if (!state.examSession) {
      const cfg = state.examConfig;
      const availCount = buildQuestionBank(cfg.sub).length;
      return (
        '<section class="card">' +
          '<h2 style="margin-top:0;color:var(--accent)">⏱ الاختبار التجريبي بمؤقّت (' + (getGrade().isCentral === false ? 'مراجعة شاملة للفصل' : isExtraSubject(getSubject(cfg.sub)) ? 'ممارسة إثرائية' : 'محاكاة الاختبار المركزي') + ')</h2>' +
          '<p style="color:var(--sub);margin-top:0">اختاري المادة وعدد الأسئلة والمدة الزمنية؛ وستُحفظ أي أخطاء تلقائيًا في قائمة «أخطائي» لمراجعتها لاحقًا.</p>' +
          (getSubjects().some(isExtraSubject) ? '<div class="note-box" style="margin-bottom:14px"><strong>مواد الاختبار المركزي:</strong> ' + esc(centralSubjectNames()) + '. الاختبار الشامل يغطي هذه المواد فقط مرتبةً حسب المادة. اللغة الإنجليزية: ' + esc(EXTRA_SUBJECT_LABEL) + '، ويمكنكِ إجراء اختبار منفصل لها.</div>' : '') +
          '<div class="grid-2">' +
            '<div>' +
              '<label style="display:block;font-weight:800;margin-bottom:6px">1) المادة:</label>' +
              '<div class="unit-pills">' +
                '<button class="pill' + (cfg.sub === "all" ? " active" : "") + '" data-action="exam-cfg" data-k="sub" data-v="all">' + comprehensiveExamLabel(getExamSubjects().length) + '</button>' +
                getSubjects().map((s) => '<button class="pill' + (cfg.sub === s.id ? " active" : "") + '" data-action="exam-cfg" data-k="sub" data-v="' + s.id + '">' + esc(subjectLabel(s)) + '</button>').join("") +
              '</div>' +
            '</div>' +
            '<div>' +
              '<label style="display:block;font-weight:800;margin-bottom:6px">2) عدد الأسئلة (المتوفر: ' + availCount + '):</label>' +
              '<div class="unit-pills">' +
                '<button class="pill' + (String(cfg.count) === "10" ? " active" : "") + '" data-action="exam-cfg" data-k="count" data-v="10">10 أسئلة</button>' +
                '<button class="pill' + (String(cfg.count) === "20" ? " active" : "") + '" data-action="exam-cfg" data-k="count" data-v="20">20 سؤالًا</button>' +
                '<button class="pill' + (String(cfg.count) === "all" ? " active" : "") + '" data-action="exam-cfg" data-k="count" data-v="all">الكل (' + availCount + ')</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div style="margin-bottom:16px">' +
            '<label style="display:block;font-weight:800;margin-bottom:6px">3) مدة المؤقّت:</label>' +
            '<div class="unit-pills">' +
              [5, 10, 15, 25, 0].map((m) =>
                '<button class="pill' + (Number(cfg.minutes) === m ? " active" : "") + '" data-action="exam-cfg" data-k="minutes" data-v="' + m + '">' + (m === 0 ? "بدون مؤقّت" : m + " دقائق") + '</button>'
              ).join("") +
            '</div>' +
          '</div>' +
          '<button class="btn btn-primary" data-action="exam-start" style="padding:11px 24px;font-size:0.98rem">🚀 ابدأ الاختبار الآن</button>' +
        '</section>'
      );
    }

    const ses = state.examSession;
    if (ses.finished) {
      let correct = 0;
      ses.questions.forEach((q, i) => {
        if (ses.answers[i] === q.ans) correct++;
      });
      const total = ses.questions.length;
      const pct = total ? Math.round((correct / total) * 100) : 0;
      const grade = pct >= 90 ? "ممتاز جدًا! 🌟" : pct >= 75 ? "جيد جدًا! 👏" : pct >= 60 ? "جيد — واصلي المراجعة 💪" : "تحتاجين لمراجعة الأخطاء أدناه 📖";

      const reviewHtml = ses.questions.map((q, i) => {
        const picked = ses.answers[i];
        const ok = picked === q.ans;
        const subObj = getSubject(q.sub);
        return (
          '<div class="ex-card" style="border-inline-start:4px solid ' + (ok ? "var(--ok)" : "var(--bad)") + '">' +
            '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px">' +
              '<span class="sub-badge">' + esc(subObj ? subObj.shortName : q.sub) + ' • ' + esc(q.title) + '</span>' +
              '<strong style="color:' + (ok ? "var(--ok)" : "var(--bad)") + '">' + (ok ? "✓ إجابة صحيحة" : "✗ إجابة خاطئة") + '</strong>' +
            '</div>' +
            '<div style="font-weight:800;margin-bottom:6px">' + (i + 1) + '. ' + renderRich(q.q) + '</div>' +
            '<div style="font-size:0.86rem;color:var(--sub);margin-bottom:4px">' +
              'إجابتك: <strong>' + (picked !== undefined ? esc(q.opts[picked][0] + ") " + q.opts[picked][1]) : "لم تُجب") + '</strong>' +
              (!ok ? ' • الصواب: <strong style="color:var(--ok)">' + esc(q.opts[q.ans][0] + ") " + q.opts[q.ans][1]) + '</strong>' : '') +
            '</div>' +
            '<div style="font-size:0.84rem;background:var(--soft);padding:7px 10px;border-radius:8px">' + renderRich(q.exp) + '</div>' +
          '</div>'
        );
      }).join("");

      return (
        '<section class="card" style="text-align:center;margin-bottom:14px">' +
          '<div class="score-circle">' +
            '<div class="score-pct">' + pct + '%</div>' +
            '<div class="score-lbl">' + correct + ' / ' + total + '</div>' +
          '</div>' +
          '<h2 style="margin:0 0 6px">' + grade + '</h2>' +
          '<p style="color:var(--sub);margin:0 0 14px">الأسئلة الخاطئة أُضيفت تلقائيًا إلى قائمة «أخطائي والمهمة للمراجعة».</p>' +
          '<div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">' +
            '<button class="btn btn-primary" data-action="exam-reset">اختبار جديد</button>' +
            '<button class="btn" data-action="nav" data-val="mistakes">مراجعة أخطائي ★</button>' +
          '</div>' +
        '</section>' +
        '<section class="card"><h3 style="margin-top:0">مراجعة الإجابات والتعليل</h3>' + reviewHtml + '</section>'
      );
    }

    // Active exam question
    const q = ses.questions[ses.idx];
    const subObj = getSubject(q.sub);
    const picked = ses.answers[ses.idx];
    const answeredCount = Object.keys(ses.answers).length;
    const pct = Math.round(((ses.idx + 1) / ses.questions.length) * 100);

    return (
      '<section class="card">' +
        '<div class="exam-header">' +
          '<div>' +
            '<span class="sub-badge">' + esc(subObj ? subObj.shortName : q.sub) + ' • سؤال ' + (ses.idx + 1) + ' من ' + ses.questions.length + '</span>' +
          '</div>' +
          (ses.hasTimer ? '<div id="exam-timer-val" class="timer-pill' + (ses.remainingSec <= 60 ? " urgent" : "") + '">' + formatTime(ses.remainingSec) + '</div>' : '<span class="sub-badge">بدون مؤقّت</span>') +
        '</div>' +
        '<div class="mini-track" style="margin-bottom:14px"><div class="mini-fill" style="width:' + pct + '%;background:var(--accent)"></div></div>' +
        '<div class="quiz-q" style="font-size:1.06rem;margin-bottom:14px">' + renderRich(q.q) + '</div>' +
        '<div class="quiz-opts">' +
          q.opts.map((opt, oi) =>
            '<button class="quiz-opt' + (picked === oi ? " picked" : "") + '" data-action="exam-pick" data-opt="' + oi + '">' +
              '<span class="opt-key">' + esc(opt[0]) + '</span>' +
              '<span>' + esc(opt[1]) + '</span>' +
            '</button>'
          ).join("") +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:14px">' +
          '<div style="display:flex;gap:8px">' +
            '<button class="btn" data-action="exam-nav" data-dir="-1"' + (ses.idx === 0 ? " disabled" : "") + '>السابق</button>' +
            '<button class="btn" data-action="exam-nav" data-dir="1"' + (ses.idx === ses.questions.length - 1 ? " disabled" : "") + '>التالي</button>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center">' +
            '<span style="font-size:0.82rem;color:var(--sub)">أُجيب: ' + answeredCount + '/' + ses.questions.length + '</span>' +
            '<button class="btn btn-primary" data-action="exam-finish">تسليم وتصحيح ✓</button>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  // === Feature #2: Mistakes & Starred Lessons ===
  function renderMistakes() {
    const errList = Object.values(state.mistakes);
    const starIds = Object.keys(state.starredMap).filter((id) => !!state.starredMap[id]);

    const tabsHtml =
      '<div class="unit-pills">' +
        '<button class="pill' + (state.mistakesTab === "errors" ? " active" : "") + '" data-action="mistakes-tab" data-val="errors">أخطائي للتدريب (' + errList.length + ')</button>' +
        '<button class="pill' + (state.mistakesTab === "starred" ? " active" : "") + '" data-action="mistakes-tab" data-val="starred">الدروس المهمة ★ (' + starIds.length + ')</button>' +
      '</div>';

    let contentHtml = "";
    if (state.mistakesTab === "errors") {
      if (!errList.length) {
        contentHtml = '<div class="card empty-state">🎉 رائع! لا توجد أخطاء مسجّلة حاليًا. أي سؤال تخطئين فيه داخل الدروس أو الاختبار التجريبي سيظهر هنا تلقائيًا للمراجعة.</div>';
      } else {
        contentHtml = errList.map((m) => {
          const subObj = getSubject(m.sub);
          return (
            '<article class="card" style="margin-bottom:10px;border-inline-start:4px solid var(--bad)">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
                '<span class="sub-badge">' + esc(subObj ? subObj.shortName : m.sub) + ' • ' + esc(m.title) + '</span>' +
                '<div style="display:flex;gap:6px">' +
                  '<button class="btn btn-sm" data-action="jump-lesson" data-sub="' + esc(m.sub) + '" data-lesson="' + esc(m.lessonId) + '">افتح الدرس</button>' +
                  '<button class="btn btn-sm btn-ok" data-action="master-mistake" data-id="' + esc(m.id) + '">أتقنته ✓</button>' +
                '</div>' +
              '</div>' +
              '<div style="font-weight:800;margin-bottom:8px">' + renderRich(m.q) + '</div>' +
              '<div class="ex-ans">✓ الصواب (' + esc(m.opts[m.ans][0]) + '): ' + esc(m.opts[m.ans][1]) + '<div style="font-weight:400;margin-top:4px;color:var(--text)">' + renderRich(m.exp) + '</div></div>' +
            '</article>'
          );
        }).join("");
      }
    } else {
      if (!starIds.length) {
        contentHtml = '<div class="card empty-state">لم تحفظي أي درس بالنجمة بعد. اضغطي على زر ☆ بجانب أي درس لحفظه هنا للرجوع السريع قبل الاختبار.</div>';
      } else {
        contentHtml = starIds.map((id) => {
          const info = getLessonInfo(id);
          if (!info) return "";
          return (
            '<article class="card" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
              '<div>' +
                '<span class="sub-badge">' + esc(info.subject.shortName) + ' • ' + esc(info.lesson.g) + '</span>' +
                '<div style="font-weight:800;margin-top:4px">' + esc(info.lesson.t) + '</div>' +
              '</div>' +
              '<div style="display:flex;gap:6px">' +
                '<button class="btn btn-sm btn-primary" data-action="jump-lesson" data-sub="' + info.subject.id + '" data-lesson="' + info.lesson.id + '">فتح الدرس</button>' +
                '<button class="btn btn-sm" data-action="star-lesson" data-lesson="' + info.lesson.id + '">إزالة ★</button>' +
              '</div>' +
            '</article>'
          );
        }).join("");
      }
    }

    return (
      '<section class="card" style="margin-bottom:12px">' +
        '<h2 style="margin:0 0 6px;color:var(--accent)">★ أخطائي والمهمة للمراجعة</h2>' +
        '<p style="margin:0 0 12px;color:var(--sub)">مكان واحد يجمع الأسئلة التي أخطأتِ فيها والدروس الصعبة المحفوظة بالنجمة لمراجعتها بسرعة قبل الاختبار.</p>' +
        tabsHtml +
      '</section>' +
      contentHtml
    );
  }

  // === Feature #3: Flashcards ===
  function renderFlashcards() {
    if (!state.fcOrder.length) initFlashcards(state.fcSub, false);
    const curId = state.fcOrder[state.fcIndex];
    const card = getFlashcards().find((c) => c.id === curId) || getFlashcards()[0];
    const subObj = getSubject(card.sub);
    const knownCount = state.fcOrder.filter((id) => !!state.fcKnown[id]).length;
    const isKnown = !!state.fcKnown[card.id];
    const isEng = card.sub === "english";

    return (
      '<section class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">' +
          '<h2 style="margin:0;color:var(--accent)">🃏 بطاقات الاستذكار السريعة</h2>' +
          '<span class="sub-badge">أُتقِنت في هذه الجلسة: ' + knownCount + ' / ' + state.fcOrder.length + '</span>' +
        '</div>' +
        '<div class="unit-pills">' +
          '<button class="pill' + (state.fcSub === "all" ? " active" : "") + '" data-action="fc-sub" data-val="all">الكل (' + getFlashcards().length + ')</button>' +
          getSubjects().map((s) => {
            const cnt = getFlashcards().filter((c) => c.sub === s.id).length;
            return '<button class="pill' + (state.fcSub === s.id ? " active" : "") + '" data-action="fc-sub" data-val="' + s.id + '">' + esc(subjectLabel(s)) + ' (' + cnt + ')</button>';
          }).join("") +
        '</div>' +
        '<div class="fc-stage">' +
          '<div class="fc-card' + (state.fcFlipped ? " flipped" : "") + '" data-action="fc-flip">' +
            '<div class="fc-face fc-front">' +
              '<span class="fc-meta">' + esc(subObj ? subjectLabel(subObj) : card.sub) + ' • ' + esc(card.cat) + '</span>' +
              '<div class="fc-text"' + (isEng ? ' dir="ltr"' : '') + '>' + esc(card.front) + '</div>' +
              '<div class="fc-hint">👆 انقري لقلب البطاقة وإظهار الإجابة (' + (state.fcIndex + 1) + ' / ' + state.fcOrder.length + ')</div>' +
            '</div>' +
            '<div class="fc-face fc-back">' +
              '<span class="fc-meta">✓ الإجابة</span>' +
              '<div class="fc-text">' + esc(card.back) + '</div>' +
              '<div style="display:flex;gap:8px;align-items:center">' +
                (card.speak ? '<button class="speak-btn" data-action="speak" data-text="' + esc(card.speak) + '">🔊 استمع للنطق</button>' : '') +
                '<span class="fc-hint">انقري للعودة للسؤال</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:12px">' +
          '<button class="btn" data-action="fc-nav" data-dir="-1">← السابقة</button>' +
          '<button class="btn ' + (isKnown ? "btn-ok" : "btn-primary") + '" data-action="fc-known" data-id="' + card.id + '">' + (isKnown ? "✓ أعرفها" : "تحديد كـ «أعرفها»") + '</button>' +
          '<button class="btn" data-action="fc-shuffle">🔀 خلط</button>' +
          '<button class="btn" data-action="fc-nav" data-dir="1">التالية →</button>' +
        '</div>' +
      '</section>'
    );
  }

  // === Feature #4: Night-Before-Exam Summary ===
  function renderSummary() {
    let keys = state.summarySub === "all" ? ["lughati", "math", "science", "english"] : [state.summarySub];
    if (getSubjects().some(isExtraSubject)) {
      keys = keys.filter((k) => !isExtraSubject(getSubject(k))).concat(keys.filter((k) => isExtraSubject(getSubject(k))));
    }
    const blocksHtml = keys.map((k) => {
      const sheet = getNightSummaries()[k];
      if (!sheet) return "";
      const secsHtml = sheet.sections.map((sec) => {
        let inner = "";
        if (sec.points) {
          inner += '<ul class="rule-list">' + sec.points.map((pt) => '<li>' + renderRich(pt) + '</li>').join("") + '</ul>';
        }
        if (sec.table) {
          inner += '<div class="table-wrap"><table class="data-table"' + (k === "english" ? ' dir="ltr"' : '') + '>' +
            '<thead><tr>' + sec.table.h.map((th) => '<th>' + esc(th) + '</th>').join("") + '</tr></thead>' +
            '<tbody>' + sec.table.w.map((row) => '<tr>' + row.map((td) => '<td>' + renderRich(td) + '</td>').join("") + '</tr>').join("") + '</tbody>' +
          '</table></div>';
        }
        return '<h3>' + esc(sec.heading) + '</h3>' + inner;
      }).join("");

      return (
        '<article class="sheet-block">' +
          '<h2>' + esc(sheet.title) + '</h2>' +
          (isExtraSubject(getSubject(k)) ? '<p dir="rtl"><span class="sub-badge extra-subject-badge">' + esc(EXTRA_SUBJECT_LABEL) + '</span></p>' : '') +
          '<p style="margin:0 0 10px;color:var(--sub);font-size:0.88rem">' + esc(sheet.subtitle) + '</p>' +
          secsHtml +
        '</article>'
      );
    }).join("");

    return (
      '<section class="card no-print" style="margin-bottom:14px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">' +
          '<div>' +
            '<h2 style="margin:0;color:var(--accent)">📄 ملخص ليلة الاختبار</h2>' +
            '<p style="margin:2px 0 0;color:var(--sub);font-size:0.86rem">أهم القواعد والأوزان والقوانين المتكررة — جاهزة للطباعة أو الحفظ كـ PDF</p>' +
          '</div>' +
          '<button class="btn btn-primary" data-action="print-summary">🖨️ طباعة / حفظ PDF</button>' +
        '</div>' +
        '<div class="unit-pills" style="margin-bottom:0">' +
          '<button class="pill' + (state.summarySub === "all" ? " active" : "") + '" data-action="summary-sub" data-val="all">جميع المواد</button>' +
          getSubjects().map((s) => '<button class="pill' + (state.summarySub === s.id ? " active" : "") + '" data-action="summary-sub" data-val="' + s.id + '">' + esc(subjectLabel(s)) + '</button>').join("") +
        '</div>' +
      '</section>' +
      blocksHtml
    );
  }

  // === Main Render ===
  function render() {
    applyThemeAndFont();
    const app = document.getElementById("app");
    if (!app) return;

    if (window.AuthApp && window.AuthApp.shouldShowWelcome()) {
      app.innerHTML = window.AuthApp.renderWelcomeView();
      window.AuthApp.bindDomEvents();
      return;
    }

    let mainHtml = "";
    if (state.view === "home") mainHtml = renderHome();
    else if (state.view === "exam") mainHtml = renderExam();
    else if (state.view === "mistakes") mainHtml = renderMistakes();
    else if (state.view === "flashcards") mainHtml = renderFlashcards();
    else if (state.view === "summary") mainHtml = renderSummary();
    else if (state.view === "leaderboard") {
      mainHtml = window.AuthApp ? window.AuthApp.renderLeaderboardView() : renderHome();
    } else if (state.view === "admin") {
      const adminOk = window.AuthApp && typeof window.AuthApp.isAdmin === "function" && window.AuthApp.isAdmin();
      mainHtml = (adminOk && window.AdminApp) ? window.AdminApp.renderAdminView() : renderHome();
    } else {
      const sub = getSubject(state.view);
      mainHtml = sub ? renderSubject(sub) : renderHome();
    }

    const profileBarHtml = window.AuthApp ? window.AuthApp.renderProfileBar() : "";
    const modalHtml = window.AuthApp ? window.AuthApp.renderAccountModal() : "";

    app.innerHTML =
      '<div class="app-shell">' +
        renderTopBar() +
        profileBarHtml +
        renderGradeBar() +
        renderNav() +
        '<main>' + mainHtml + '</main>' +
      '</div>' +
      modalHtml;

    if (window.AuthApp) window.AuthApp.bindDomEvents();
    if (window.AdminApp) window.AdminApp.bindDomEvents();

    // Restore focus on search input if user was typing
    const searchEl = document.getElementById("subject-search");
    if (searchEl) {
      searchEl.addEventListener("input", (e) => {
        state.query = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextSearch = document.getElementById("subject-search");
        if (nextSearch) {
          nextSearch.focus();
          try { nextSearch.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    }
  }

  // === Global Event Delegation ===
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;

    if (window.AuthApp && window.AuthApp.handleAction(action, target, e)) {
      return;
    }

    if (window.AdminApp && window.AdminApp.handleAction(action, target, e)) {
      return;
    }

    if (action === "speak") {
      e.stopPropagation();
      speakEnglish(target.dataset.text, target);
      return;
    }

    if (action === "grade") {
      switchGrade(target.dataset.val, false);
      return;
    }

    if (action === "skin") {
      state.skin = target.dataset.val;
      saveState();
      render();
      return;
    }

    if (action === "font") {
      state.fontSize = target.dataset.val;
      saveState();
      render();
      return;
    }

    if (action === "nav") {
      const nextView = target.dataset.val;
      if (state.view === "exam" && nextView !== "exam") stopExamTimer();
      state.view = nextView;
      state.activeUnit = "all";
      state.query = "";
      if (nextView === "flashcards" && !state.fcOrder.length) initFlashcards("all", false);
      if (nextView === "leaderboard" && window.AuthApp) window.AuthApp.onOpenLeaderboard();
      if (nextView === "admin" && window.AdminApp && window.AuthApp && window.AuthApp.isAdmin && window.AuthApp.isAdmin()) window.AdminApp.onOpen();
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (action === "unit") {
      state.activeUnit = target.dataset.val;
      render();
      return;
    }

    if (action === "toggle-lesson") {
      const lId = target.dataset.lesson;
      const subId = target.dataset.sub;
      const willOpen = !state.openLessons[lId];
      state.openLessons[lId] = willOpen;
      if (willOpen) {
        const info = getLessonInfo(lId);
        if (info) {
          state.lastLesson = {
            subId: subId || info.subject.id,
            lessonId: lId,
            title: info.lesson.t,
            subjectName: info.subject.shortName
          };
          saveState();
        }
      }
      render();
      return;
    }

    if (action === "done-lesson") {
      e.stopPropagation();
      const lId = target.dataset.lesson;
      state.doneMap[lId] = !state.doneMap[lId];
      saveState();
      triggerCloudSync();
      render();
      return;
    }

    if (action === "star-lesson") {
      e.stopPropagation();
      const lId = target.dataset.lesson;
      state.starredMap[lId] = !state.starredMap[lId];
      saveState();
      showToast(state.starredMap[lId] ? "★ أُضيف الدرس إلى قائمة المهمة للمراجعة" : "أُزيل الدرس من قائمة المهمة");
      render();
      return;
    }

    if (action === "share-lesson") {
      e.stopPropagation();
      shareLesson(target.dataset.sub, target.dataset.lesson);
      return;
    }

    if (action === "share-progress") {
      shareProgress();
      return;
    }

    if (action === "jump-lesson") {
      jumpToLesson(target.dataset.sub, target.dataset.lesson, true);
      return;
    }

    if (action === "expand-all") {
      const sub = getSubject(target.dataset.sub);
      const open = target.dataset.open === "1";
      if (sub) {
        sub.lessons.forEach((l) => { state.openLessons[l.id] = open; });
        render();
      }
      return;
    }

    if (action === "pick-quiz") {
      const subId = target.dataset.sub;
      const lId = target.dataset.lesson;
      const opt = Number(target.dataset.opt);
      state.picked[lId] = opt;
      const info = getLessonInfo(lId);
      if (info && info.lesson.q && opt !== info.lesson.q[2]) {
        recordMistake({
          id: "q-" + lId,
          sub: subId,
          lessonId: lId,
          title: info.lesson.t,
          q: info.lesson.q[0],
          opts: info.lesson.q[1],
          ans: info.lesson.q[2],
          exp: info.lesson.q[3]
        });
      }
      render();
      return;
    }

    if (action === "toggle-quiz-ans") {
      const lId = target.dataset.lesson;
      state.showQuizAns[lId] = !state.showQuizAns[lId];
      render();
      return;
    }

    if (action === "toggle-ex") {
      const k = target.dataset.key;
      state.showExAns[k] = !state.showExAns[k];
      render();
      return;
    }

    if (action === "toggle-all-ex") {
      const info = getLessonInfo(target.dataset.lesson);
      if (info) {
        const allOpen = info.lesson.x.every((_, i) => !!state.showExAns[info.lesson.id + "-" + i]);
        info.lesson.x.forEach((_, i) => { state.showExAns[info.lesson.id + "-" + i] = !allOpen; });
        render();
      }
      return;
    }

    // Exam actions
    if (action === "exam-cfg") {
      const k = target.dataset.k;
      const v = target.dataset.v;
      state.examConfig[k] = k === "minutes" ? Number(v) : v;
      render();
      return;
    }
    if (action === "exam-start") {
      startMockExam();
      return;
    }
    if (action === "exam-pick" && state.examSession && !state.examSession.finished) {
      state.examSession.answers[state.examSession.idx] = Number(target.dataset.opt);
      render();
      return;
    }
    if (action === "exam-nav" && state.examSession && !state.examSession.finished) {
      const next = state.examSession.idx + Number(target.dataset.dir);
      if (next >= 0 && next < state.examSession.questions.length) {
        state.examSession.idx = next;
        render();
      }
      return;
    }
    if (action === "exam-finish") {
      finishMockExam(false);
      return;
    }
    if (action === "exam-reset") {
      stopExamTimer();
      state.examSession = null;
      render();
      return;
    }

    // Mistakes actions
    if (action === "mistakes-tab") {
      state.mistakesTab = target.dataset.val;
      render();
      return;
    }
    if (action === "master-mistake") {
      delete state.mistakes[target.dataset.id];
      saveState();
      showToast("رائع! أُزيل السؤال من قائمة أخطائي ✓");
      render();
      return;
    }

    // Flashcards actions
    if (action === "fc-sub") {
      initFlashcards(target.dataset.val, false);
      render();
      return;
    }
    if (action === "fc-flip") {
      state.fcFlipped = !state.fcFlipped;
      render();
      return;
    }
    if (action === "fc-nav") {
      const len = state.fcOrder.length;
      if (len) {
        state.fcIndex = (state.fcIndex + Number(target.dataset.dir) + len) % len;
        state.fcFlipped = false;
        render();
      }
      return;
    }
    if (action === "fc-shuffle") {
      initFlashcards(state.fcSub, true);
      showToast("تم خلط البطاقات 🔀");
      render();
      return;
    }
    if (action === "fc-known") {
      const id = target.dataset.id;
      state.fcKnown[id] = !state.fcKnown[id];
      render();
      return;
    }

    // Summary actions
    if (action === "summary-sub") {
      state.summarySub = target.dataset.val;
      render();
      return;
    }
    if (action === "print-summary") {
      window.print();
      return;
    }
  });

  // === Online/Offline & Service Worker ===
  window.addEventListener("online", () => { state.isOnline = true; render(); });
  window.addEventListener("offline", () => { state.isOnline = false; render(); });
  window.addEventListener("hashchange", handleHashRoute);

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("./sw.js")
      .then(() => {
        state.swReady = true;
        render();
      })
      .catch(() => {});
  }

  // === Boot ===
  loadState();
  initFlashcards("all", false);
  if (window.AuthApp) {
    window.AuthApp.init({
      render: render,
      showToast: showToast,
      getProgressPayload: getCloudProgressPayload,
      applyCloudProgress: applyCloudProgress,
      setGrade: switchGrade,
      getSkin: function () { return state.skin; }
    });
  }
  if (window.AdminApp) {
    window.AdminApp.init({
      render: render,
      showToast: showToast,
      goHome: function () { state.view = "home"; render(); }
    });
  }
  if (!handleHashRoute()) {
    render();
  }
  registerSW();
})();
