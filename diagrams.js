/* All 17 interactive theme-aware SVG diagrams */
(function () {
  function renderDiagram(kind, subAccent) {
    if (!kind) return "";
    const fg = "var(--text)";
    const muted = "var(--sub)";
    const grid = "var(--border)";
    const card = "var(--card)";
    const soft = "var(--soft)";
    const svgBg = "var(--svg-bg)";
    const acc = subAccent || "var(--accent)";
    const accSoft = "var(--accent-soft)";
    const warm = "var(--warm)";
    const warnSoft = "var(--warn-soft)";
    const ok = "var(--ok)";
    const okSoft = "var(--ok-soft)";
    const bad = "var(--bad)";
    const badSoft = "var(--bad-soft)";

    const wrap = (svg, caption, dirAttr) =>
      '<div class="diagram-box"' + (dirAttr ? ' dir="' + dirAttr + '"' : '') + '>' +
        svg +
        '<div class="diagram-cap" dir="rtl">' + caption + '</div>' +
      '</div>';

    if (kind === "abs_line") {
      const ticks = [-4, -2, 0, 2, 3, 4, 6, 8, 10].map((v) => {
        const x = 60 + (v + 4) * 22;
        return '<g><line x1="' + x + '" y1="62" x2="' + x + '" y2="74" stroke="' + muted + '" stroke-width="1.5"/>' +
               '<text x="' + x + '" y="92" font-size="12" fill="' + fg + '" text-anchor="middle">' + v + '</text></g>';
      }).join("");
      return wrap(
        '<svg viewBox="0 0 420 110" width="100%" style="max-width:460px;display:block;margin:0 auto">' +
          '<line x1="30" y1="68" x2="390" y2="68" stroke="' + fg + '" stroke-width="2"/>' +
          '<polygon points="390,68 380,63 380,73" fill="' + fg + '"/>' +
          '<polygon points="30,68 40,63 40,73" fill="' + fg + '"/>' +
          ticks +
          '<circle cx="104" cy="68" r="6" fill="' + acc + '"/>' +
          '<circle cx="214" cy="68" r="5" fill="' + warm + '"/>' +
          '<circle cx="324" cy="68" r="6" fill="' + acc + '"/>' +
          '<path d="M 214 54 Q 159 24 104 54" fill="none" stroke="' + acc + '" stroke-width="2" stroke-dasharray="4,3"/>' +
          '<path d="M 214 54 Q 269 24 324 54" fill="none" stroke="' + acc + '" stroke-width="2" stroke-dasharray="4,3"/>' +
          '<text x="159" y="30" font-size="12" font-weight="700" fill="' + acc + '" text-anchor="middle">-5 وحدات</text>' +
          '<text x="269" y="30" font-size="12" font-weight="700" fill="' + acc + '" text-anchor="middle">+5 وحدات</text>' +
          '<text x="214" y="18" font-size="12" font-weight="700" fill="' + warm + '" text-anchor="middle">المنتصف = 3</text>' +
        '</svg>',
        "تمثيل معادلة القيمة المطلقة |س - 3| = 5 على خط الأعداد (الحلان: -2 و 8)"
      );
    }

    if (kind === "func_map") {
      return wrap(
        '<svg viewBox="0 0 460 150" width="100%" style="max-width:480px;display:block;margin:0 auto">' +
          '<rect x="14" y="10" width="200" height="130" rx="10" fill="' + card + '" stroke="' + grid + '"/>' +
          '<text x="114" y="28" font-size="12" font-weight="700" fill="' + ok + '" text-anchor="middle">✓ دالة (سهم واحد من كل عنصر)</text>' +
          '<ellipse cx="62" cy="84" rx="28" ry="42" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="1.5"/>' +
          '<ellipse cx="164" cy="84" rx="28" ry="42" fill="' + warnSoft + '" stroke="' + warm + '" stroke-width="1.5"/>' +
          '<text x="62" y="64" font-size="12" fill="' + fg + '" text-anchor="middle">1</text>' +
          '<text x="62" y="88" font-size="12" fill="' + fg + '" text-anchor="middle">2</text>' +
          '<text x="62" y="112" font-size="12" fill="' + fg + '" text-anchor="middle">3</text>' +
          '<text x="164" y="68" font-size="12" fill="' + fg + '" text-anchor="middle">4</text>' +
          '<text x="164" y="104" font-size="12" fill="' + fg + '" text-anchor="middle">7</text>' +
          '<line x1="76" y1="60" x2="146" y2="66" stroke="' + acc + '" stroke-width="1.8"/>' +
          '<line x1="76" y1="84" x2="146" y2="68" stroke="' + acc + '" stroke-width="1.8"/>' +
          '<line x1="76" y1="108" x2="146" y2="100" stroke="' + acc + '" stroke-width="1.8"/>' +
          '<text x="62" y="136" font-size="10" fill="' + muted + '" text-anchor="middle">المجال</text>' +
          '<text x="164" y="136" font-size="10" fill="' + muted + '" text-anchor="middle">المدى</text>' +
          '<rect x="242" y="10" width="204" height="130" rx="10" fill="' + card + '" stroke="' + grid + '"/>' +
          '<text x="344" y="28" font-size="12" font-weight="700" fill="' + bad + '" text-anchor="middle">✗ ليست دالة (الخط الرأسي يقطع بنقطتين)</text>' +
          '<line x1="270" y1="88" x2="420" y2="88" stroke="' + muted + '" stroke-width="1"/>' +
          '<line x1="310" y1="42" x2="310" y2="132" stroke="' + muted + '" stroke-width="1"/>' +
          '<circle cx="348" cy="88" r="30" fill="none" stroke="' + acc + '" stroke-width="2.2"/>' +
          '<line x1="360" y1="44" x2="360" y2="132" stroke="' + bad + '" stroke-width="2" stroke-dasharray="4,3"/>' +
          '<circle cx="360" cy="60" r="4" fill="' + bad + '"/>' +
          '<circle cx="360" cy="116" r="4" fill="' + bad + '"/>' +
        '</svg>',
        "المخطط السهمي للدالة واختبار الخط الرأسي"
      );
    }

    if (kind === "coord_intercepts") {
      const hLines = [40, 70, 100, 130, 160].map((y) =>
        '<line x1="40" y1="' + y + '" x2="320" y2="' + y + '" stroke="' + grid + '" stroke-width="1"/>'
      ).join("");
      const vLines = [70, 110, 150, 190, 230, 270, 310].map((x) =>
        '<line x1="' + x + '" y1="20" x2="' + x + '" y2="170" stroke="' + grid + '" stroke-width="1"/>'
      ).join("");
      return wrap(
        '<svg viewBox="0 0 360 190" width="100%" style="max-width:390px;display:block;margin:0 auto">' +
          hLines + vLines +
          '<line x1="40" y1="140" x2="325" y2="140" stroke="' + fg + '" stroke-width="2"/>' +
          '<line x1="90" y1="18" x2="90" y2="175" stroke="' + fg + '" stroke-width="2"/>' +
          '<text x="328" y="144" font-size="12" fill="' + fg + '">س</text>' +
          '<text x="86" y="15" font-size="12" fill="' + fg + '">ص</text>' +
          '<line x1="60" y1="45" x2="300" y2="155" stroke="' + acc + '" stroke-width="3"/>' +
          '<circle cx="90" cy="59" r="5.5" fill="' + warm + '"/>' +
          '<text x="135" y="56" font-size="12" font-weight="700" fill="' + warm + '">المقطع الصادي (0، 4)</text>' +
          '<circle cx="268" cy="140" r="5.5" fill="' + acc + '"/>' +
          '<text x="268" y="164" font-size="12" font-weight="700" fill="' + acc + '" text-anchor="middle">المقطع السيني (6، 0)</text>' +
        '</svg>',
        "تمثيل المعادلة 2س + 3ص = 12 باستخدام المقطعين السيني والصادي"
      );
    }

    if (kind === "slopes") {
      const items = [
        ["ميل موجب (م > 0)", 22, 82, 88, 32],
        ["ميل سالب (م < 0)", 22, 32, 88, 82],
        ["ميل صفري (م = 0)", 20, 58, 90, 58],
        ["غير معرّف", 55, 26, 55, 88]
      ];
      const groups = items.map((it, idx) => {
        const ox = idx * 114 + 4;
        return '<g transform="translate(' + ox + ',0)">' +
          '<rect x="2" y="6" width="106" height="108" rx="8" fill="' + card + '" stroke="' + grid + '"/>' +
          '<line x1="16" y1="58" x2="94" y2="58" stroke="' + grid + '" stroke-width="1"/>' +
          '<line x1="55" y1="22" x2="55" y2="92" stroke="' + grid + '" stroke-width="1"/>' +
          '<line x1="' + it[1] + '" y1="' + it[2] + '" x2="' + it[3] + '" y2="' + it[4] + '" stroke="' + (idx === 3 ? bad : acc) + '" stroke-width="3" stroke-linecap="round"/>' +
          '<text x="55" y="106" font-size="10.5" font-weight="700" fill="' + fg + '" text-anchor="middle">' + it[0] + '</text>' +
        '</g>';
      }).join("");
      return wrap(
        '<svg viewBox="0 0 460 120" width="100%" style="max-width:480px;display:block;margin:0 auto">' + groups + '</svg>',
        "الحالات الأربع لميل المستقيم"
      );
    }

    if (kind === "slope_intercept") {
      return wrap(
        '<svg viewBox="0 0 360 190" width="100%" style="max-width:390px;display:block;margin:0 auto">' +
          '<line x1="40" y1="150" x2="320" y2="150" stroke="' + fg + '" stroke-width="1.8"/>' +
          '<line x1="100" y1="20" x2="100" y2="175" stroke="' + fg + '" stroke-width="1.8"/>' +
          '<line x1="70" y1="165" x2="270" y2="25" stroke="' + acc + '" stroke-width="3"/>' +
          '<circle cx="100" cy="144" r="5" fill="' + warm + '"/>' +
          '<text x="64" y="138" font-size="11.5" font-weight="700" fill="' + warm + '">ب = 1</text>' +
          '<line x1="140" y1="116" x2="200" y2="116" stroke="' + warm + '" stroke-width="2" stroke-dasharray="4,3"/>' +
          '<line x1="200" y1="116" x2="200" y2="74" stroke="' + ok + '" stroke-width="2" stroke-dasharray="4,3"/>' +
          '<text x="170" y="131" font-size="11" font-weight="700" fill="' + warm + '" text-anchor="middle">أفقي (+1)</text>' +
          '<text x="238" y="98" font-size="11" font-weight="700" fill="' + ok + '" text-anchor="middle">رأسي (+2)</text>' +
          '<text x="260" y="45" font-size="13" font-weight="700" fill="' + acc + '">ص = 2س + 1</text>' +
        '</svg>',
        "تعيين المقطع الصادي (ب) ثم التحرك حسب الميل (م = التغير الرأسي ÷ الأفقي)"
      );
    }

    if (kind === "parallel_perp") {
      return wrap(
        '<svg viewBox="0 0 440 130" width="100%" style="max-width:460px;display:block;margin:0 auto">' +
          '<rect x="10" y="8" width="200" height="114" rx="10" fill="' + card + '" stroke="' + grid + '"/>' +
          '<line x1="40" y1="88" x2="175" y2="30" stroke="' + acc + '" stroke-width="3"/>' +
          '<line x1="45" y1="108" x2="180" y2="50" stroke="' + warm + '" stroke-width="3"/>' +
          '<text x="110" y="24" font-size="12" font-weight="700" fill="' + fg + '" text-anchor="middle">متوازيان: م₁ = م₂</text>' +
          '<rect x="230" y="8" width="200" height="114" rx="10" fill="' + card + '" stroke="' + grid + '"/>' +
          '<line x1="265" y1="102" x2="395" y2="36" stroke="' + acc + '" stroke-width="3"/>' +
          '<line x1="295" y1="28" x2="361" y2="112" stroke="' + warm + '" stroke-width="3"/>' +
          '<rect x="331" y="62" width="10" height="10" fill="none" stroke="' + fg + '" stroke-width="1.5" transform="rotate(-27 331 62)"/>' +
          '<text x="330" y="24" font-size="12" font-weight="700" fill="' + fg + '" text-anchor="middle">متعامدان: م₁ × م₂ = -1</text>' +
        '</svg>',
        "مقارنة المستقيمين المتوازيين والمتعامدين"
      );
    }

    if (kind === "ineq_line") {
      return wrap(
        '<svg viewBox="0 0 420 120" width="100%" style="max-width:450px;display:block;margin:0 auto">' +
          '<text x="210" y="20" font-size="12" font-weight="700" fill="' + acc + '" text-anchor="middle">س &gt; 5 (دائرة مفتوحة ○ لأن 5 غير مشمول)</text>' +
          '<line x1="40" y1="42" x2="380" y2="42" stroke="' + muted + '" stroke-width="2"/>' +
          '<line x1="220" y1="42" x2="375" y2="42" stroke="' + acc + '" stroke-width="4"/>' +
          '<polygon points="382,42 370,36 370,48" fill="' + acc + '"/>' +
          '<circle cx="220" cy="42" r="6" fill="' + svgBg + '" stroke="' + acc + '" stroke-width="2.5"/>' +
          '<text x="220" y="62" font-size="12" fill="' + fg + '" text-anchor="middle">5</text>' +
          '<text x="210" y="82" font-size="12" font-weight="700" fill="' + warm + '" text-anchor="middle">س ≥ -4 (دائرة مغلقة ● لأن -4 مشمول)</text>' +
          '<line x1="40" y1="100" x2="380" y2="100" stroke="' + muted + '" stroke-width="2"/>' +
          '<line x1="160" y1="100" x2="375" y2="100" stroke="' + warm + '" stroke-width="4"/>' +
          '<polygon points="382,100 370,94 370,106" fill="' + warm + '"/>' +
          '<circle cx="160" cy="100" r="6" fill="' + warm + '"/>' +
          '<text x="160" y="117" font-size="12" fill="' + fg + '" text-anchor="middle">-4</text>' +
        '</svg>',
        "الفرق بين الدائرة المفتوحة (○) والمغلقة (●) على خط الأعداد"
      );
    }

    if (kind === "compound_ineq") {
      return wrap(
        '<svg viewBox="0 0 420 120" width="100%" style="max-width:450px;display:block;margin:0 auto">' +
          '<text x="210" y="20" font-size="12" font-weight="700" fill="' + acc + '" text-anchor="middle">متباينة (و / تقاطع): -3 ≤ س ≤ 7</text>' +
          '<line x1="40" y1="40" x2="380" y2="40" stroke="' + muted + '" stroke-width="2"/>' +
          '<line x1="130" y1="40" x2="290" y2="40" stroke="' + acc + '" stroke-width="5"/>' +
          '<circle cx="130" cy="40" r="6" fill="' + acc + '"/>' +
          '<circle cx="290" cy="40" r="6" fill="' + acc + '"/>' +
          '<text x="130" y="58" font-size="12" fill="' + fg + '" text-anchor="middle">-3</text>' +
          '<text x="290" y="58" font-size="12" fill="' + fg + '" text-anchor="middle">7</text>' +
          '<text x="210" y="80" font-size="12" font-weight="700" fill="' + warm + '" text-anchor="middle">متباينة (أو / اتحاد): س &lt; -5 أو س &gt; 3</text>' +
          '<line x1="40" y1="98" x2="380" y2="98" stroke="' + muted + '" stroke-width="2"/>' +
          '<line x1="45" y1="98" x2="140" y2="98" stroke="' + warm + '" stroke-width="4"/>' +
          '<polygon points="38,98 50,92 50,104" fill="' + warm + '"/>' +
          '<line x1="270" y1="98" x2="375" y2="98" stroke="' + warm + '" stroke-width="4"/>' +
          '<polygon points="382,98 370,92 370,104" fill="' + warm + '"/>' +
          '<circle cx="140" cy="98" r="6" fill="' + svgBg + '" stroke="' + warm + '" stroke-width="2.5"/>' +
          '<circle cx="270" cy="98" r="6" fill="' + svgBg + '" stroke="' + warm + '" stroke-width="2.5"/>' +
          '<text x="140" y="116" font-size="12" fill="' + fg + '" text-anchor="middle">-5</text>' +
          '<text x="270" y="116" font-size="12" fill="' + fg + '" text-anchor="middle">3</text>' +
        '</svg>',
        "تمثيل التقاطع (و) والاتحاد (أو) في المتباينات المركبة"
      );
    }

    if (kind === "system_intersect") {
      return wrap(
        '<svg viewBox="0 0 360 185" width="100%" style="max-width:390px;display:block;margin:0 auto">' +
          '<line x1="45" y1="150" x2="320" y2="150" stroke="' + fg + '" stroke-width="1.8"/>' +
          '<line x1="100" y1="20" x2="100" y2="170" stroke="' + fg + '" stroke-width="1.8"/>' +
          '<line x1="65" y1="165" x2="255" y2="30" stroke="' + acc + '" stroke-width="2.8"/>' +
          '<line x1="95" y1="30" x2="295" y2="165" stroke="' + warm + '" stroke-width="2.8"/>' +
          '<circle cx="178" cy="85" r="6.5" fill="' + ok + '"/>' +
          '<text x="178" y="68" font-size="12" font-weight="700" fill="' + ok + '" text-anchor="middle">نقطة الحل (2، 5)</text>' +
          '<text x="260" y="42" font-size="11" fill="' + acc + '">ص = 2س + 1</text>' +
          '<text x="285" y="142" font-size="11" fill="' + warm + '" text-anchor="end">3س + ص = 11</text>' +
        '</svg>',
        "حل نظام معادلتين خطيتين هو نقطة تقاطع المستقيمين"
      );
    }

    if (kind === "earthquake") {
      return wrap(
        '<svg viewBox="0 0 440 165" width="100%" style="max-width:460px;display:block;margin:0 auto">' +
          '<rect x="20" y="42" width="400" height="110" rx="8" fill="' + soft + '" stroke="' + grid + '"/>' +
          '<line x1="20" y1="42" x2="420" y2="42" stroke="' + acc + '" stroke-width="3"/>' +
          '<line x1="165" y1="42" x2="255" y2="152" stroke="' + bad + '" stroke-width="2.5" stroke-dasharray="6,4"/>' +
          '<circle cx="215" cy="104" r="10" fill="' + bad + '"/>' +
          '<circle cx="215" cy="104" r="24" fill="none" stroke="' + bad + '" stroke-width="1.5" stroke-dasharray="3,3"/>' +
          '<circle cx="215" cy="104" r="40" fill="none" stroke="' + warm + '" stroke-width="1.5" stroke-dasharray="3,3"/>' +
          '<line x1="215" y1="42" x2="215" y2="94" stroke="' + fg + '" stroke-width="1.5" stroke-dasharray="3,3"/>' +
          '<circle cx="215" cy="42" r="6" fill="' + warm + '"/>' +
          '<text x="215" y="26" font-size="12" font-weight="700" fill="' + warm + '" text-anchor="middle">المركز السطحي للزلزال</text>' +
          '<text x="315" y="108" font-size="12" font-weight="700" fill="' + bad + '">بؤرة الزلزال (داخل الأرض)</text>' +
          '<text x="115" y="138" font-size="11.5" font-weight="700" fill="' + fg + '">الصدع</text>' +
        '</svg>',
        "بؤرة الزلزال والمركز السطحي وانتشار الموجات الزلزالية على طول الصدع"
      );
    }

    if (kind === "plates") {
      return wrap(
        '<svg viewBox="0 0 460 155" width="100%" style="max-width:480px;display:block;margin:0 auto">' +
          '<circle cx="80" cy="78" r="58" fill="' + acc + '" opacity="0.22" stroke="' + acc + '" stroke-width="2"/>' +
          '<circle cx="80" cy="78" r="43" fill="' + warm + '" opacity="0.28" stroke="' + warm + '" stroke-width="1.5"/>' +
          '<circle cx="80" cy="78" r="26" fill="' + bad + '" opacity="0.35" stroke="' + bad + '" stroke-width="1.5"/>' +
          '<circle cx="80" cy="78" r="12" fill="' + bad + '"/>' +
          '<text x="80" y="150" font-size="11" font-weight="700" fill="' + fg + '" text-anchor="middle">طبقات الأرض الأربع</text>' +
          '<g transform="translate(162,14)">' +
            '<rect x="0" y="0" width="286" height="36" rx="8" fill="' + card + '" stroke="' + grid + '"/>' +
            '<text x="274" y="23" font-size="12" font-weight="700" fill="' + acc + '" text-anchor="end">حدود متباعدة: ← صفيحة | صفيحة →</text>' +
            '<rect x="0" y="46" width="286" height="36" rx="8" fill="' + card + '" stroke="' + grid + '"/>' +
            '<text x="274" y="69" font-size="12" font-weight="700" fill="' + warm + '" text-anchor="end">حدود متقاربة: → صفيحة | صفيحة ←</text>' +
            '<rect x="0" y="92" width="286" height="36" rx="8" fill="' + card + '" stroke="' + grid + '"/>' +
            '<text x="274" y="115" font-size="12" font-weight="700" fill="' + bad + '" text-anchor="end">حدود جانبية: ↑ صفيحة | صفيحة ↓</text>' +
          '</g>' +
        '</svg>',
        "طبقات الأرض (القشرة، الستار، اللب الخارجي، اللب الداخلي) وأنواع حدود الصفائح"
      );
    }

    if (kind === "cell_division") {
      const nCells = [268, 316, 368, 416].map((cx) =>
        '<g><line x1="342" y1="67" x2="' + cx + '" y2="94" stroke="' + warm + '" stroke-width="1.6"/>' +
        '<circle cx="' + cx + '" cy="108" r="12" fill="' + warnSoft + '" stroke="' + warm + '" stroke-width="2"/>' +
        '<text x="' + cx + '" y="112" font-size="10.5" font-weight="700" fill="' + fg + '" text-anchor="middle">n</text></g>'
      ).join("");
      return wrap(
        '<svg viewBox="0 0 460 140" width="100%" style="max-width:480px;display:block;margin:0 auto">' +
          '<rect x="10" y="8" width="208" height="124" rx="10" fill="' + card + '" stroke="' + grid + '"/>' +
          '<text x="114" y="26" font-size="12" font-weight="700" fill="' + acc + '" text-anchor="middle">الانقسام المتساوي (2n → خليتان)</text>' +
          '<circle cx="114" cy="54" r="16" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="2"/>' +
          '<text x="114" y="59" font-size="11" font-weight="700" fill="' + fg + '" text-anchor="middle">2n</text>' +
          '<line x1="104" y1="70" x2="74" y2="92" stroke="' + acc + '" stroke-width="2"/>' +
          '<line x1="124" y1="70" x2="154" y2="92" stroke="' + acc + '" stroke-width="2"/>' +
          '<circle cx="68" cy="106" r="14" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="2"/>' +
          '<text x="68" y="110" font-size="11" font-weight="700" fill="' + fg + '" text-anchor="middle">2n</text>' +
          '<circle cx="160" cy="106" r="14" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="2"/>' +
          '<text x="160" y="110" font-size="11" font-weight="700" fill="' + fg + '" text-anchor="middle">2n</text>' +
          '<rect x="234" y="8" width="216" height="124" rx="10" fill="' + card + '" stroke="' + grid + '"/>' +
          '<text x="342" y="26" font-size="12" font-weight="700" fill="' + warm + '" text-anchor="middle">الانقسام المنصّف (2n → 4 خلايا n)</text>' +
          '<circle cx="342" cy="52" r="15" fill="' + warnSoft + '" stroke="' + warm + '" stroke-width="2"/>' +
          '<text x="342" y="56" font-size="11" font-weight="700" fill="' + fg + '" text-anchor="middle">2n</text>' +
          nCells +
        '</svg>',
        "مقارنة الانقسام المتساوي (للنمو) والانقسام المنصّف (لتكوين الأمشاج)"
      );
    }

    if (kind === "dna_helix") {
      const pairs = [["A", "T", 32], ["C", "G", 60], ["T", "A", 88], ["G", "C", 116]];
      const rows = pairs.map((pr) =>
        '<g><rect x="126" y="' + (pr[2] - 9) + '" width="78" height="18" rx="4" fill="' + accSoft + '" stroke="' + acc + '"/>' +
        '<rect x="216" y="' + (pr[2] - 9) + '" width="78" height="18" rx="4" fill="' + warnSoft + '" stroke="' + warm + '"/>' +
        '<line x1="204" y1="' + pr[2] + '" x2="216" y2="' + pr[2] + '" stroke="' + muted + '" stroke-width="2" stroke-dasharray="2,2"/>' +
        '<text x="165" y="' + (pr[2] + 4) + '" font-size="12" font-weight="700" fill="' + fg + '" text-anchor="middle">' + pr[0] + '</text>' +
        '<text x="255" y="' + (pr[2] + 4) + '" font-size="12" font-weight="700" fill="' + fg + '" text-anchor="middle">' + pr[1] + '</text></g>'
      ).join("");
      return wrap(
        '<svg viewBox="0 0 420 145" width="100%" style="max-width:440px;display:block;margin:0 auto">' +
          '<line x1="120" y1="18" x2="120" y2="132" stroke="' + acc + '" stroke-width="6" stroke-linecap="round"/>' +
          '<line x1="300" y1="18" x2="300" y2="132" stroke="' + acc + '" stroke-width="6" stroke-linecap="round"/>' +
          rows +
          '<text x="58" y="78" font-size="11.5" font-weight="700" fill="' + acc + '" text-anchor="middle">سكر + فوسفات</text>' +
          '<text x="362" y="78" font-size="11.5" font-weight="700" fill="' + acc + '" text-anchor="middle">سكر + فوسفات</text>' +
        '</svg>',
        "تركيب سلم DNA: ارتباط الأدينين (A) بالثايمين (T) والجوانين (G) بالسيتوسين (C)"
      );
    }

    if (kind === "punnett") {
      return wrap(
        '<svg viewBox="0 0 380 155" width="100%" style="max-width:400px;display:block;margin:0 auto">' +
          '<text x="155" y="24" font-size="13" font-weight="700" fill="' + acc + '" text-anchor="middle">T</text>' +
          '<text x="235" y="24" font-size="13" font-weight="700" fill="' + warm + '" text-anchor="middle">t</text>' +
          '<text x="95" y="64" font-size="13" font-weight="700" fill="' + acc + '" text-anchor="middle">T</text>' +
          '<text x="95" y="116" font-size="13" font-weight="700" fill="' + warm + '" text-anchor="middle">t</text>' +
          '<rect x="115" y="34" width="80" height="52" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="1.5"/>' +
          '<rect x="195" y="34" width="80" height="52" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="1.5"/>' +
          '<rect x="115" y="86" width="80" height="52" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="1.5"/>' +
          '<rect x="195" y="86" width="80" height="52" fill="' + warnSoft + '" stroke="' + warm + '" stroke-width="1.5"/>' +
          '<text x="155" y="65" font-size="14" font-weight="700" fill="' + fg + '" text-anchor="middle">TT (طويل)</text>' +
          '<text x="235" y="65" font-size="14" font-weight="700" fill="' + fg + '" text-anchor="middle">Tt (طويل)</text>' +
          '<text x="155" y="117" font-size="14" font-weight="700" fill="' + fg + '" text-anchor="middle">Tt (طويل)</text>' +
          '<text x="235" y="117" font-size="14" font-weight="700" fill="' + warm + '" text-anchor="middle">tt (قصير)</text>' +
          '<text x="330" y="72" font-size="12" font-weight="700" fill="' + acc + '" text-anchor="middle">75% طويل</text>' +
          '<text x="330" y="96" font-size="12" font-weight="700" fill="' + warm + '" text-anchor="middle">25% قصير</text>' +
        '</svg>',
        "مربع بانيت لتزاوج نباتين هجينين (Tt × Tt)"
      );
    }

    if (kind === "atom_model") {
      return wrap(
        '<svg viewBox="0 0 420 155" width="100%" style="max-width:440px;display:block;margin:0 auto">' +
          '<circle cx="150" cy="78" r="62" fill="none" stroke="' + grid + '" stroke-width="1.8" stroke-dasharray="4,3"/>' +
          '<circle cx="150" cy="78" r="38" fill="none" stroke="' + acc + '" stroke-width="1.8"/>' +
          '<circle cx="150" cy="78" r="18" fill="' + warnSoft + '" stroke="' + warm + '" stroke-width="2"/>' +
          '<text x="150" y="82" font-size="11" font-weight="700" fill="' + fg + '" text-anchor="middle">p⁺ n⁰</text>' +
          '<circle cx="150" cy="40" r="5" fill="' + acc + '"/>' +
          '<circle cx="150" cy="116" r="5" fill="' + acc + '"/>' +
          '<circle cx="212" cy="78" r="5" fill="' + acc + '"/>' +
          '<circle cx="88" cy="78" r="5" fill="' + acc + '"/>' +
          '<text x="260" y="48" font-size="12" font-weight="700" fill="' + warm + '">النواة: بروتونات (+) ونيوترونات (0)</text>' +
          '<text x="260" y="80" font-size="12" font-weight="700" fill="' + acc + '">إلكترونات سالبة (-) في مستويات الطاقة</text>' +
          '<text x="260" y="112" font-size="11.5" fill="' + muted + '">النيوترونات = العدد الكتلي − العدد الذري</text>' +
        '</svg>',
        "نموذج تركيب الذرة: النواة المركزية ومستويات الطاقة"
      );
    }

    if (kind === "periodic_map") {
      return wrap(
        '<svg viewBox="0 0 450 135" width="100%" style="max-width:470px;display:block;margin:0 auto">' +
          '<rect x="20" y="20" width="52" height="90" rx="6" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="1.8"/>' +
          '<text x="46" y="68" font-size="10.5" font-weight="700" fill="' + fg + '" text-anchor="middle">قلوية</text>' +
          '<text x="46" y="84" font-size="10" fill="' + muted + '" text-anchor="middle">1–2</text>' +
          '<rect x="78" y="44" width="175" height="66" rx="6" fill="' + warnSoft + '" stroke="' + warm + '" stroke-width="1.8"/>' +
          '<text x="165" y="75" font-size="12" font-weight="700" fill="' + fg + '" text-anchor="middle">العناصر الانتقالية (فلزات)</text>' +
          '<text x="165" y="93" font-size="10.5" fill="' + muted + '" text-anchor="middle">المجموعات 3 – 12</text>' +
          '<polygon points="260,20 302,110 260,110" fill="' + soft + '" stroke="' + muted + '" stroke-width="1.5"/>' +
          '<text x="285" y="125" font-size="10" font-weight="700" fill="' + muted + '" text-anchor="middle">أشباه فلزات</text>' +
          '<rect x="306" y="20" width="76" height="90" rx="6" fill="' + badSoft + '" stroke="' + bad + '" stroke-width="1.8"/>' +
          '<text x="344" y="66" font-size="11.5" font-weight="700" fill="' + fg + '" text-anchor="middle">لافلزات</text>' +
          '<text x="344" y="82" font-size="10" fill="' + muted + '" text-anchor="middle">13–17</text>' +
          '<rect x="388" y="20" width="46" height="90" rx="6" fill="' + okSoft + '" stroke="' + ok + '" stroke-width="1.8"/>' +
          '<text x="411" y="62" font-size="10.5" font-weight="700" fill="' + fg + '" text-anchor="middle">نبيلة</text>' +
          '<text x="411" y="78" font-size="10" fill="' + muted + '" text-anchor="middle">18</text>' +
        '</svg>',
        "خريطة توزيع الفلزات وأشباه الفلزات واللافلزات والغازات النبيلة في الجدول الدوري"
      );
    }

    if (kind === "for_since") {
      return wrap(
        '<svg viewBox="0 0 440 115" width="100%" style="max-width:460px;display:block;margin:0 auto">' +
          '<line x1="35" y1="62" x2="405" y2="62" stroke="' + fg + '" stroke-width="2.5"/>' +
          '<polygon points="405,62 394,56 394,68" fill="' + fg + '"/>' +
          '<circle cx="110" cy="62" r="7" fill="' + warm + '"/>' +
          '<circle cx="355" cy="62" r="7" fill="' + acc + '"/>' +
          '<text x="110" y="92" font-size="12" font-weight="700" fill="' + warm + '" text-anchor="middle">2021 (Start Point)</text>' +
          '<text x="355" y="92" font-size="12" font-weight="700" fill="' + acc + '" text-anchor="middle">NOW</text>' +
          '<text x="110" y="34" font-size="12.5" font-weight="700" fill="' + warm + '" text-anchor="middle">SINCE 2021</text>' +
          '<line x1="110" y1="40" x2="110" y2="54" stroke="' + warm + '" stroke-width="2"/>' +
          '<path d="M 118 48 Q 232 14 347 48" fill="none" stroke="' + acc + '" stroke-width="2.5"/>' +
          '<text x="232" y="25" font-size="12.5" font-weight="700" fill="' + acc + '" text-anchor="middle">FOR 5 years (Duration)</text>' +
        '</svg>',
        "الفرق الزمني بين since (نقطة البداية) و for (طول المدة)",
        "ltr"
      );
    }


    // === Grade 3 Diagrams ===
    if (kind === "g3_sun_moon_lam") {
      return wrap(
        '<svg viewBox="0 0 460 150" width="100%" style="max-width:480px;display:block;margin:0 auto">' +
          '<rect x="12" y="10" width="210" height="130" rx="12" fill="' + okSoft + '" stroke="' + ok + '" stroke-width="1.6"/>' +
          '<circle cx="52" cy="44" r="16" fill="' + ok + '" opacity="0.2"/><text x="52" y="50" font-size="18" text-anchor="middle">🌙</text>' +
          '<text x="135" y="42" font-size="14" font-weight="800" fill="' + ok + '" text-anchor="middle">اللام القمرية (الْـ)</text>' +
          '<text x="117" y="72" font-size="12" fill="' + fg + '" text-anchor="middle">تُكتب وتُنطَق • عليها سكون</text>' +
          '<text x="117" y="96" font-size="13" font-weight="700" fill="' + fg + '" text-anchor="middle">الْقَمَر • الْبَيْت • الْعِلْم</text>' +
          '<text x="117" y="122" font-size="11" fill="' + muted + '" text-anchor="middle">حروفها: ابغِ حجَّك وخف عقيمه</text>' +
          '<rect x="238" y="10" width="210" height="130" rx="12" fill="' + warnSoft + '" stroke="' + warm + '" stroke-width="1.6"/>' +
          '<circle cx="278" cy="44" r="16" fill="' + warm + '" opacity="0.2"/><text x="278" y="50" font-size="18" text-anchor="middle">☀️</text>' +
          '<text x="361" y="42" font-size="14" font-weight="800" fill="' + warm + '" text-anchor="middle">اللام الشمسية (الـ)</text>' +
          '<text x="343" y="72" font-size="12" fill="' + fg + '" text-anchor="middle">تُكتب ولا تُنطَق • بعدها شدّة (ّ)</text>' +
          '<text x="343" y="96" font-size="13" font-weight="700" fill="' + fg + '" text-anchor="middle">الشَّمْس • النُّور • الصِّدْق</text>' +
          '<text x="343" y="122" font-size="11" fill="' + muted + '" text-anchor="middle">14 حرفًا مشدّدًا بعد اللام</text>' +
        '</svg>',
        "مقارنة بصرية بين اللام القمرية واللام الشمسية"
      );
    }

    if (kind === "g3_place_value") {
      const cols = [
        { name: "عشرات الألوف", digit: "4", val: "40,000", x: 14 },
        { name: "الألوف", digit: "7", val: "7,000", x: 102 },
        { name: "المئات", digit: "5", val: "500", x: 190 },
        { name: "العشرات", digit: "2", val: "20", x: 278 },
        { name: "الآحاد", digit: "8", val: "8", x: 366 }
      ];
      const boxes = cols.map((c, idx) =>
        '<rect x="' + c.x + '" y="22" width="80" height="104" rx="10" fill="' + (idx < 2 ? accSoft : card) + '" stroke="' + (idx < 2 ? acc : grid) + '" stroke-width="1.5"/>' +
        '<text x="' + (c.x + 40) + '" y="44" font-size="10.5" font-weight="700" fill="' + muted + '" text-anchor="middle">' + c.name + '</text>' +
        '<text x="' + (c.x + 40) + '" y="84" font-size="26" font-weight="800" fill="' + acc + '" text-anchor="middle">' + c.digit + '</text>' +
        '<text x="' + (c.x + 40) + '" y="112" font-size="11" font-weight="700" fill="' + fg + '" text-anchor="middle">' + c.val + '</text>'
      ).join("");
      return wrap(
        '<svg viewBox="0 0 460 140" width="100%" style="max-width:480px;display:block;margin:0 auto" dir="ltr">' +
          boxes +
        '</svg>',
        "جدول القيمة المنزلية للعدد 47,528 (الصيغة التحليلية: 8 + 20 + 500 + 7000 + 40000)"
      );
    }

    if (kind === "g3_number_line_mult") {
      let dots = "";
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          dots += '<circle cx="' + (52 + c * 32) + '" cy="' + (48 + r * 30) + '" r="10" fill="' + acc + '" opacity="0.85"/>';
        }
      }
      return wrap(
        '<svg viewBox="0 0 460 145" width="100%" style="max-width:480px;display:block;margin:0 auto">' +
          '<rect x="14" y="14" width="176" height="118" rx="12" fill="' + card + '" stroke="' + grid + '"/>' +
          '<text x="102" y="32" font-size="12" font-weight="700" fill="' + acc + '" text-anchor="middle">شبكة: 3 صفوف × 4 أعمدة = 12</text>' +
          dots +
          '<rect x="206" y="14" width="240" height="118" rx="12" fill="' + card + '" stroke="' + grid + '"/>' +
          '<text x="326" y="34" font-size="12" font-weight="700" fill="' + warm + '" text-anchor="middle">الجمع المتكرر على خط الأعداد</text>' +
          '<line x1="224" y1="98" x2="430" y2="98" stroke="' + fg + '" stroke-width="2"/>' +
          '<path d="M 232 94 Q 262 56 292 94" fill="none" stroke="' + acc + '" stroke-width="2.2"/>' +
          '<path d="M 292 94 Q 322 56 352 94" fill="none" stroke="' + acc + '" stroke-width="2.2"/>' +
          '<path d="M 352 94 Q 382 56 412 94" fill="none" stroke="' + acc + '" stroke-width="2.2"/>' +
          '<text x="262" y="68" font-size="11" font-weight="700" fill="' + acc + '" text-anchor="middle">+4</text>' +
          '<text x="322" y="68" font-size="11" font-weight="700" fill="' + acc + '" text-anchor="middle">+4</text>' +
          '<text x="382" y="68" font-size="11" font-weight="700" fill="' + acc + '" text-anchor="middle">+4</text>' +
          '<text x="232" y="116" font-size="11" fill="' + fg + '" text-anchor="middle">0</text>' +
          '<text x="292" y="116" font-size="11" fill="' + fg + '" text-anchor="middle">4</text>' +
          '<text x="352" y="116" font-size="11" fill="' + fg + '" text-anchor="middle">8</text>' +
          '<text x="412" y="116" font-size="12" font-weight="800" fill="' + warm + '" text-anchor="middle">12</text>' +
        '</svg>',
        "تمثيل الضرب (3 × 4 = 12) بالشبكات وبالجمع المتكرر (4 + 4 + 4)"
      );
    }

    if (kind === "g3_fractions_shapes") {
      return wrap(
        '<svg viewBox="0 0 460 140" width="100%" style="max-width:480px;display:block;margin:0 auto">' +
          '<rect x="14" y="14" width="136" height="112" rx="10" fill="' + card + '" stroke="' + grid + '"/>' +
          '<circle cx="82" cy="60" r="32" fill="' + soft + '" stroke="' + acc + '" stroke-width="2"/>' +
          '<path d="M 82 60 L 82 28 A 32 32 0 0 1 114 60 Z" fill="' + acc + '" opacity="0.8"/>' +
          '<line x1="82" y1="28" x2="82" y2="92" stroke="' + fg + '" stroke-width="1.2"/>' +
          '<line x1="50" y1="60" x2="114" y2="60" stroke="' + fg + '" stroke-width="1.2"/>' +
          '<text x="82" y="114" font-size="12" font-weight="700" fill="' + fg + '" text-anchor="middle">الكسر 1/4 (رُبع)</text>' +
          '<rect x="162" y="14" width="136" height="112" rx="10" fill="' + card + '" stroke="' + grid + '"/>' +
          '<rect x="184" y="34" width="92" height="52" rx="4" fill="' + soft + '" stroke="' + warm + '" stroke-width="2"/>' +
          '<rect x="184" y="34" width="61" height="52" fill="' + warm + '" opacity="0.7"/>' +
          '<line x1="215" y1="34" x2="215" y2="86" stroke="' + fg + '" stroke-width="1.2"/>' +
          '<line x1="245" y1="34" x2="245" y2="86" stroke="' + fg + '" stroke-width="1.2"/>' +
          '<text x="230" y="114" font-size="12" font-weight="700" fill="' + fg + '" text-anchor="middle">الكسر 2/3 (ثُلثان)</text>' +
          '<rect x="310" y="14" width="136" height="112" rx="10" fill="' + card + '" stroke="' + grid + '"/>' +
          '<polygon points="378,28 344,86 412,86" fill="' + okSoft + '" stroke="' + ok + '" stroke-width="2"/>' +
          '<text x="378" y="114" font-size="12" font-weight="700" fill="' + fg + '" text-anchor="middle">مثلث (3 أضلاع • 3 رؤوس)</text>' +
        '</svg>',
        "تمثيل الكسور (البسط فوق والمقام تحت) والأشكال الهندسية الأساسية"
      );
    }

    // === Grade 6 Diagrams ===
    if (kind === "g6_hamza_scale") {
      const steps = [
        { label: "1) الكسرة (الأقوى)", sub: "تناسبها الياء (ئـ)", x: 20, y: 20, w: 96, h: 112, fill: okSoft, stroke: ok },
        { label: "2) الضمة", sub: "تناسبها الواو (ؤ)", x: 130, y: 42, w: 96, h: 90, fill: accSoft, stroke: acc },
        { label: "3) الفتحة", sub: "تناسبها الألف (أ)", x: 240, y: 66, w: 96, h: 66, fill: warnSoft, stroke: warm },
        { label: "4) السكون", sub: "الأضعف", x: 350, y: 92, w: 92, h: 40, fill: soft, stroke: muted }
      ];
      const bars = steps.map((s) =>
        '<rect x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h + '" rx="8" fill="' + s.fill + '" stroke="' + s.stroke + '" stroke-width="1.8"/>' +
        '<text x="' + (s.x + s.w / 2) + '" y="' + (s.y + 18) + '" font-size="11" font-weight="800" fill="' + fg + '" text-anchor="middle">' + s.label + '</text>' +
        '<text x="' + (s.x + s.w / 2) + '" y="' + (s.y + 34) + '" font-size="10.5" fill="' + muted + '" text-anchor="middle">' + s.sub + '</text>'
      ).join("");
      return wrap(
        '<svg viewBox="0 0 460 146" width="100%" style="max-width:480px;display:block;margin:0 auto">' +
          bars +
        '</svg>',
        "سلّم قوة الحركات في الهمزة المتوسطة: الكسرة > الضمة > الفتحة > السكون"
      );
    }

    if (kind === "g6_factor_tree") {
      return wrap(
        '<svg viewBox="0 0 440 165" width="100%" style="max-width:460px;display:block;margin:0 auto">' +
          '<line x1="220" y1="30" x2="140" y2="76" stroke="' + muted + '" stroke-width="2"/>' +
          '<line x1="220" y1="30" x2="300" y2="76" stroke="' + muted + '" stroke-width="2"/>' +
          '<line x1="140" y1="86" x2="95" y2="132" stroke="' + muted + '" stroke-width="2"/>' +
          '<line x1="140" y1="86" x2="185" y2="132" stroke="' + muted + '" stroke-width="2"/>' +
          '<line x1="300" y1="86" x2="255" y2="132" stroke="' + muted + '" stroke-width="2"/>' +
          '<line x1="300" y1="86" x2="345" y2="132" stroke="' + muted + '" stroke-width="2"/>' +
          '<circle cx="220" cy="26" r="20" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="2"/><text x="220" y="31" font-size="14" font-weight="800" fill="' + fg + '" text-anchor="middle">36</text>' +
          '<circle cx="140" cy="80" r="18" fill="' + card + '" stroke="' + grid + '" stroke-width="2"/><text x="140" y="85" font-size="14" font-weight="700" fill="' + fg + '" text-anchor="middle">4</text>' +
          '<circle cx="300" cy="80" r="18" fill="' + card + '" stroke="' + grid + '" stroke-width="2"/><text x="300" y="85" font-size="14" font-weight="700" fill="' + fg + '" text-anchor="middle">9</text>' +
          '<circle cx="95" cy="136" r="17" fill="' + okSoft + '" stroke="' + ok + '" stroke-width="2"/><text x="95" y="141" font-size="14" font-weight="800" fill="' + ok + '" text-anchor="middle">2</text>' +
          '<circle cx="185" cy="136" r="17" fill="' + okSoft + '" stroke="' + ok + '" stroke-width="2"/><text x="185" y="141" font-size="14" font-weight="800" fill="' + ok + '" text-anchor="middle">2</text>' +
          '<circle cx="255" cy="136" r="17" fill="' + okSoft + '" stroke="' + ok + '" stroke-width="2"/><text x="255" y="141" font-size="14" font-weight="800" fill="' + ok + '" text-anchor="middle">3</text>' +
          '<circle cx="345" cy="136" r="17" fill="' + okSoft + '" stroke="' + ok + '" stroke-width="2"/><text x="345" y="141" font-size="14" font-weight="800" fill="' + ok + '" text-anchor="middle">3</text>' +
        '</svg>',
        "شجرة العوامل الأولية للعدد 36 = 2 × 2 × 3 × 3 = 2² × 3²"
      );
    }

    if (kind === "g6_stats_measures") {
      return wrap(
        '<svg viewBox="0 0 460 138" width="100%" style="max-width:480px;display:block;margin:0 auto">' +
          '<rect x="14" y="14" width="100" height="110" rx="10" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="1.5"/>' +
          '<text x="64" y="40" font-size="12" font-weight="800" fill="' + acc + '" text-anchor="middle">المتوسط</text>' +
          '<text x="64" y="68" font-size="11" fill="' + fg + '" text-anchor="middle">المجموع ÷ العدد</text>' +
          '<text x="64" y="100" font-size="13" font-weight="800" fill="' + fg + '" text-anchor="middle">30 ÷ 5 = 6</text>' +
          '<rect x="124" y="14" width="100" height="110" rx="10" fill="' + okSoft + '" stroke="' + ok + '" stroke-width="1.5"/>' +
          '<text x="174" y="40" font-size="12" font-weight="800" fill="' + ok + '" text-anchor="middle">الوسيط</text>' +
          '<text x="174" y="68" font-size="11" fill="' + fg + '" text-anchor="middle">الأوسط بعد الترتيب</text>' +
          '<text x="174" y="100" font-size="13" font-weight="800" fill="' + fg + '" text-anchor="middle">2, 5, [5], 8, 10</text>' +
          '<rect x="234" y="14" width="100" height="110" rx="10" fill="' + warnSoft + '" stroke="' + warm + '" stroke-width="1.5"/>' +
          '<text x="284" y="40" font-size="12" font-weight="800" fill="' + warm + '" text-anchor="middle">المنوال</text>' +
          '<text x="284" y="68" font-size="11" fill="' + fg + '" text-anchor="middle">الأكثر تكرارًا</text>' +
          '<text x="284" y="100" font-size="13" font-weight="800" fill="' + fg + '" text-anchor="middle">5 (تكررت مرتين)</text>' +
          '<rect x="344" y="14" width="102" height="110" rx="10" fill="' + card + '" stroke="' + grid + '" stroke-width="1.5"/>' +
          '<text x="395" y="40" font-size="12" font-weight="800" fill="' + fg + '" text-anchor="middle">المدى</text>' +
          '<text x="395" y="68" font-size="11" fill="' + muted + '" text-anchor="middle">الأكبر − الأصغر</text>' +
          '<text x="395" y="100" font-size="13" font-weight="800" fill="' + fg + '" text-anchor="middle">10 − 2 = 8</text>' +
        '</svg>',
        "ملخص مقاييس الإحصاء للبيانات المرتّبة: {2، 5، 5، 8، 10}"
      );
    }

    if (kind === "g6_decimal_place") {
      return wrap(
        '<svg viewBox="0 0 460 132" width="100%" style="max-width:480px;display:block;margin:0 auto" dir="ltr">' +
          '<rect x="18" y="20" width="90" height="92" rx="10" fill="' + card + '" stroke="' + grid + '"/>' +
          '<text x="63" y="42" font-size="11" font-weight="700" fill="' + muted + '" text-anchor="middle">الآحاد</text>' +
          '<text x="63" y="78" font-size="26" font-weight="800" fill="' + fg + '" text-anchor="middle">5</text>' +
          '<text x="63" y="100" font-size="11" fill="' + muted + '" text-anchor="middle">5</text>' +
          '<circle cx="126" cy="76" r="6" fill="' + warm + '"/>' +
          '<text x="126" y="42" font-size="10.5" font-weight="700" fill="' + warm + '" text-anchor="middle">الفاصلة</text>' +
          '<rect x="144" y="20" width="94" height="92" rx="10" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="1.5"/>' +
          '<text x="191" y="42" font-size="11" font-weight="700" fill="' + acc + '" text-anchor="middle">الأعشار</text>' +
          '<text x="191" y="78" font-size="26" font-weight="800" fill="' + acc + '" text-anchor="middle">4</text>' +
          '<text x="191" y="100" font-size="11" fill="' + fg + '" text-anchor="middle">0.4</text>' +
          '<rect x="248" y="20" width="94" height="92" rx="10" fill="' + okSoft + '" stroke="' + ok + '" stroke-width="1.5"/>' +
          '<text x="295" y="42" font-size="11" font-weight="700" fill="' + ok + '" text-anchor="middle">أجزاء المئة</text>' +
          '<text x="295" y="78" font-size="26" font-weight="800" fill="' + ok + '" text-anchor="middle">8</text>' +
          '<text x="295" y="100" font-size="11" fill="' + fg + '" text-anchor="middle">0.08</text>' +
          '<rect x="352" y="20" width="94" height="92" rx="10" fill="' + warnSoft + '" stroke="' + warm + '" stroke-width="1.5"/>' +
          '<text x="399" y="42" font-size="11" font-weight="700" fill="' + warm + '" text-anchor="middle">أجزاء الألف</text>' +
          '<text x="399" y="78" font-size="26" font-weight="800" fill="' + warm + '" text-anchor="middle">2</text>' +
          '<text x="399" y="100" font-size="11" fill="' + fg + '" text-anchor="middle">0.002</text>' +
        '</svg>',
        "جدول القيمة المنزلية للكسر العشري 5.482"
      );
    }

    if (kind === "g6_plant_animal_cell") {
      return wrap(
        '<svg viewBox="0 0 460 156" width="100%" style="max-width:480px;display:block;margin:0 auto">' +
          '<rect x="14" y="10" width="210" height="136" rx="12" fill="' + okSoft + '" stroke="' + ok + '" stroke-width="2.2"/>' +
          '<rect x="24" y="20" width="190" height="116" rx="8" fill="' + card + '" stroke="' + ok + '" stroke-dasharray="4,3"/>' +
          '<text x="119" y="38" font-size="12.5" font-weight="800" fill="' + ok + '" text-anchor="middle">الخلية النباتية</text>' +
          '<circle cx="72" cy="76" r="18" fill="' + accSoft + '" stroke="' + acc + '"/><text x="72" y="80" font-size="10" font-weight="700" fill="' + fg + '" text-anchor="middle">نواة</text>' +
          '<rect x="116" y="54" width="74" height="44" rx="12" fill="' + soft + '" stroke="' + muted + '"/><text x="153" y="80" font-size="10" fill="' + fg + '" text-anchor="middle">فجوة كبيرة</text>' +
          '<ellipse cx="70" cy="114" rx="18" ry="8" fill="' + ok + '" opacity="0.75"/><text x="146" y="118" font-size="10" font-weight="700" fill="' + ok + '" text-anchor="middle">جدار خلوي + بلاستيدات</text>' +
          '<rect x="236" y="10" width="210" height="136" rx="12" fill="' + card + '" stroke="' + grid + '"/>' +
          '<ellipse cx="341" cy="84" rx="86" ry="52" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="2"/>' +
          '<text x="341" y="28" font-size="12.5" font-weight="800" fill="' + acc + '" text-anchor="middle">الخلية الحيوانية</text>' +
          '<circle cx="341" cy="82" r="20" fill="' + card + '" stroke="' + acc + '" stroke-width="1.6"/><text x="341" y="86" font-size="11" font-weight="700" fill="' + fg + '" text-anchor="middle">نواة</text>' +
          '<circle cx="292" cy="74" r="8" fill="' + warnSoft + '" stroke="' + warm + '"/>' +
          '<circle cx="388" cy="96" r="8" fill="' + warnSoft + '" stroke="' + warm + '"/>' +
          '<text x="341" y="122" font-size="10" fill="' + muted + '" text-anchor="middle">غشاء بلازمي فقط • بلا جدار أو بلاستيدات</text>' +
        '</svg>',
        "مقارنة بين الخلية النباتية (جدار خلوي + بلاستيدات + فجوة كبيرة) والخلية الحيوانية"
      );
    }

    if (kind === "g6_photosynthesis") {
      return wrap(
        '<svg viewBox="0 0 460 140" width="100%" style="max-width:480px;display:block;margin:0 auto">' +
          '<rect x="14" y="22" width="142" height="96" rx="12" fill="' + warnSoft + '" stroke="' + warm + '" stroke-width="1.6"/>' +
          '<text x="85" y="46" font-size="12" font-weight="800" fill="' + warm + '" text-anchor="middle">المدخلات</text>' +
          '<text x="85" y="70" font-size="11.5" fill="' + fg + '" text-anchor="middle">☀️ ضوء الشمس</text>' +
          '<text x="85" y="90" font-size="11.5" fill="' + fg + '" text-anchor="middle">💧 ماء (الخشب)</text>' +
          '<text x="85" y="108" font-size="11.5" fill="' + fg + '" text-anchor="middle">🌫️ ثاني أكسيد الكربون</text>' +
          '<line x1="162" y1="70" x2="188" y2="70" stroke="' + fg + '" stroke-width="2.2"/><polygon points="194,70 184,64 184,76" fill="' + fg + '"/>' +
          '<rect x="198" y="32" width="76" height="76" rx="38" fill="' + okSoft + '" stroke="' + ok + '" stroke-width="2"/>' +
          '<text x="236" y="66" font-size="11" font-weight="800" fill="' + ok + '" text-anchor="middle">البلاستيدة</text>' +
          '<text x="236" y="84" font-size="10.5" fill="' + fg + '" text-anchor="middle">الخضراء 🌿</text>' +
          '<line x1="278" y1="70" x2="304" y2="70" stroke="' + fg + '" stroke-width="2.2"/><polygon points="310,70 300,64 300,76" fill="' + fg + '"/>' +
          '<rect x="314" y="22" width="132" height="96" rx="12" fill="' + accSoft + '" stroke="' + acc + '" stroke-width="1.6"/>' +
          '<text x="380" y="48" font-size="12" font-weight="800" fill="' + acc + '" text-anchor="middle">النواتج</text>' +
          '<text x="380" y="76" font-size="12" font-weight="700" fill="' + fg + '" text-anchor="middle">🍬 سكر الجلوكوز</text>' +
          '<text x="380" y="100" font-size="12" font-weight="700" fill="' + fg + '" text-anchor="middle">🫧 غاز الأكسجين O₂</text>' +
        '</svg>',
        "معادلة عملية البناء الضوئي في أوراق النبات"
      );
    }

    if (kind === "g6_body_systems") {
      const items = [
        { t: "الهضمي", sub: "الأمعاء الدقيقة", desc: "امتصاص الغذاء", x: 14, bg: warnSoft, st: warm },
        { t: "التنفسي", sub: "الحويصلات", desc: "تبادل O₂ و CO₂", x: 124, bg: accSoft, st: acc },
        { t: "الدوراني", sub: "القلب والأوعية", desc: "شرايين ← / أوردة →", x: 234, bg: badSoft, st: bad },
        { t: "الإخراجي", sub: "الكليتان", desc: "تنقية الدم", x: 344, bg: okSoft, st: ok }
      ];
      const cards = items.map((it) =>
        '<rect x="' + it.x + '" y="16" width="102" height="108" rx="10" fill="' + it.bg + '" stroke="' + it.st + '" stroke-width="1.5"/>' +
        '<text x="' + (it.x + 51) + '" y="42" font-size="12.5" font-weight="800" fill="' + it.st + '" text-anchor="middle">' + it.t + '</text>' +
        '<text x="' + (it.x + 51) + '" y="70" font-size="11" font-weight="700" fill="' + fg + '" text-anchor="middle">' + it.sub + '</text>' +
        '<text x="' + (it.x + 51) + '" y="98" font-size="10.5" fill="' + muted + '" text-anchor="middle">' + it.desc + '</text>'
      ).join("");
      return wrap(
        '<svg viewBox="0 0 460 138" width="100%" style="max-width:480px;display:block;margin:0 auto">' +
          cards +
        '</svg>',
        "تكامل أجهزة الجسم الرئيسة ووظيفة العضو المحوري في كل جهاز"
      );
    }

    return "";
  }

  window.renderDiagram = renderDiagram;
})();
