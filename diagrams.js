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

    return "";
  }

  window.renderDiagram = renderDiagram;
})();
