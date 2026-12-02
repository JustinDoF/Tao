/* ==========================================================
   liuren-detail.js — 就事细读：按所问之事生成小六壬取象解读
   输入起课结果 + 所问，输出结构化细读（分类 / 逐宫取象 / 综合 / 建议）
   取象为象征推演，非传统固定签文，仅供参详。
   ========================================================== */
(function (global) {
  'use strict';

  var D = global.LiurenDetailData;

  /** 从问题里判断问事类别；命中词越长权重越高，同分取表中靠前者 */
  function detect(question) {
    var q = String(question || '').trim();
    if (!q) return 'general';

    var best = null, bestScore = 0;
    D.cats.forEach(function (cat) {
      if (!cat.hints || !cat.hints.length) return;
      var score = 0;
      cat.hints.forEach(function (h) {
        if (q.indexOf(h) >= 0) score += h.length * 10 + 1;
      });
      // 「想吃什么」「吃什么」同时命中时， Eat 已足够高；此项仅避免单词误伤
      if (q.indexOf(cat.name) >= 0) score += 6;
      if (score > bestScore) { bestScore = score; best = cat; }
    });
    return best ? best.key : 'general';
  }

  /** 由首尾吉凶定起承转合模板 */
  function flowKey(first, last) {
    var s = first.luck.level, e = last.luck.level;
    if (e >= 3 && s < 0) return 'up';
    if (e < 0 && s >= 3) return 'down';
    if (e >= 3) return 'good';
    // 首末同宫，始终停留在一处，按「平」而非「凶」处理
    if (first.key === last.key) return 'flat';
    if (e < 0) return 'bad';
    return 'flat';
  }

  function brief(text) {
    var s = String(text || '');
    var i = s.indexOf('。');
    return (i > 0 ? s.slice(0, i) : s).replace(/[；;]/g, '，') + '。';
  }

  var DEFAULT_NOTE = '占卜仅娱乐参考，不作定论。取象为象征推演，非传统固定签文，仅供参详与自省。';

  /**
   * 生成细读
   * @param res  R.castFromCounts 的结果（需含 stops / main）
   * @param question 所问
   */
  function interpret(res, question) {
    var q = String(question || '').trim();
    var key = detect(q);
    var cat = D.byKey(key);
    var stops = res.stops || [];
    var first = stops[0] ? stops[0].palace : res.main;
    var last = res.main;
    var f = cat.palaces[first.key] || D.byKey('general').palaces[first.key];
    var l = cat.palaces[last.key] || D.byKey('general').palaces[last.key];
    var fk = flowKey(first, last);
    var tpl = (cat.flow && cat.flow[fk]) || D.flow[fk] || D.flow.flat;

    var summary = tpl
      .replace(/\{起名\}/g, first.name)
      .replace(/\{终名\}/g, last.name)
      .replace(/\{终象\}/g, brief(l.image).replace(/。$/, ''));

    var steps = stops.map(function (st, i) {
      var p = st.palace;
      var item = cat.palaces[p.key] || D.byKey('general').palaces[p.key];
      return {
        label: st.meta.label,
        name: p.name,
        element: p.wuxing,
        luck: p.luck.label,
        image: item.image,
        mind: item.mind,
        isFirst: i === 0,
        isLast: i === stops.length - 1
      };
    });

    return {
      key: key,
      catName: cat.name,
      catLabel: cat.label,
      question: q,
      hasQuestion: !!q,
      steps: steps,
      first: { name: first.name, element: first.wuxing, mind: f.mind },
      last: { name: last.name, element: last.wuxing, mind: l.mind },
      flowKey: fk,
      summary: summary,
      picks: l.picks.slice(),
      avoid: l.avoid,
      action: l.action,
      note: cat.disclaimerOverride || DEFAULT_NOTE
    };
  }

  /** 复制用的纯文本 */
  function toText(detail) {
    var lines = ['【就事细读 · ' + detail.catLabel + '】'];
    if (detail.question) lines.push('所问：' + detail.question);
    else lines.push('（未填所问，按通用取象）');
    detail.steps.forEach(function (s) {
      lines.push(s.label + '「' + s.name + '」（属' + s.element + '·' + s.luck + '）：' + s.image);
    });
    lines.push('综合：' + detail.summary);
    lines.push('建议：' + detail.picks.join('；'));
    lines.push('避忌：' + detail.avoid);
    lines.push('做法：' + detail.action);
    lines.push(detail.note);
    return lines.join('\n');
  }

  global.LiurenDetail = {
    detect: detect,
    interpret: interpret,
    toText: toText,
    flowKey: flowKey,
    categories: function () { return D.cats.map(function (c) { return c.key; }); }
  };

})(window);
