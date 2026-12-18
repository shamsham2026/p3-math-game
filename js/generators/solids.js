/**
 * 立體圖形辨認 (3S3 立體圖形)
 * 符合香港教育局小三數學課程規範：
 * - 辨認立體圖形：三角柱、四角柱、五角柱、六角柱、圓柱、長方體、正方體、
 *   三角錐、四角錐、五角錐、圓錐、球
 * - 認識柱體（角柱、圓柱）與錐體（角錐、圓錐）；球既不是柱體，也不是錐體
 * - 只用「面嘅形狀」描述來辨認；不問頂／稜／面嘅數目（小六範圍）
 * - 長方體／正方體是四角柱的一種，選項要避開會同時成立的配對
 */
(function (global) {
  'use strict';
  var U = global.U;
  var GH = global.GH;
  var D = global.Diagrams;

  var SOLIDS = [
    { id: 'triPrism', name: '三角柱', group: 'prism', base: '三角形', desc: '上下兩個底面都是三角形，側面是 3 個長方形', pic: true },
    { id: 'squarePrism', name: '四角柱', group: 'prism', base: '四邊形', desc: '上下兩個底面都是四邊形，側面是 4 個長方形', pic: true },
    { id: 'pentPrism', name: '五角柱', group: 'prism', base: '五邊形', desc: '上下兩個底面都是五邊形，側面是 5 個長方形', pic: true },
    { id: 'hexPrism', name: '六角柱', group: 'prism', base: '六邊形', desc: '上下兩個底面都是六邊形，側面是 6 個長方形', pic: true },
    { id: 'cylinder', name: '圓柱', group: 'cylinder', base: '圓形', desc: '上下兩個底面都是圓形，側面是 1 個曲面', pic: true },
    { id: 'cuboid', name: '長方體', group: 'prism', base: '長方形', desc: '6 個面都是長方形', pic: true },
    { id: 'cube', name: '正方體', group: 'prism', base: '正方形', desc: '6 個面都是正方形', pic: true },
    { id: 'triPyramid', name: '三角錐', group: 'pyramid', base: '三角形', desc: '底面是三角形，側面是 3 個三角形', pic: true },
    { id: 'squarePyramid', name: '四角錐', group: 'pyramid', base: '四邊形', desc: '底面是四邊形，側面是 4 個三角形', pic: true },
    { id: 'pentPyramid', name: '五角錐', group: 'pyramid', base: '五邊形', desc: '底面是五邊形，側面是 5 個三角形', pic: true },
    { id: 'cone', name: '圓錐', group: 'cone', base: '圓形', desc: '底面是 1 個圓形，側面是 1 個曲面', pic: true },
    { id: 'sphere', name: '球', group: 'sphere', base: '沒有底面', desc: '整個立體圖形都是曲面，沒有任何平面', pic: true }
  ];

  // 會同時成立的配對：作答時不能並列（長方體／正方體都是四角柱的一種）
  var CLASH = {
    squarePrism: ['長方體', '正方體'],
    cuboid: ['四角柱', '正方體'],
    cube: ['四角柱', '長方體']
  };

  function byId(id) {
    for (var i = 0; i < SOLIDS.length; i++) if (SOLIDS[i].id === id) return SOLIDS[i];
    return null;
  }

  function isColumn(s) { return s.group === 'prism' || s.group === 'cylinder'; }
  function isConeFam(s) { return s.group === 'pyramid' || s.group === 'cone'; }
  function familyLabel(s) {
    return isColumn(s) ? '柱體' : (isConeFam(s) ? '錐體' : '兩者都不是');
  }

  function nameChoices(correct, distractSpecs, withPics) {
    var list = distractSpecs.map(function (s) {
      return { value: s.name, label: s.name, labelHtml: withPics ? D.solidCard(s.id, s.name) : undefined };
    });
    list.push({ value: correct.name, label: correct.name, labelHtml: withPics ? D.solidCard(correct.id, correct.name) : undefined });
    return list;
  }

  // 揀 n 個唔同 correct 嘅干擾選項；preferSame 時盡量揀同組（要數底面先分到）
  function chooseDistractors(spec, n, preferSame) {
    var clash = CLASH[spec.id] || [];
    function ok(s) { return s.id !== spec.id && clash.indexOf(s.name) < 0; }
    var same = U.shuffle(SOLIDS.filter(function (s) { return ok(s) && s.group === spec.group; }));
    var diff = U.shuffle(SOLIDS.filter(function (s) { return ok(s) && s.group !== spec.group; }));
    if (!preferSame) return U.shuffle(same.concat(diff)).slice(0, n);
    var out = same.slice(0, Math.min(2, n));
    var i = 0;
    while (out.length < n && i < diff.length) { out.push(diff[i]); i++; }
    return out;
  }

  function baseGuide(spec) {
    if (spec.id === 'sphere') {
      return {
        stepPromptHtml: '先想一想：這個立體圖形有沒有平面？',
        stepType: 'mc',
        stepChoices: [
          { value: 'none', label: '沒有任何平面' },
          { value: 'one', label: '有 1 個平面' },
          { value: 'two', label: '有 2 個平面' }
        ],
        stepAnswer: 'none',
        afterHintHtml: '答對了！它整個都是曲面，所以它是「球」。',
        explainHtml: '因為整個立體圖形都是曲面，沒有任何平面，所以是「球」。'
      };
    }
    var bases = ['三角形', '四邊形', '五邊形', '六邊形', '圓形', '沒有底面'];
    var ch = U.shuffle(bases.filter(function (b) { return b !== spec.base; })).slice(0, 3);
    ch.push(spec.base);
    ch = U.shuffle(ch).map(function (b) { return { value: b, label: b }; });
    return {
      stepPromptHtml: '先看底面：這個立體圖形的底面是甚麼形狀？',
      stepType: 'mc',
      stepChoices: ch,
      stepAnswer: spec.base,
      afterHintHtml: '底面是「' + spec.base + '」，再看側面，就可以肯定它是「' + spec.name + '」。',
      explainHtml: '因為' + spec.desc + '，所以是「' + spec.name + '」。'
    };
  }

  function familyGuide(spec) {
    return {
      stepPromptHtml: '先想一想：這個立體圖形屬於柱體、錐體，還是兩者都不是？',
      stepType: 'mc',
      stepChoices: [
        { value: '柱體', label: '柱體' },
        { value: '錐體', label: '錐體' },
        { value: '兩者都不是', label: '兩者都不是' }
      ],
      stepAnswer: familyLabel(spec),
      afterHintHtml: '答對了！它屬於「' + familyLabel(spec) + '」。再看面的形狀，就可以肯定它是「' + spec.name + '」。',
      explainHtml: '因為' + spec.desc + '，所以是「' + spec.name + '」。'
    };
  }

  function genPicture(sameHeavy) {
    var picPool = SOLIDS.filter(function (s) { return s.pic; });
    var spec = U.pick(picPool);
    var distract = chooseDistractors(spec, 3, sameHeavy);
    return GH.choiceQ(
      'solids',
      GH.lead('觀察下圖，這是一個甚麼立體圖形？') + D.solidSvg(spec.id),
      spec.name,
      nameChoices(spec, distract),
      { guide: baseGuide(spec), meta: { unit: '3S3', kind: 'picture' } }
    );
  }

  function genDescribe(sameHeavy) {
    var spec = U.pick(SOLIDS);
    var distract = chooseDistractors(spec, 3, sameHeavy);
    return GH.choiceQ(
      'solids',
      GH.lead('以下描述的是哪一個立體圖形？') + GH.word(spec.desc) +
        D.solidSvg(spec.id),
      spec.name,
      nameChoices(spec, distract),
      { guide: familyGuide(spec), meta: { unit: '3S3', kind: 'describe' } }
    );
  }

  function genClassify() {
    var kind = U.randInt(1, 4);
    var correct, pool, prompt;
    if (kind === 1) {
      correct = U.pick(SOLIDS.filter(function (s) { return s.group === 'prism'; }));
      pool = SOLIDS.filter(function (s) { return s.group !== 'prism'; });
      prompt = '以下哪一個是「角柱」？';
    } else if (kind === 2) {
      correct = U.pick(SOLIDS.filter(function (s) { return s.group === 'pyramid' || s.group === 'cone'; }));
      pool = SOLIDS.filter(function (s) { return s.group !== 'pyramid' && s.group !== 'cone'; });
      prompt = '以下哪一個是「錐體」？';
    } else if (kind === 3) {
      correct = U.pick(SOLIDS.filter(function (s) { return s.group === 'prism' || s.group === 'cylinder'; }));
      pool = SOLIDS.filter(function (s) { return s.group !== 'prism' && s.group !== 'cylinder'; });
      prompt = '以下哪一個是「柱體」？';
    } else {
      correct = byId('sphere');
      pool = SOLIDS.filter(function (s) { return s.group !== 'sphere'; });
      prompt = '以下哪一個既不是柱體，也不是錐體？';
    }
    var distract = U.shuffle(pool).slice(0, 3);
    return GH.choiceQ(
      'solids',
      GH.lead(prompt),
      correct.name,
      nameChoices(correct, distract, true),
      { guide: familyGuide(correct), choiceLayout: 'shapes', meta: { unit: '3S3', kind: 'classify' } }
    );
  }

  function genWhichDesc() {
    // 描述互相排斥的 9 種（四角柱／長方體／正方體的描述會重疊，唔用呢題型）
    var pool = SOLIDS.filter(function (s) {
      return ['triPrism', 'pentPrism', 'hexPrism', 'cylinder', 'triPyramid', 'squarePyramid', 'pentPyramid', 'cone', 'sphere'].indexOf(s.id) >= 0;
    });
    var spec = U.pick(pool);
    var distract = U.shuffle(pool.filter(function (s) { return s.id !== spec.id; })).slice(0, 3);
    var choices = distract.map(function (s) { return { value: s.desc, label: s.desc }; });
    choices.push({ value: spec.desc, label: spec.desc });
    return GH.choiceQ(
      'solids',
      GH.lead('「' + spec.name + '」的特徵是甚麼？選出一個正確的描述。') +
        D.solidSvg(spec.id),
      spec.desc,
      choices,
      { guide: familyGuide(spec), meta: { unit: '3S3', kind: 'whichdesc' } }
    );
  }

  var TF_POOL = [
    { q: '圓柱是柱體。', ans: true, pic: 'cylinder', explain: '柱體包括角柱和圓柱，所以圓柱是柱體。' },
    { q: '圓錐是角柱。', ans: false, pic: 'cone', explain: '圓錐是錐體，不是角柱；角柱的側面是長方形，圓錐的側面是曲面。' },
    { q: '長方體是角柱。', ans: true, pic: 'cuboid', explain: '長方體的上下底面是長方形（四邊形），側面是長方形，所以它是四角柱的一種，也就是角柱。' },
    { q: '正方體是角柱。', ans: true, pic: 'cube', explain: '正方體的 6 個面都是正方形，上下底面相同，所以它也是角柱的一種。' },
    { q: '球是錐體。', ans: false, pic: 'sphere', explain: '球既不是柱體，也不是錐體；它整個都是曲面。' },
    { q: '三角錐是錐體。', ans: true, pic: 'triPyramid', explain: '錐體包括角錐和圓錐，三角錐是角錐的一種。' },
    { q: '角柱的上下兩個底面形狀相同。', ans: true, pic: 'triPrism', explain: '角柱的兩個底面形狀和大小都相同。' },
    { q: '圓錐有兩個圓形的底面。', ans: false, pic: 'cone', explain: '圓錐只有 1 個圓形的底面，另一個面是曲面。' },
    { q: '所有角錐的側面都是三角形。', ans: true, pic: 'squarePyramid', explain: '角錐的側面一定是三角形，底面才是多邊形。' },
    { q: '五角柱的側面都是長方形。', ans: true, pic: 'pentPrism', explain: '五角柱有 5 個長方形的側面，上下底面是五邊形。' },
    { q: '三角柱有兩個三角形的底面。', ans: true, pic: 'triPrism', explain: '三角柱的上下兩個底面都是三角形。' },
    { q: '球有一個平面。', ans: false, pic: 'sphere', explain: '球整個都是曲面，沒有任何平面。' },
    { q: '四角柱有 4 個長方形的側面。', ans: true, pic: 'squarePrism', explain: '四角柱的底面是四邊形，所以有 4 個長方形側面。' },
    { q: '五角錐有 5 個三角形的側面。', ans: true, pic: 'pentPyramid', explain: '五角錐的底面是五邊形，所以有 5 個三角形側面。' },
    { q: '圓柱有兩個圓形的底面。', ans: true, pic: 'cylinder', explain: '圓柱的上下兩個底面都是圓形。' },
    { q: '三角錐有 4 個面。', ans: true, pic: 'triPyramid', explain: '三角錐有 1 個三角形底面加 3 個三角形側面，一共 4 個面。' },
    { q: '六角柱的側面有 6 個。', ans: true, pic: 'hexPrism', explain: '六角柱的底面是六邊形，所以有 6 個長方形側面。' },
    { q: '角錐的底面一定是三角形。', ans: false, pic: 'squarePyramid', explain: '角錐的底面可以是三角形、四邊形、五邊形等，不一定是三角形。' }
  ];

  function genFact() {
    var item = U.pick(TF_POOL);
    return GH.tfQ(
      'solids',
      GH.lead('判斷以下關於立體圖形的說法是否正確：') + GH.word(item.q) +
        D.solidSvg(item.pic),
      item.ans,
      {
        guide: {
          stepPromptHtml: '想一想定義：柱體包括角柱和圓柱；錐體包括角錐和圓錐。球既不是柱體，也不是錐體。你覺得這個說法合理嗎？',
          stepType: 'mc',
          stepChoices: [
            { value: 'true', label: '對，符合定義' },
            { value: 'false', label: '錯，不符合定義' }
          ],
          stepAnswer: item.ans ? 'true' : 'false',
          afterHintHtml: '答對了！現在再按一次「' + (item.ans ? '✓ 對' : '✗ 錯') + '」完成這題！',
          explainHtml: item.explain
        },
        meta: { unit: '3S3', kind: 'fact' }
      }
    );
  }


  function genFaces() {
    // 側面數目：底面係幾邊形，就有幾個側面
    var pool = SOLIDS.filter(function (s) {
      return ['triPrism', 'squarePrism', 'pentPrism', 'hexPrism', 'triPyramid', 'squarePyramid', 'pentPyramid'].indexOf(s.id) >= 0;
    });
    var spec = U.pick(pool);
    var sides = { triPrism: 3, squarePrism: 4, pentPrism: 5, hexPrism: 6, triPyramid: 3, squarePyramid: 4, pentPyramid: 5 }[spec.id];
    var isPrism = spec.group === 'prism';
    var faceWord = isPrism ? '長方形' : '三角形';
    var prompt = GH.lead('「' + spec.name + '」有多少個' + faceWord + '側面？') +
      D.solidSvg(spec.id) +
      GH.hint('數一數底面是幾邊形：底面有多少條邊，就有多少個側面。');
    return GH.fillQ('solids', prompt, sides, {
      placeholder: '輸入個數',
      meta: { unit: '3S3', kind: 'faces' }
    });
  }

  function genTwoFeature() {
    // 兩個特徵一齊問：底面形狀＋柱體／錐體
    var spec = U.pick(SOLIDS);
    var fam = familyLabel(spec);
    var prompt = GH.lead('觀察下圖：這個立體圖形的底面是甚麼形狀？它屬於柱體、錐體，還是兩者都不是？') +
      D.solidSvg(spec.id);
    var famChoices = ['柱體', '錐體', '兩者都不是'];
    var baseChoices = U.shuffle(['三角形', '四邊形', '五邊形', '六邊形', '圓形', '沒有底面'].filter(function (b) { return b !== spec.base; })).slice(0, 2);
    baseChoices.push(spec.base);
    // 兩步選擇題：先揀底面，再揀類別——用 MC 問底面，類別放喺引導
    return GH.choiceQ('solids', prompt, spec.base,
      U.shuffle(baseChoices).map(function (b) { return { value: b, label: b }; }),
      {
        guide: {
          stepPromptHtml: '底面是「' + spec.base + '」。再想一想：它屬於柱體、錐體，還是兩者都不是？',
          stepType: 'mc',
          stepChoices: famChoices.map(function (f) { return { value: f, label: f }; }),
          stepAnswer: fam,
          afterHintHtml: '答對了！它屬於「' + fam + '」，底面是「' + spec.base + '」，所以是「' + spec.name + '」。',
          explainHtml: '因為' + spec.desc + '，所以是「' + spec.name + '」。'
        },
        meta: { unit: '3S3', kind: 'two-feature' }
      });
  }


  function genCompareFaces() {
    // 邊個立體圖形嘅側面最多？（四張圖卡揀一個）
    var pool = SOLIDS.filter(function (s) {
      return ['triPrism', 'squarePrism', 'pentPrism', 'hexPrism', 'triPyramid', 'squarePyramid', 'pentPyramid'].indexOf(s.id) >= 0;
    });
    var sidesOf = { triPrism: 3, squarePrism: 4, pentPrism: 5, hexPrism: 6, triPyramid: 3, squarePyramid: 4, pentPyramid: 5 };
    var specs = U.shuffle(pool).slice(0, 4);
    var best = specs[0];
    specs.forEach(function (sp) { if (sidesOf[sp.id] > sidesOf[best.id]) best = sp; });
    var choices = specs.map(function (sp) {
      return { value: sp.name, label: sp.name, labelHtml: D.solidCard(sp.id, sp.name) };
    });
    return GH.choiceQ('solids',
      GH.lead('下面四個立體圖形，哪一個的側面最多？') +
      GH.hint('數一數底面是幾邊形：底面有多少條邊，就有多少個側面。'),
      best.name, choices, {
        choiceLayout: 'shapes',
        meta: { unit: '3S3', kind: 'compare-faces' }
      });
  }

  function genExpert() {
    var kind = U.randInt(1, 4);
    if (kind === 1) return genFaces();
    if (kind === 2) return genTwoFeature();
    if (kind === 3) return genCompareFaces();
    return genPicture(true);
  }

  // 出圖認名為主：三個難度出圖題都約 70%，其餘文字題做少數變化。
  function genEasy() {
    var r = U.randInt(1, 10);
    if (r <= 6) return genPicture(false);
    if (r <= 8) return genDescribe(false);
    return genFaces();
  }

  function genNormal() {
    var r = U.randInt(1, 10);
    if (r <= 6) return genPicture(true);
    if (r <= 8) return genFaces();
    return U.randInt(1, 2) === 1 ? genDescribe(true) : genClassify();
  }

  function genHard() {
    var r = U.randInt(1, 10);
    if (r <= 5) return genPicture(true);
    if (r <= 7) return genFaces();
    if (r <= 8) return genCompareFaces();
    return U.randInt(1, 2) === 1 ? genWhichDesc() : genFact();
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenSolids = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
