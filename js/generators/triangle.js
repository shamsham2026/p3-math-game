/**
 * 三角形的辨認 (3S2 三角形)
 * 符合香港教育局小三數學課程規範：
 * - 辨認五類三角形：等邊三角形、等腰三角形、直角三角形、等腰直角三角形、不等邊三角形
 * - 認識不同種類三角形之間的包含關係（如：等邊三角形也是等腰三角形；等腰直角三角形既是等腰也是直角）
 * - 認識三角形任意兩邊之和大於第三邊
 * - 不使用「銳角三角形」及「鈍角三角形」詞彙
 */
(function (global) {
  'use strict';

  var TRI_TYPES = [
    { id: 'equilateral', name: '等邊三角形', eqSides: '3', hasRight: 'no' },
    { id: 'isosceles', name: '等腰三角形', eqSides: '2', hasRight: 'no' },
    { id: 'right', name: '直角三角形', eqSides: '0', hasRight: 'yes' },
    { id: 'iso_right', name: '等腰直角三角形', eqSides: '2', hasRight: 'yes' },
    { id: 'scalene', name: '不等邊三角形', eqSides: '0', hasRight: 'no' }
  ];

  function makeTriGuide(spec) {
    var sideDesc = spec.eqSides === '3'
      ? '3 條邊都相等'
      : (spec.eqSides === '2' ? '只有 2 條邊相等' : '3 條邊都不相等');
    var rightDesc = spec.hasRight === 'yes' ? '有 1 個直角' : '沒有直角';
    return {
      stepPromptHtml: '先觀察這個三角形的邊長：有多少條邊長度相等？',
      stepType: 'mc',
      stepChoices: [
        { value: '3', label: '3 條邊都相等' },
        { value: '2', label: '只有 2 條邊相等' },
        { value: '0', label: '3 條邊都不相等' }
      ],
      stepAnswer: spec.eqSides,
      afterHintHtml: '對了，它<strong>' + sideDesc + '</strong>！再看看圖中有沒有直角符號（這個三角形<strong>' + rightDesc + '</strong>），所以它最準確的名稱是甚麼三角形？',
      explainHtml: '因為它<strong>' + sideDesc + '</strong>，而且<strong>' + rightDesc + '</strong>，所以是<strong>' + spec.name + '</strong>。'
    };
  }

  function makeIdentifyQuestion(rotate) {
    var U = global.U;
    var GH = global.GH;
    var D = global.Diagrams;
    var spec = U.pick(TRI_TYPES);
    var angle = rotate ? U.pick([0, 35, 90, 135, 180, 225, 270, 315]) : 0;
    var svg = D.triangleSvg(spec.id, { rotate: angle, showMarks: true });
    var choices = U.shuffle(TRI_TYPES).slice(0, 4);
    if (!choices.some(function (c) { return c.id === spec.id; })) {
      choices[0] = spec;
    }
    choices = U.shuffle(choices).map(function (c) {
      return { value: c.name, label: c.name };
    });

    return GH.choiceQ(
      'triangle',
      GH.lead('觀察下圖，這是一個甚麼三角形？') + svg,
      spec.name,
      choices,
      { guide: makeTriGuide(spec) }
    );
  }


  function genSideCount() {
    var D = global.Diagrams;
    var spec = U.pick(TRI_TYPES);
    var angle = U.pick([0, 35, 90, 135, 180, 225, 270, 315]);
    var prompt = GH.lead('觀察下圖，這個三角形有多少條邊長度相等？') +
      D.triangleSvg(spec.id, { rotate: angle, showMarks: true });
    return GH.fillQ('triangle', prompt, Number(spec.eqSides), {
      placeholder: '輸入條數',
      meta: { unit: '3S2', kind: 'side-count' }
    });
  }

  function genHasRight() {
    var D = global.Diagrams;
    var spec = U.pick(TRI_TYPES);
    var angle = U.pick([0, 35, 90, 135, 180, 225, 270, 315]);
    var ok = spec.hasRight === 'yes';
    var prompt = GH.lead('觀察下圖，這個三角形有沒有直角？') +
      D.triangleSvg(spec.id, { rotate: angle, showMarks: true });
    return GH.choiceQ('triangle', prompt, ok ? 'yes' : 'no', [
      { value: 'yes', label: '有直角' },
      { value: 'no', label: '沒有直角' }
    ], {
      answerHtml: ok ? '有直角' : '沒有直角',
      meta: { unit: '3S2', kind: 'has-right' }
    });
  }

  function genEasy() {
    // 轉動角度，令同一種三角形以不同方向出現，10 題一局唔會重複；
    // 加數等邊／有冇直角兩種新問法，等易題唔係得認名一種。
    var r = U.randInt(1, 5);
    if (r === 4) return genSideCount();
    if (r === 5) return genHasRight();
    return makeIdentifyQuestion(true);
  }

  function genNormal() {
    var U = global.U;
    var GH = global.GH;
    var D = global.Diagrams;
    var r2 = U.randInt(1, 6);
    if (r2 <= 2) {
      return makeIdentifyQuestion(true);
    }
    if (r2 === 3) return genSideCount();
    if (r2 === 4) return genHasRight();
    // 文字條件辨認
    var spec = U.pick(TRI_TYPES);
    var descMap = {
      equilateral: '三條邊長度都相等的三角形',
      isosceles: '只有兩條邊相等，而且沒有直角的三角形',
      right: '三條邊都不相等，但有一個直角的三角形',
      iso_right: '有兩條邊相等，而且有一個直角的三角形',
      scalene: '三條邊都不相等，而且沒有直角的三角形'
    };
    var choices = TRI_TYPES.map(function (c) {
      return { value: c.name, label: c.name };
    });
    return GH.choiceQ(
      'triangle',
      GH.lead('以下描述的是哪一種三角形？') + GH.word(descMap[spec.id]) +
        D.triangleSvg(spec.id, { rotate: 0, showMarks: true }),
      spec.name,
      choices.slice(0, 4).some(function (x) { return x.value === spec.name; })
        ? choices.slice(0, 4)
        : [choices[0], choices[1], choices[2], { value: spec.name, label: spec.name }],
      { guide: makeTriGuide(spec) }
    );
  }

  function genHard() {
    var U = global.U;
    var GH = global.GH;
    var D = global.Diagrams;
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      return makeIdentifyQuestion(true);
    }

    if (kind === 2) {
      // 包含關係判斷（課程重點：認識不同種類三角形之間的關係）
      var relPool = [
        {
          q: '所有「等邊三角形」都屬於「等腰三角形」的一種。',
          ans: true,
          pic: 'equilateral', rot: 0,
          explain: '等邊三角形有 3 條邊相等，因此一定滿足「至少有兩條邊相等」，所以它也是等腰三角形。'
        },
        {
          q: '「等腰直角三角形」既是等腰三角形，也是直角三角形。',
          ans: true,
          pic: 'iso_right', rot: 0,
          explain: '等腰直角三角形同時擁有「兩條邊相等」及「一個直角」兩個特徵，所以同時屬於兩者。'
        },
        {
          q: '所有「等腰三角形」都是「等邊三角形」。',
          ans: false,
          pic: 'isosceles', rot: 0,
          explain: '等腰三角形只需要有兩條邊相等，第三條邊可以不同長度，所以不一定全部都是等邊三角形。'
        },
        {
          q: '把一個直角三角形旋轉倒轉擺放後，它就不再是直角三角形。',
          ans: false,
          pic: 'right', rot: 180,
          explain: '三角形的種類不會因為擺放方向改變而改變，直角依然是直角。'
        },
        {
          q: '等邊三角形有 3 條邊相等，所以它一定有直角。',
          ans: false,
          pic: 'equilateral', rot: 0,
          explain: '等邊三角形的 3 個角都是 60°，沒有直角；邊相等不等於有直角。'
        },
        {
          q: '不等邊三角形一定沒有直角。',
          ans: false,
          pic: 'scalene', rot: 0,
          explain: '不等邊只是說 3 條邊長度不同，一個不等邊三角形也可以有直角（例如 3 cm、4 cm、5 cm）。'
        },
        {
          q: '等腰三角形至少有兩條邊相等。',
          ans: true,
          pic: 'isosceles', rot: 0,
          explain: '等腰三角形的定義就是至少有兩條邊相等。'
        },
        {
          q: '一個三角形可以同時有兩個直角。',
          ans: false,
          pic: 'right', rot: 0,
          explain: '三角形三個角的和是 180°，兩個直角已經是 180°，第三個角就不存在。'
        }
      ];
      var item = U.pick(relPool);
      return GH.tfQ(
        'triangle',
        GH.lead('判斷以下關於三角形的說法是否正確：') + GH.word(item.q) +
          D.triangleSvg(item.pic, { rotate: item.rot, showMarks: true }),
        item.ans,
        {
          guide: {
            stepPromptHtml: '想一想定義：等腰三角形需要「有兩條邊相等」，直角三角形需要「有一個直角」。你覺得這個說法合理嗎？',
            stepType: 'mc',
            stepChoices: [
              { value: 'true', label: '對，符合定義' },
              { value: 'false', label: '錯，不符合定義' }
            ],
            stepAnswer: item.ans ? 'true' : 'false',
            afterHintHtml: '答對了！現在再按一次「' + (item.ans ? '✓ 對' : '✗ 錯') + '」完成這題！',
            explainHtml: item.explain
          }
        }
      );
    }

    // 三角形任意兩邊之和大於第三邊（隨機生成，唔再只用固定 3+3 組）
    function randSet(ok) {
      var guard = 0;
      while (guard < 60) {
        guard++;
        var a = U.randInt(2, 12), b = U.randInt(2, 12), c = U.randInt(2, 12);
        var sides = [a, b, c].sort(function (x, y) { return x - y; });
        var can = sides[0] + sides[1] > sides[2];
        if (can === ok) return { label: a + ' cm、' + b + ' cm、' + c + ' cm', a: a, b: b, c: c };
      }
      return ok ? { label: '4 cm、5 cm、6 cm', a: 4, b: 5, c: 6 } : { label: '3 cm、4 cm、8 cm', a: 3, b: 4, c: 8 };
    }
    var goodSets = [randSet(true), randSet(true), randSet(true)];
    var badSets = [randSet(false)];
    var bad = badSets[0];
    var opts = [
      { value: bad.label, label: bad.label },
      { value: goodSets[0].label, label: goodSets[0].label },
      { value: goodSets[1].label, label: goodSets[1].label },
      { value: goodSets[2].label, label: goodSets[2].label }
    ];
    // 四組木棒一齊畫出嚟比較：上面係兩條短邊加埋，下面係最長邊。
    var stickSets = U.shuffle([bad].concat(goodSets));

    return GH.choiceQ(
      'triangle',
      GH.lead('以下哪一組木棒的長度<strong>不能</strong>拼成一個三角形？') +
        D.stickCompare(stickSets),
      bad.label,
      opts,
      {
        guide: {
          stepPromptHtml: '三角形有一個重要規則：任意兩條邊的長度之和必須<strong>大於</strong>第三邊！<br>算一算 <strong>' + bad.a + ' + ' + bad.b + '</strong> 是多少？',
          stepType: 'fill',
          stepAnswer: bad.a + bad.b,
          afterHintHtml: '答對了！<strong>' + (bad.a + bad.b) + ' cm</strong> 沒有大於最長的邊 <strong>' + bad.c + ' cm</strong>，所以 <strong>' + bad.label + '</strong> 不能拼成三角形！',
          explainHtml: bad.a + ' + ' + bad.b + ' = ' + (bad.a + bad.b) + '，不大於 ' + bad.c + '，不符合「任意兩邊之和大於第三邊」。'
        }
      }
    );
  }


  function genExpert() {
    var D = global.Diagrams;
    var kind = U.randInt(1, 4);
    if (kind === 1) {
      // 周界：三邊相加（自訂邊長圖）
      var a = U.randInt(4, 15), b = U.randInt(4, 15), c = U.randInt(4, 15);
      var per = a + b + c;
      return GH.fillQ('triangle',
        GH.lead('下面三角形的三條邊分別長 ' + a + ' cm、' + b + ' cm、' + c + ' cm。它的周界是多少厘米？（專家）') +
        D.labelledTriangle(a, b, c) +
        GH.hint('周界 = 三條邊的長度相加。'),
        per, {
          unitText: '厘米', placeholder: '輸入周界',
          meta: { unit: '3S2', kind: 'perimeter' }
        });
    }
    if (kind === 2) {
      // 周界求未知邊：已知周界同兩邊
      var a2 = U.randInt(4, 12), b2 = U.randInt(4, 12), c2 = U.randInt(4, 12);
      var per2 = a2 + b2 + c2;
      var hide = U.randInt(0, 2);
      var sides = [a2, b2, c2];
      var ans = sides[hide];
      return GH.fillQ('triangle',
        GH.lead('三角形的周界是 ' + per2 + ' cm，其中兩條邊分別長 ' +
          sides.filter(function (v, i) { return i !== hide; }).join(' cm、') + ' cm。第三條邊長多少厘米？（專家）') +
        D.labelledTriangle(a2, b2, c2, { hide: hide }) +
        GH.hint('第三條邊 = 周界 − 已知兩條邊。'),
        ans, {
          unitText: '厘米', placeholder: '輸入長度',
          meta: { unit: '3S2', kind: 'missing-side' }
        });
    }
    if (kind === 3) return makeIdentifyQuestion(true);
    // 包含關係（專家版：用擴充後嘅題庫）
    return genHard();
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenTriangle = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
