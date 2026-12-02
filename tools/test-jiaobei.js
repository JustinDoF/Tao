/* 圣杯自检：杯相表、概率、连圣规则、判读与课录文本 */
global.window = global;
require('../js/jiaobei-data.js');
require('../js/jiaobei.js');

const D = global.JiaobeiData;
const J = global.Jiaobei;

let pass = 0, fail = 0;
const fails = [];
function ok(c, label, extra) {
  if (c) pass++; else { fail++; fails.push(label + (extra ? ' → ' + extra : '')); }
}
function sec(t) { console.log('\n=== ' + t + ' ==='); }

/* ---------- 杯相表 ---------- */
sec('杯相表逐项核对');
const EXPECT = [
  ['yang', 'yang', 'xiao', '阳阳', '两阳朝上'],
  ['yang', 'yin',  'sheng', '阳阴', '一阳一阴'],
  ['yin',  'yang', 'sheng', '阴阳', '一阴一阳'],
  ['yin',  'yin',  'yin', '阴阴', '两阴朝上']
];
ok(D.combos.length === 4, '恰有四种杯相', D.combos.length);
EXPECT.forEach(([l, r, type, label, face]) => {
  const c = D.comboOf(l, r);
  ok(c && c.type === type && c.label === label && c.face === face,
    D.sides[l].name + '+' + D.sides[r].name + ' → ' + D.types[type].name,
    c ? c.type + '/' + c.label : 'null');
});
ok(D.sides.yang.shape === '平' && D.sides.yin.shape === '凸', '平面为阳、凸面为阴');
ok(D.rule.target === 3, '以连三圣为准', D.rule.target);
const probSum = D.rule.probability.sheng + D.rule.probability.xiao + D.rule.probability.yin;
ok(Math.abs(probSum - 1) < 1e-9, '理想概率合计 1', probSum);
ok(D.rule.probability.sheng === 0.5 && D.rule.probability.xiao === 0.25
  && D.rule.probability.yin === 0.25, '圣 1/2、笑 1/4、阴 1/4');
ok(Object.keys(D.types).every(k => D.types[k].name && D.types[k].mark
  && D.types[k].cls && D.types[k].advice), '三类杯相均有名称、标记、样式与建议');
ok(Object.keys(D.verdicts).every(k => D.verdicts[k].label
  && D.verdicts[k].lines.length && D.verdicts[k].advice), '六种判读均有文案');

/* ---------- 生成一杯 ---------- */
sec('掷杯生成与可注入随机');
const sheng = J.makeThrow('yang', 'yin');
const xiao = J.makeThrow('yang', 'yang');
const yinThrow = J.makeThrow('yin', 'yin');
ok(sheng.type === 'sheng' && sheng.mark === '圣' && sheng.combo === 'yang|yin', '一阴一阳生成圣杯');
ok(xiao.type === 'xiao' && xiao.mark === '笑', '两阳生成笑杯');
ok(yinThrow.type === 'yin' && yinThrow.mark === '阴', '两阴生成阴杯');
ok(J.makeThrow('yin', 'yang').type === 'sheng', '阴阳次序亦为圣杯');
ok(J.makeThrow('x', 'y') === null, '非法杯面返回 null');

// 0.1 < 0.5 取阳，0.9 >= 0.5 取阴
const seq = [0.1, 0.9, 0.9, 0.1, 0.1, 0.9];
let i = 0;
let s2 = J.newSession();
for (let n = 0; n < 3; n++) s2 = J.advance(s2, J.toss(() => seq[i++]));
ok(i === 6, '三杯恰好用六个随机数', i);
ok(s2.rounds.length === 3 && s2.done && s2.verdict === 'confirmed', '注入序列得到连三圣');
ok(J.basisOf(s2) === '圣/圣/圣 · 连3圣 · 共3杯', '课录摘要正确', J.basisOf(s2));

/* ---------- 概率分布 ---------- */
sec('十万次随机分布');
const dist = { sheng: 0, xiao: 0, yin: 0 };
for (let n = 0; n < 100000; n++) dist[J.toss().type]++;
const rates = {
  sheng: dist.sheng / 100000,
  xiao: dist.xiao / 100000,
  yin: dist.yin / 100000
};
console.log(`  圣 ${(rates.sheng * 100).toFixed(2)}%　笑 ${(rates.xiao * 100).toFixed(2)}%　阴 ${(rates.yin * 100).toFixed(2)}%`);
ok(Math.abs(rates.sheng - 0.5) < 0.01, '圣杯接近 1/2', rates.sheng);
ok(Math.abs(rates.xiao - 0.25) < 0.01, '笑杯接近 1/4', rates.xiao);
ok(Math.abs(rates.yin - 0.25) < 0.01, '阴杯接近 1/4', rates.yin);

/* ---------- 连圣规则 ---------- */
sec('连圣、归零与成局');
let s = J.newSession();
ok(s.rounds.length === 0 && s.streak === 0 && !s.done, '新局为空');
ok(J.summarize(s).key === 'empty', '空局判读为静待一问');

s = J.advance(s, sheng);
ok(s.streak === 1 && s.verdict === 'sheng1' && !s.done, '一圣未成局');
s = J.advance(s, sheng);
ok(s.streak === 2 && s.verdict === 'sheng2' && !s.done, '二圣未成局');

const before = s;
s = J.advance(s, xiao);
ok(before.rounds.length === 2 && before.streak === 2, 'advance 不修改原对象');
ok(s.streak === 0 && s.verdict === 'xiao' && s.counts.xiao === 1, '笑杯归零并改判');
ok(s.best === 2, '最佳连圣保留为 2', s.best);

s = J.advance(s, sheng);
s = J.advance(s, sheng);
s = J.advance(s, sheng);
ok(s.done && s.streak === 3 && s.verdict === 'confirmed', '中断后再连三圣成局');
ok(s.rounds.length === 6 && s.counts.sheng === 5, '六杯中五圣一笑', s.counts.sheng);
ok(J.summarize(s).key === 'confirmed', '成局判读为三圣应允');
const frozen = J.advance(s, yinThrow);
ok(frozen === s && s.rounds.length === 6, '成局后不再接受新杯');

let s3 = J.newSession();
s3 = J.advance(s3, sheng);
s3 = J.advance(s3, yinThrow);
ok(s3.streak === 0 && s3.verdict === 'yin' && s3.counts.yin === 1, '阴杯归零并改判');
ok(J.summarize(s3).label === '阴杯 · 不允', '阴杯判读文本正确');

/* ---------- 课录复现 ---------- */
sec('课录文本');
const text = J.copyText(s2, '下周面谈可否成事', 1700000000000);
ok(text.indexOf('三圣 · 应允') >= 0, '文本含结论');
ok(text.indexOf('所问：下周面谈可否成事') >= 0, '文本含所问');
ok(text.indexOf('第1杯：阳面 / 阴面 → 圣杯') >= 0, '文本可逐杯复现');
ok(text.indexOf('连圣：3 / 3') >= 0, '文本含连圣数');
ok(J.copyText(J.newSession(), '').indexOf('未掷杯') < 0, '空局文本不报错');

console.log('\n' + '='.repeat(46));
console.log(`通过 ${pass}　失败 ${fail}`);
if (fail) fails.forEach(f => console.log('  ✗ ' + f));
process.exit(fail ? 1 : 0);
