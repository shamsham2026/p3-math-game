/**
 * 圓括號 (3N4 四則運算一)
 * 符合香港教育局小三數學課程規範：
 * - 不超過三個數的加減混合計算
 * - 只限一對圓括號（無多重括號）
 * - 數值不多於四位數，運算過程及結果不出現負數
 * - 應用題：隨機生成，數字、人物、物品每次都不同
 */
(function (global) {
  'use strict';

  function makeGuideCalc(exprText, innerText, innerVal, outerTemplate, finalAns, explainText) {
    return {
      stepPromptHtml: '題目有圓括號 <strong>( )</strong>，要先算括號裏面的部分！<br>請先算出 <strong>' + global.GH.esc(innerText) + '</strong> 是多少？',
      stepType: 'fill',
      stepAnswer: innerVal,
      afterHintHtml: '答對了！括號內是 <strong>' + innerVal + '</strong>，現在算式變成 <strong>' + global.GH.esc(outerTemplate.replace('{x}', innerVal)) + '</strong>，再算一次最後答案吧！',
      explainHtml: global.GH.esc(explainText) + '，所以答案是 <strong>' + finalAns + '</strong>。'
    };
  }


  // 應用題用的物品（每次隨機揀一樣）
  var WORD_ITEMS = [
    { thing: '糖', unit: '粒' },
    { thing: '波子', unit: '粒' },
    { thing: '提子', unit: '粒' },
    { thing: '蘋果', unit: '個' },
    { thing: '橙', unit: '個' },
    { thing: '貼紙', unit: '張' },
    { thing: '鉛筆', unit: '支' }
  ];

  var WORD_GOODS = ['水壺', '雨傘', '文具盒', '畫簿', '書包', '筆袋'];

  function wordQ(prompt, ans, unitText, exprText, innerText, innerVal, outerTpl, explain) {
    return global.GH.fillQ(
      'brackets',
      global.GH.word(prompt),
      ans,
      {
        unitText: unitText,
        guide: makeGuideCalc(exprText, innerText, innerVal, outerTpl, ans, explain)
      }
    );
  }

  // ---- 應用題：先做「情境」，再按題型出題（計數／列式／計乜） ----
  // 情境 = { setup, ask, what, whatWrong, expr, ans, unit,
  //          innerText, innerVal, outerTpl, explain, a, b, c }

  // 簡易：兩位數應用題
  function wordScenarioEasy() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 3);
    var name = GH.name();
    var item = U.pick(WORD_ITEMS);
    var a, b, c, inner, ans, expr, innerText, outerTpl, explain, setup, ask, what, whatWrong, unit;

    if (t === 1) {
      // (a + b) - c：共有，再送走一部分
      a = U.randInt(12, 35);
      b = U.randInt(11, 35);
      inner = a + b;
      c = U.randInt(10, inner - 8);
      ans = inner - c;
      expr = '(' + a + ' + ' + b + ') − ' + c;
      innerText = a + ' + ' + b;
      outerTpl = '{x} − ' + c;
      explain = '可列式為 (' + a + ' + ' + b + ') − ' + c + '，先算圓括號內 ' + a + ' + ' + b + ' = ' + inner + '，再算 ' + inner + ' − ' + c + ' = ' + ans;
      setup = name + '有 ' + a + ' ' + item.unit + item.thing + '，又買了 ' + b + ' ' + item.unit + '，送了 ' + c + ' ' + item.unit + '給朋友';
      ask = '還有多少' + item.unit + item.thing + '？';
      what = '還有多少' + item.unit + item.thing;
      whatWrong = ['原來有多少' + item.unit + item.thing, '買了多少' + item.unit + item.thing, '送了多少' + item.unit + item.thing];
      unit = item.unit;
    } else if (t === 2) {
      // a + (b + c)：儲錢
      a = U.randInt(15, 45);
      b = U.randInt(12, 35);
      c = U.randInt(11, 30);
      inner = b + c;
      ans = a + inner;
      expr = a + ' + (' + b + ' + ' + c + ')';
      innerText = b + ' + ' + c;
      outerTpl = a + ' + {x}';
      explain = '可列式為 ' + a + ' + (' + b + ' + ' + c + ')，先算圓括號內 ' + b + ' + ' + c + ' = ' + inner + '，再算 ' + a + ' + ' + inner + ' = ' + ans;
      setup = name + '原有 ' + a + ' 元，今天儲了 ' + b + ' 元，明天再儲 ' + c + ' 元';
      ask = '兩天後他有多少元？';
      what = '兩天後有多少元';
      whatWrong = ['原來有多少元', '今天儲了多少元', '明天儲多少元'];
      unit = '元';
    } else {
      // a - (b - c)：送走再收返
      a = U.randInt(30, 70);
      b = U.randInt(18, a - 12);
      c = U.randInt(10, b - 8);
      inner = b - c;
      ans = a - inner;
      expr = a + ' − (' + b + ' − ' + c + ')';
      innerText = b + ' − ' + c;
      outerTpl = a + ' − {x}';
      explain = '可列式為 ' + a + ' − (' + b + ' − ' + c + ')，先算圓括號內 ' + b + ' − ' + c + ' = ' + inner + '，再算 ' + a + ' − ' + inner + ' = ' + ans;
      setup = name + '有 ' + a + ' ' + item.unit + item.thing + '，送了 ' + b + ' ' + item.unit + '給朋友，媽媽又給了他 ' + c + ' ' + item.unit;
      ask = '還有多少' + item.unit + item.thing + '？';
      what = '還有多少' + item.unit + item.thing;
      whatWrong = ['原來有多少' + item.unit + item.thing, '送了多少' + item.unit + item.thing, '媽媽給了多少' + item.unit + item.thing];
      unit = item.unit;
    }
    return { setup: setup, ask: ask, what: what, whatWrong: whatWrong, expr: expr, ans: ans, unit: unit, innerText: innerText, innerVal: inner, outerTpl: outerTpl, explain: explain, a: a, b: b, c: c };
  }

  // 普通：三位數應用題
  function wordScenarioNormal() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 3);
    var name = GH.name();
    var b, c, inner, a, ans, expr, innerText, outerTpl, explain, setup, ask, what, whatWrong, unit;

    if (t === 1) {
      // a - (b + c)：圖書館借書
      b = U.randInt(45, 180);
      c = U.randInt(35, 160);
      inner = b + c;
      a = inner + U.randInt(40, 250);
      ans = a - inner;
      expr = a + ' − (' + b + ' + ' + c + ')';
      innerText = b + ' + ' + c;
      outerTpl = a + ' − {x}';
      explain = '可列式為 ' + a + ' − (' + b + ' + ' + c + ')，先算圓括號內 ' + b + ' + ' + c + ' = ' + inner + '，再算 ' + a + ' − ' + inner + ' = ' + ans;
      setup = '圖書館原有 ' + a + ' 本書，今天借出了 ' + b + ' 本，又借出了 ' + c + ' 本';
      ask = '還有多少本書？';
      what = '還有多少本書';
      whatWrong = ['原來有多少本書', '今天借出了多少本書', '一共借出了多少本書'];
      unit = '本';
    } else if (t === 2) {
      // a + (b - c)：用錢再收錢
      a = U.randInt(180, 380);
      b = U.randInt(60, a - 20);
      c = U.randInt(25, b - 25);
      inner = b - c;
      ans = a + inner;
      expr = a + ' + (' + b + ' − ' + c + ')';
      innerText = b + ' − ' + c;
      outerTpl = a + ' + {x}';
      explain = '可列式為 ' + a + ' + (' + b + ' − ' + c + ')，先算圓括號內 ' + b + ' − ' + c + ' = ' + inner + '，再算 ' + a + ' + ' + inner + ' = ' + ans;
      setup = name + '有 ' + a + ' 元，買東西用了 ' + b + ' 元，之後媽媽還給他 ' + c + ' 元';
      ask = '他現在有多少元？';
      what = '現在有多少元';
      whatWrong = ['原來有多少元', '買東西用了多少元', '媽媽還給他多少元'];
      unit = '元';
    } else {
      // a - (b + c)：購物找贖
      var g1 = U.pick(WORD_GOODS);
      var g2 = U.pick(WORD_GOODS);
      if (g2 === g1) g2 = '故事書';
      var item1 = U.randInt(45, 135);
      var item2 = U.randInt(38, 115);
      var totalCost = item1 + item2;
      var paid = (Math.floor(totalCost / 100) + 1) * 100;
      if (paid < totalCost + 20) paid += 100;
      var change = paid - totalCost;
      a = paid; b = item1; c = item2; inner = totalCost; ans = change;
      expr = paid + ' − (' + item1 + ' + ' + item2 + ')';
      innerText = item1 + ' + ' + item2;
      outerTpl = paid + ' − {x}';
      explain = '可列式為 ' + paid + ' − (' + item1 + ' + ' + item2 + ')，先算共需 ' + totalCost + ' 元，再算找回 ' + paid + ' − ' + totalCost + ' = ' + change + ' 元';
      setup = name + '買了一個售價 ' + item1 + ' 元的' + g1 + '同一個售價 ' + item2 + ' 元的' + g2 + '，付了 ' + paid + ' 元';
      ask = '應找回多少元？';
      what = '應找回多少元';
      whatWrong = ['兩件物品合共多少元', '付了多少元', '一個' + g1 + '售價多少元'];
      unit = '元';
    }
    return { setup: setup, ask: ask, what: what, whatWrong: whatWrong, expr: expr, ans: ans, unit: unit, innerText: innerText, innerVal: inner, outerTpl: outerTpl, explain: explain, a: a, b: b, c: c };
  }

  // 挑戰：較大數字應用題
  function wordScenarioHard() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 3);
    var name = GH.name();
    var b, c, inner, a, ans, expr, innerText, outerTpl, explain, setup, ask, what, whatWrong, unit;

    if (t === 1) {
      // a - (b + c)：學校學生外遊
      b = U.randInt(125, 420);
      c = U.randInt(115, 380);
      inner = b + c;
      a = inner + U.randInt(150, 650);
      if (a > 2500) a = inner + 320;
      ans = a - inner;
      expr = a + ' − (' + b + ' + ' + c + ')';
      innerText = b + ' + ' + c;
      outerTpl = a + ' − {x}';
      explain = '可列式為 ' + a + ' − (' + b + ' + ' + c + ')，先算圓括號內 ' + b + ' + ' + c + ' = ' + inner + '，再算 ' + a + ' − ' + inner + ' = ' + ans;
      setup = '學校有 ' + a + ' 名學生，' + b + ' 名去了旅行，' + c + ' 名去了比賽';
      ask = '還有多少名學生留在學校？';
      what = '還有多少名學生留在學校';
      whatWrong = ['全校有多少名學生', '去旅行的有多少名', '去比賽的有多少名'];
      unit = '名';
    } else if (t === 2) {
      // a + (b + c)：工廠生產
      a = U.randInt(120, 420);
      b = U.randInt(110, 380);
      c = U.randInt(100, 350);
      inner = b + c;
      ans = a + inner;
      expr = a + ' + (' + b + ' + ' + c + ')';
      innerText = b + ' + ' + c;
      outerTpl = a + ' + {x}';
      explain = '可列式為 ' + a + ' + (' + b + ' + ' + c + ')，先算圓括號內 ' + b + ' + ' + c + ' = ' + inner + '，再算 ' + a + ' + ' + inner + ' = ' + ans;
      setup = '工廠第一天生產了 ' + a + ' 件玩具，第二天生產了 ' + b + ' 件，第三天生產了 ' + c + ' 件';
      ask = '三天共生產了多少件玩具？';
      what = '三天共生產了多少件玩具';
      whatWrong = ['第一天生產了多少件', '第二天生產了多少件', '第三天生產了多少件'];
      unit = '件';
    } else {
      // 購物找贖（總額減去兩件貨品之和）
      var item1 = U.randInt(45, 135);
      var item2 = U.randInt(38, 115);
      var totalCost = item1 + item2;
      var paid = (Math.floor(totalCost / 100) + 1) * 100;
      if (paid < totalCost + 20) paid += 100;
      var change = paid - totalCost;
      a = paid; b = item1; c = item2; inner = totalCost; ans = change;
      expr = paid + ' − (' + item1 + ' + ' + item2 + ')';
      innerText = item1 + ' + ' + item2;
      outerTpl = paid + ' − {x}';
      explain = '可列式為 ' + paid + ' − (' + item1 + ' + ' + item2 + ')，先算共需 ' + totalCost + ' 元，再算找回 ' + paid + ' − ' + totalCost + ' = ' + change + ' 元';
      setup = name + '買了一本售價 ' + item1 + ' 元的故事書和一個售價 ' + item2 + ' 元的筆袋，付了 ' + paid + ' 元';
      ask = '應找回多少元？';
      what = '應找回多少元';
      whatWrong = ['兩件貨品共需多少元', '付了多少元', '故事書售價多少元'];
      unit = '元';
    }
    return { setup: setup, ask: ask, what: what, whatWrong: whatWrong, expr: expr, ans: ans, unit: unit, innerText: innerText, innerVal: inner, outerTpl: outerTpl, explain: explain, a: a, b: b, c: c };
  }

  // 應用題三種問法：計數（原有）、列式、計乜
  function wordCalc(s) {
    var D = global.Diagrams;
    var bar = '';
    // 長條模型只畫括號入面嗰兩部分（輸入值），總數用「？」表示。
    if (s.a != null && s.b != null) {
      bar = D.barModel(
        [{ label: String(s.a), value: s.a }, { label: String(s.b), value: s.b }],
        { title: '先看括號裏面的兩部分', totalLabel: '括號裏面一共多少？' });
    }
    return wordQ(s.setup + '，' + s.ask + bar, s.ans, s.unit, s.expr, s.innerText, s.innerVal, s.outerTpl, s.explain);
  }

  function wordExpr(s) {
    var GH = global.GH;
    var wrongs = GH.wrongExprs(s.expr, bracketCandidates(s.a, s.b, s.c), s.ans, 3);
    var choices = [{ value: s.expr, label: s.expr }].concat(wrongs.map(function (w) {
      return { value: w, label: w };
    }));
    return GH.choiceQ(
      'brackets',
      GH.word(s.setup + '，' + s.ask) + GH.lead('應該怎樣列式？'),
      s.expr,
      choices,
      {
        guide: {
          stepPromptHtml: '想列式，先想一想哪一部分要先計算。看到圓括號，應該先計算哪一部分？',
          stepType: 'mc',
          stepChoices: [
            { value: 'in', label: '先計算括號裏面' },
            { value: 'lr', label: '由左至右計算' }
          ],
          stepAnswer: 'in',
          afterHintHtml: '對！有括號先計算括號裏面，所以列式是 <strong>' + GH.esc(s.expr) + '</strong>。',
          explainHtml: GH.esc(s.explain) + '，所以列式是 <strong>' + GH.esc(s.expr) + '</strong>。'
        }
      }
    );
  }

  function wordWhat(s) {
    var GH = global.GH;
    var choices = [{ value: s.what, label: s.what }].concat(s.whatWrong.map(function (w) {
      return { value: w, label: w };
    }));
    return GH.choiceQ(
      'brackets',
      GH.word(s.setup + '。') + GH.lead('這道題要計算甚麼？'),
      s.what,
      choices,
      {
        guide: {
          stepPromptHtml: '看一看題目：哪一項是題目給出的數，哪一項是未知、要計算出來的？',
          stepType: 'mc',
          stepChoices: [{ value: s.what, label: s.what }].concat(s.whatWrong.slice(0, 2).map(function (w) {
            return { value: w, label: w };
          })),
          stepAnswer: s.what,
          afterHintHtml: '對！這道題要計算的是「' + GH.esc(s.what) + '」。',
          explainHtml: GH.esc(s.explain)
        }
      }
    );
  }

  // 圓括號列式嘅候選錯誤列式（同一組數字，不同運算／括號位置）
  function bracketCandidates(a, b, c) {
    var ops = ['+', '−'];
    var out = [];
    for (var i = 0; i < 2; i++) {
      for (var j = 0; j < 2; j++) {
        var o1 = ops[i], o2 = ops[j];
        out.push(a + ' ' + o1 + ' ' + b + ' ' + o2 + ' ' + c);
        out.push('(' + a + ' ' + o1 + ' ' + b + ') ' + o2 + ' ' + c);
        out.push(a + ' ' + o1 + ' (' + b + ' ' + o2 + ' ' + c + ')');
      }
    }
    return out;
  }

  // ---- 「計邊度先」分辨題 ----

  function orderFirstBrackets(diff) {
    var U = global.U;
    var GH = global.GH;
    var form = U.randInt(1, 3);
    var a, b, c, inner, exprText, correct, d1, d2;
    if (diff === 'easy') {
      if (form === 1) {
        b = U.randInt(11, 35); c = U.randInt(11, 35);
        if (c === b) c += 1;
        inner = b + c; a = inner + U.randInt(10, 40);
      } else if (form === 2) {
        a = U.randInt(18, 55); b = U.randInt(15, 45); inner = a + b;
        c = U.randInt(10, inner - 8);
        if (c === b) c += 1;
      } else {
        c = U.randInt(10, 28); b = c + U.randInt(12, 35);
        inner = b - c; a = inner + U.randInt(12, 45);
      }
    } else if (diff === 'normal') {
      if (form === 1) {
        b = U.randInt(45, 180); c = U.randInt(35, 160);
        if (c === b) c += 1;
        inner = b + c; a = inner + U.randInt(40, 250);
      } else if (form === 2) {
        a = U.randInt(110, 380); b = U.randInt(60, 200); inner = a + b;
        c = U.randInt(25, inner - 40);
        if (c === b) c += 1;
      } else {
        c = U.randInt(45, 160); b = c + U.randInt(35, 220);
        inner = b - c; a = inner + U.randInt(110, 380);
      }
    } else {
      if (form === 1) {
        b = U.randInt(125, 420); c = U.randInt(115, 380);
        if (c === b) c += 1;
        inner = b + c; a = inner + U.randInt(150, 650);
        if (a > 2500) a = inner + 320;
      } else if (form === 2) {
        a = U.randInt(300, 900); b = U.randInt(150, 400); inner = a + b;
        c = U.randInt(100, inner - 120);
        if (c === b) c += 1;
      } else {
        c = U.randInt(115, 380); b = c + U.randInt(125, 420);
        inner = b - c; a = inner + U.randInt(150, 650);
        if (a > 2500) a = inner + 320;
      }
    }
    if (a === b) a += 1; // 避免 "a − c" 同 "b − c" 撞選項
    if (form === 1) {
      exprText = a + ' − (' + b + ' + ' + c + ')';
      correct = b + ' + ' + c;
      d1 = a + ' − ' + b;
      d2 = a + ' − ' + c;
    } else if (form === 2) {
      exprText = '(' + a + ' + ' + b + ') − ' + c;
      correct = a + ' + ' + b;
      d1 = a + ' − ' + c;
      d2 = b + ' − ' + c;
    } else {
      exprText = a + ' + (' + b + ' − ' + c + ')';
      correct = b + ' − ' + c;
      d1 = a + ' + ' + b;
      d2 = a + ' − ' + c;
    }
    return GH.choiceQ(
      'brackets',
      GH.lead('計算 <strong>' + exprText + '</strong> 時，應該先計算哪一部分？'),
      correct,
      [
        { value: correct, label: correct },
        { value: d1, label: d1 },
        { value: d2, label: d2 },
        { value: 'any', label: '由左至右隨意計算' }
      ],
      {
        guide: {
          stepPromptHtml: '看到算式中有圓括號 <strong>( )</strong>，規則是「先算括號內」，還是「由左至右」？',
          stepType: 'mc',
          stepChoices: [
            { value: 'in', label: '先算圓括號內的部分' },
            { value: 'lr', label: '一律由左至右計算' }
          ],
          stepAnswer: 'in',
          afterHintHtml: '對了！要先算圓括號裏面的 <strong>' + GH.esc(correct) + '</strong>。',
          explainHtml: '有圓括號時必須先算括號內的 ' + GH.esc(correct) + '。'
        }
      }
    );
  }

  function orderTFBrackets() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 4);
    if (t === 1) {
      return GH.tfQ('brackets', GH.lead('有圓括號的算式，一定要先計算括號裏面。'), true);
    }
    if (t === 2) {
      var a = U.randInt(20, 60), b = U.randInt(5, 20), c = U.randInt(4, 15);
      return GH.tfQ('brackets', GH.lead('算式 ' + a + ' − (' + b + ' + ' + c + ') 可以先計算 ' + a + ' − ' + b + '。'), false);
    }
    if (t === 3) {
      var a2 = U.randInt(15, 50), b2 = U.randInt(10, 35), c2 = U.randInt(8, 30);
      return GH.tfQ('brackets', GH.lead('算式 (' + a2 + ' + ' + b2 + ') − ' + c2 + ' 要先計算 ' + a2 + ' + ' + b2 + '。'), true);
    }
    var a3 = U.randInt(20, 60), b3 = U.randInt(5, 20), c3 = U.randInt(4, 15);
    return GH.tfQ('brackets', GH.lead('算式 ' + a3 + ' − (' + b3 + ' − ' + c3 + ') 可以由左至右計算，先計算 ' + a3 + ' − ' + b3 + '。'), false);
  }

  function orderPickBrackets(diff) {
    var U = global.U;
    var GH = global.GH;
    var form = U.randInt(1, 3);
    var a, b, c, exprText;
    if (diff === 'easy') {
      a = U.randInt(20, 60); b = U.randInt(8, 30); c = U.randInt(6, 25);
    } else if (diff === 'normal') {
      a = U.randInt(60, 200); b = U.randInt(25, 90); c = U.randInt(20, 80);
    } else {
      a = U.randInt(200, 800); b = U.randInt(90, 350); c = U.randInt(80, 300);
    }
    if (c === b) c += 1;
    if (form === 1) exprText = a + ' − (' + b + ' + ' + c + ')';
    else if (form === 2) exprText = '(' + a + ' + ' + b + ') − ' + c;
    else exprText = a + ' + (' + b + ' − ' + c + ')';
    var distract = [
      a + ' − ' + b + ' + ' + c,
      a + ' × ' + b + ' + ' + c,
      a + ' + ' + b + ' × ' + c
    ];
    return GH.choiceQ(
      'brackets',
      GH.lead('以下哪一道算式要先計算括號裏面？'),
      exprText,
      [
        { value: exprText, label: exprText },
        { value: distract[0], label: distract[0] },
        { value: distract[1], label: distract[1] },
        { value: distract[2], label: distract[2] }
      ],
      {
        guide: {
          stepPromptHtml: '四道算式中，哪一道有圓括號 <strong>( )</strong>？',
          stepType: 'mc',
          stepChoices: [
            { value: 'br', label: '有括號的那一道' },
            { value: 'no', label: '沒有括號的那些' }
          ],
          stepAnswer: 'br',
          afterHintHtml: '對！只有 <strong>' + GH.esc(exprText) + '</strong> 有括號，要先計算括號裏面。',
          explainHtml: '只有 ' + GH.esc(exprText) + ' 有圓括號，所以要先計算括號裏面；其餘三道沒有括號，按運算次序計算。'
        }
      }
    );
  }

  function orderLTR() {
    var U = global.U;
    var GH = global.GH;
    var a = U.randInt(40, 120);
    var b = U.randInt(10, 35);
    var c = U.randInt(8, 30);
    if (c === b) c += 1;
    if (U.randInt(0, 1) === 1) {
      return GH.choiceQ(
        'brackets',
        GH.lead('算式 <strong>' + a + ' − ' + b + ' + ' + c + '</strong> 應該先計算哪一部分？'),
        a + ' − ' + b,
        [
          { value: a + ' − ' + b, label: a + ' − ' + b },
          { value: b + ' + ' + c, label: b + ' + ' + c },
          { value: a + ' + ' + c, label: a + ' + ' + c },
          { value: a + ' − ' + c, label: a + ' − ' + c }
        ],
        {
          guide: {
            stepPromptHtml: '這道算式只有加減（同級運算），應該怎樣計算？',
            stepType: 'mc',
            stepChoices: [
              { value: 'lr', label: '由左至右計算' },
              { value: 'any', label: '哪一部分都可以' }
            ],
            stepAnswer: 'lr',
            afterHintHtml: '對！同級運算要由左至右計算，先計算 <strong>' + a + ' − ' + b + '</strong>。',
            explainHtml: '加減是同級運算，要由左至右計算：先計算 ' + a + ' − ' + b + '，再加 ' + c + '。'
          }
        }
      );
    }
    return GH.tfQ(
      'brackets',
      GH.lead('算式 ' + a + ' − ' + b + ' + ' + c + ' 可以先計算 ' + b + ' + ' + c + '。'),
      false
    );
  }

  function orderRule() {
    var GH = global.GH;
    return GH.choiceQ(
      'brackets',
      GH.lead('以下哪一個說法正確？'),
      'br',
      [
        { value: 'br', label: '有圓括號，要先計算括號裏面' },
        { value: 'lr', label: '有圓括號，都可以由左至右計算' },
        { value: 'add', label: '加法永遠最先計算' },
        { value: 'sub', label: '減法永遠最先計算' }
      ],
      {
        guide: {
          stepPromptHtml: '運算次序的第一條規則是甚麼？',
          stepType: 'mc',
          stepChoices: [
            { value: 'br', label: '先計算括號裏面' },
            { value: 'lr', label: '由左至右計算' }
          ],
          stepAnswer: 'br',
          afterHintHtml: '對！第一條規則就是：有括號，先計算括號裏面。',
          explainHtml: '運算次序：有括號先計算括號裏面；沒有括號先乘除、後加減；同級就由左至右。'
        }
      }
    );
  }

  function genEasy() {
    var U = global.U;
    var GH = global.GH;
    var kind = U.randInt(1, 7);
    if (kind === 2) return orderFirstBrackets('easy');
    if (kind === 3) return orderTFBrackets();
    if (kind === 4) return orderPickBrackets('easy');
    if (kind === 5) return wordCalc(wordScenarioEasy());
    if (kind === 6) return wordExpr(wordScenarioEasy());
    if (kind === 7) return wordWhat(wordScenarioEasy());
    var pattern = U.randInt(1, 3);
    var a, b, c, ans, exprText, innerText, innerVal, outerTpl, explain;

    if (pattern === 1) {
      // a - (b + c)
      b = U.randInt(12, 35);
      c = U.randInt(11, 35);
      innerVal = b + c;
      a = innerVal + U.randInt(10, 40);
      ans = a - innerVal;
      exprText = a + ' − (' + b + ' + ' + c + ')';
      innerText = b + ' + ' + c;
      outerTpl = a + ' − {x}';
      explain = '先算圓括號內 ' + b + ' + ' + c + ' = ' + innerVal + '，再算 ' + a + ' − ' + innerVal + ' = ' + ans;
    } else if (pattern === 2) {
      // (a + b) - c
      a = U.randInt(18, 55);
      b = U.randInt(15, 45);
      innerVal = a + b;
      c = U.randInt(10, innerVal - 8);
      ans = innerVal - c;
      exprText = '(' + a + ' + ' + b + ') − ' + c;
      innerText = a + ' + ' + b;
      outerTpl = '{x} − ' + c;
      explain = '先算圓括號內 ' + a + ' + ' + b + ' = ' + innerVal + '，再算 ' + innerVal + ' − ' + c + ' = ' + ans;
    } else {
      // a - (b - c)
      c = U.randInt(10, 28);
      b = c + U.randInt(12, 35);
      innerVal = b - c;
      a = innerVal + U.randInt(12, 45);
      ans = a - innerVal;
      exprText = a + ' − (' + b + ' − ' + c + ')';
      innerText = b + ' − ' + c;
      outerTpl = a + ' − {x}';
      explain = '先算圓括號內 ' + b + ' − ' + c + ' = ' + innerVal + '，再算 ' + a + ' − ' + innerVal + ' = ' + ans;
    }


    return GH.fillQ(
      'brackets',
      GH.lead('計算下列算式：') + GH.expr(exprText + ' = ?'),
      ans,
      {
        guide: makeGuideCalc(exprText, innerText, innerVal, outerTpl, ans, explain)
      }
    );
  }

  function genNormal() {
    var U = global.U;
    var GH = global.GH;
    var kind = U.randInt(1, 8);

    if (kind === 4) return orderLTR();
    if (kind === 5) return orderPickBrackets('normal');
    if (kind === 6) return wordCalc(wordScenarioNormal());
    if (kind === 7) return wordExpr(wordScenarioNormal());
    if (kind === 8) return wordWhat(wordScenarioNormal());

    if (kind === 1) {
      // 三位數 a - (b + c)
      var b = U.randInt(45, 180);
      var c = U.randInt(35, 160);
      var innerVal = b + c;
      var a = innerVal + U.randInt(40, 250);
      var ans = a - innerVal;
      var exprText = a + ' − (' + b + ' + ' + c + ')';
      return GH.fillQ(
        'brackets',
        GH.lead('計算下列算式：') + GH.expr(exprText + ' = ?'),
        ans,
        {
          guide: makeGuideCalc(
            exprText,
            b + ' + ' + c,
            innerVal,
            a + ' − {x}',
            ans,
            '先算圓括號內 ' + b + ' + ' + c + ' = ' + innerVal + '，再算 ' + a + ' − ' + innerVal + ' = ' + ans
          )
        }
      );
    }

    if (kind === 2) {
      // 三位數 a + (b - c)
      var c2 = U.randInt(45, 160);
      var b2 = c2 + U.randInt(35, 220);
      var innerVal2 = b2 - c2;
      var a2 = U.randInt(110, 380);
      var ans2 = a2 + innerVal2;
      var exprText2 = a2 + ' + (' + b2 + ' − ' + c2 + ')';
      return GH.fillQ(
        'brackets',
        GH.lead('計算下列算式：') + GH.expr(exprText2 + ' = ?'),
        ans2,
        {
          guide: makeGuideCalc(
            exprText2,
            b2 + ' − ' + c2,
            innerVal2,
            a2 + ' + {x}',
            ans2,
            '先算圓括號內 ' + b2 + ' − ' + c2 + ' = ' + innerVal2 + '，再算 ' + a2 + ' + ' + innerVal2 + ' = ' + ans2
          )
        }
      );
    }


    // 運算次序判斷（比較題）
    var x = U.randInt(60, 120);
    var y = U.randInt(15, 35);
    var z = U.randInt(10, 25);
    var leftVal = x - (y + z);
    var rightVal = (x - y) + z;
    var askSame = U.randInt(0, 1) === 1;
    if (askSame) {
      return GH.tfQ(
        'brackets',
        GH.lead('判斷下列兩條算式的結果是否相等：') +
        GH.expr(x + ' − (' + y + ' + ' + z + ')  和  ' + x + ' − ' + y + ' + ' + z),
        false,
        {
          guide: {
            stepPromptHtml: '左邊有圓括號，要先算 <strong>' + y + ' + ' + z + '</strong>。請問左邊 <strong>' + x + ' − (' + y + ' + ' + z + ')</strong> 的結果是多少？',
            stepType: 'fill',
            stepAnswer: leftVal,
            afterHintHtml: '左邊是 <strong>' + leftVal + '</strong>，而右邊沒有括號要由左至右算：' + x + ' − ' + y + ' + ' + z + ' = ' + rightVal + '，兩邊相等嗎？',
            explainHtml: '左邊 = ' + leftVal + '，右邊 = ' + rightVal + '，所以兩者不相等（選「錯」）。'
          }
        }
      );
    }

    return GH.choiceQ(
      'brackets',
      GH.lead('計算 <strong>' + x + ' − (' + y + ' + ' + z + ')</strong> 時，應該先算哪一個部分？'),
      'inner',
      [
        { value: 'inner', label: y + ' + ' + z },
        { value: 'left', label: x + ' − ' + y },
        { value: 'outer', label: x + ' + ' + z },
        { value: 'any', label: '由左至右隨意先算' }
      ],
      {
        guide: {
          stepPromptHtml: '看到算式中有圓括號 <strong>( )</strong> 時，規則是「先算括號內」還是「由左至右」？',
          stepType: 'mc',
          stepChoices: [
            { value: 'in', label: '先算圓括號內的部分' },
            { value: 'lr', label: '一律由左至右計算' }
          ],
          stepAnswer: 'in',
          afterHintHtml: '對了！要先算圓括號裏面，現在再選一次括號裏面的算式吧！',
          explainHtml: '有圓括號時必須先算括號內的 ' + y + ' + ' + z + '。'
        }
      }
    );
  }

  function genHard() {
    var U = global.U;
    var GH = global.GH;
    var kind = U.randInt(1, 6);
    if (kind === 2) return orderFirstBrackets('hard');
    if (kind === 3) return orderRule();
    if (kind === 4) return wordCalc(wordScenarioHard());
    if (kind === 5) return wordExpr(wordScenarioHard());
    if (kind === 6) return wordWhat(wordScenarioHard());

    // kind 1: 四位數以內三數括號運算
    var b = U.randInt(125, 420);
    var c = U.randInt(115, 380);
    var innerVal = b + c;
    var a = innerVal + U.randInt(150, 650);
    if (a > 2500) a = innerVal + 320;
    var ans = a - innerVal;
    var exprText = a + ' − (' + b + ' + ' + c + ')';
    return GH.fillQ(
      'brackets',
      GH.lead('計算下列算式：') + GH.expr(exprText + ' = ?'),
      ans,
      {
        guide: makeGuideCalc(
          exprText,
          b + ' + ' + c,
          innerVal,
          a + ' − {x}',
          ans,
          '先算圓括號內 ' + b + ' + ' + c + ' = ' + innerVal + '，再算 ' + a + ' − ' + innerVal + ' = ' + ans
        )
      }
    );
  }


  function genExpert() {
    var U = global.U;
    var GH = global.GH;
    var kind = U.randInt(1, 3);
    if (kind === 1) {
      // 四位數以內、較大數字括號運算（兩種形式）
      var form = U.randInt(1, 2);
      var a, b, c, innerVal, ans, exprText, innerText, outerTpl, explain;
      if (form === 1) {
        b = U.randInt(400, 1400); c = U.randInt(350, 1200);
        innerVal = b + c; a = innerVal + U.randInt(400, 1800);
        if (a > 9999) a = innerVal + 900;
        ans = a - innerVal;
        exprText = a + ' − (' + b + ' + ' + c + ')';
        innerText = b + ' + ' + c; outerTpl = a + ' − {x}';
        explain = '先算圓括號內 ' + b + ' + ' + c + ' = ' + innerVal + '，再算 ' + a + ' − ' + innerVal + ' = ' + ans;
      } else {
        c = U.randInt(300, 900); b = c + U.randInt(400, 1400);
        innerVal = b - c; a = innerVal + U.randInt(400, 1800);
        if (a > 9999) a = innerVal + 900;
        ans = a - innerVal;
        exprText = a + ' − (' + b + ' − ' + c + ')';
        innerText = b + ' − ' + c; outerTpl = a + ' − {x}';
        explain = '先算圓括號內 ' + b + ' − ' + c + ' = ' + innerVal + '，再算 ' + a + ' − ' + innerVal + ' = ' + ans;
      }
      return GH.fillQ('brackets', GH.lead('計算下列算式（專家）：') + GH.expr(exprText + ' = ?'), ans,
        { guide: makeGuideCalc(exprText, innerText, innerVal, outerTpl, ans, explain) });
    }
    if (kind === 2) {
      // 括號入面求未知數：(a + ?) − c = ans
      var a2 = U.randInt(120, 480);
      var b2 = U.randInt(60, 320);
      var c2 = U.randInt(40, 200);
      var inner2 = a2 + b2;
      var ans2 = inner2 - c2;
      var expr2 = '(' + a2 + ' + ？) − ' + c2 + ' = ' + ans2;
      return GH.fillQ('brackets',
        GH.lead('求括號裏面的未知數（專家）：') + GH.expr(expr2) +
        GH.hint('先想一想括號裏面一共是多少，再減去已知的數。'),
        b2, { placeholder: '輸入未知數' });
    }
    // 應用題：挑戰級情境（數字已是三位數，專家版再加長條模型拆解）
    return wordCalc(wordScenarioHard());
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenBrackets = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);
