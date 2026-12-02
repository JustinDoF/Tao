/* ==========================================================
   jiaobei.js — 圣杯起杯、连圣判定、判读汇总
   纯算法，不碰 DOM；可在 Node 自检中直接调用。
   ========================================================== */
(function (global) {
  'use strict';

  var D = global.JiaobeiData;

  function side(v) {
    return v === 'yin' ? 'yin' : 'yang';
  }

  /** 由左右杯面生成一杯结果 */
  function makeThrow(left, right) {
    if (!D.sides[left] || !D.sides[right]) return null;
    var l = left, r = right;
    var combo = D.comboOf(l, r);
    if (!combo) return null;
    var type = D.types[combo.type];
    return {
      left: l,
      right: r,
      combo: combo.key,
      comboLabel: combo.label,
      face: combo.face,
      type: combo.type,
      typeName: type.name,
      mark: type.mark
    };
  }

  /** 掷一杯。可注入 rng 便于测试；默认 Math.random。 */
  function toss(rng) {
    var f = typeof rng === 'function' ? rng : Math.random;
    return makeThrow(f() < 0.5 ? 'yang' : 'yin', f() < 0.5 ? 'yang' : 'yin');
  }

  function newSession() {
    return {
      rounds: [],
      streak: 0,
      best: 0,
      done: false,
      verdict: 'empty',
      counts: { sheng: 0, xiao: 0, yin: 0 }
    };
  }

  /**
   * 把一杯结果并入课局，返回新对象（不改原对象）。
   * 规则：圣杯累加连圣；笑杯/阴杯归零；连满三圣即成局。
   */
  function advance(session, one) {
    var s = session || newSession();
    if (s.done || !one || !D.types[one.type]) return s;

    var rounds = (s.rounds || []).slice();
    rounds.push(one);

    var streak = one.type === 'sheng' ? (s.streak || 0) + 1 : 0;
    var counts = {
      sheng: (s.counts ? s.counts.sheng : 0) + (one.type === 'sheng' ? 1 : 0),
      xiao: (s.counts ? s.counts.xiao : 0) + (one.type === 'xiao' ? 1 : 0),
      yin: (s.counts ? s.counts.yin : 0) + (one.type === 'yin' ? 1 : 0)
    };
    var done = streak >= D.rule.target;
    var verdict = done ? 'confirmed' : (one.type === 'sheng' ? 'sheng' + streak : one.type);

    return {
      rounds: rounds,
      streak: streak,
      best: Math.max(s.best || 0, streak),
      done: done,
      verdict: verdict,
      counts: counts
    };
  }

  /** 取当前课局的白话判读 */
  function summarize(session) {
    if (!session || !session.rounds || !session.rounds.length) return D.verdicts.empty;
    return D.verdicts[session.verdict] || D.verdicts.empty;
  }

  /** 课录摘要：圣/圣/圣 · 连3圣 */
  function basisOf(session) {
    var s = session || newSession();
    if (!s.rounds || !s.rounds.length) return '未掷杯';
    var marks = s.rounds.map(function (t) { return t.mark || D.types[t.type].mark; }).join('/');
    return marks + ' · 连' + (s.streak || 0) + '圣 · 共' + s.rounds.length + '杯';
  }

  /** 复制用纯文本 */
  function copyText(session, question, ts) {
    var s = session || newSession();
    var v = summarize(s);
    var lines = [];
    lines.push('【圣杯 · 掷筊】' + v.label);
    if (question) lines.push('所问：' + question);
    s.rounds.forEach(function (t, i) {
      lines.push('第' + (i + 1) + '杯：' + D.sides[t.left].name + ' / ' + D.sides[t.right].name
        + ' → ' + t.typeName + '（' + t.comboLabel + '）');
    });
    lines.push('连圣：' + (s.streak || 0) + ' / ' + D.rule.target);
    lines.push(v.lines.join(' '));
    lines.push(v.advice);
    if (ts) lines.push('记时：' + new Date(ts).toLocaleString('zh-CN'));
    lines.push('—— 掐指神通 · 圣杯');
    return lines.join('\n');
  }

  global.Jiaobei = {
    side: side,
    makeThrow: makeThrow,
    toss: toss,
    newSession: newSession,
    advance: advance,
    summarize: summarize,
    basisOf: basisOf,
    copyText: copyText
  };

})(window);
