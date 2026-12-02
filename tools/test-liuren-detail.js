/* 就事细读自检：分类、取象表完整、起承转合、渲染文本 */
global.window = global;
require('../js/data.js');
require('../js/engine.js');
require('../js/liuren-detail-data.js');
require('../js/liuren-detail.js');

const D = global.LiurenDetailData;
const L = global.LiurenDetail;
const R = global.LiuRen;
const P = global.LiuRenData.palaces;

let pass = 0, fail = 0;
const fails = [];
function ok(c, label, extra) {
  if (c) pass++; else { fail++; fails.push(label + (extra ? ' → ' + extra : '')); }
}
function sec(t) { console.log('\n=== ' + t + ' ==='); }

/* ---------- 数据表完整性 ---------- */
sec('取象表逐项核对');
ok(D.order.length === 6, '六宫顺序完整', D.order.length);
ok(D.cats.length === 9, '九类问事', D.cats.length);
D.cats.forEach(function (cat) {
  ok(!!cat.key && !!cat.name && !!cat.label, cat.key + ' 基本信息齐备');
  ok(!!cat.flow && ['up', 'down', 'good', 'bad', 'flat'].every(k => !!cat.flow[k]), cat.key + ' 五种起承转合齐备');
  D.order.forEach(function (pk) {
    var p = cat.palaces[pk];
    ok(p && !!p.image && !!p.mind && Array.isArray(p.picks) && p.picks.length >= 3
      && !!p.avoid && !!p.action,
      cat.key + '/' + pk + ' 取象、心理、建议、避忌、做法齐备',
      p ? Object.keys(p).join(',') : 'null');
  });
});
ok(D.byKey('nope').key === 'general', '未知类别回落到通用');
ok(D.byKey('eat').key === 'eat', '按 key 取类正确');
ok(D.flow === D.byKey('general').flow, '通用类共享默认起承转合');

/* ---------- 问事分类 ---------- */
sec('问事分类');
const CLASSIFY = [
  ['许丹璇今晚想吃什么', 'eat'],
  ['晚饭吃什么好', 'eat'],
  ['点外卖，想吃点辣的', 'eat'],
  ['她喜欢我吗', 'love'],
  ['表白能成吗', 'love'],
  ['明天面试能过吗', 'work'],
  ['考研能上岸吗', 'work'],
  ['这笔投资能赚钱吗', 'money'],
  ['明天出差顺利吗', 'travel'],
  ['身体检查有没有问题', 'health'],
  ['钥匙丢在哪里了', 'lost'],
  ['和他吵架后怎么和解', 'social'],
  ['明天去面试？', 'work'],
  ['', 'general'],
  ['随便问问', 'general']
];
CLASSIFY.forEach(([q, want]) => {
  const got = L.detect(q);
  ok(got === want, '分类「' + q + '」→ ' + want, got);
});
ok(L.categories().length === 9, '对外暴露九类');

/* ---------- 起承转合模板 ---------- */
sec('起承转合判定');
const lv = k => P.filter(p => p.key === k)[0].luck.level;
ok(L.flowKey(P[3], P[0]) === 'up', '赤口(-3)→大安(4) 为 up', L.flowKey(P[3], P[0]));
ok(L.flowKey(P[2], P[5]) === 'down', '速喜(3)→空亡(-4) 为 down', L.flowKey(P[2], P[5]));
ok(L.flowKey(P[4], P[0]) === 'good', '小吉(4)→大安(4) 为 good', L.flowKey(P[4], P[0]));
ok(L.flowKey(P[3], P[5]) === 'bad', '赤口→空亡 为 bad', L.flowKey(P[3], P[5]));
ok(L.flowKey(P[1], P[1]) === 'flat', '留连→留连 为 flat', L.flowKey(P[1], P[1]));

/* ---------- 细读生成 ---------- */
sec('细读生成');
// 还原用户示例：月10 日19 时10 → 天时赤口、地利赤口、人和大安
const r = R.castByTime(10, 19, 10);
ok(r.stops[0].palace.key === 'chikou' && r.stops[2].palace.key === 'daan',
  '示例起课：赤口 → 大安', r.stops.map(s => s.palace.name).join('→'));

const detail = L.interpret(r, '许丹璇今晚想吃什么');
ok(detail.key === 'eat' && detail.catName === '饮食', '识别为饮食类', detail.key);
ok(detail.hasQuestion && detail.question.indexOf('许丹璇') >= 0, '保留所问原文');
ok(detail.steps.length === 3, '逐宫三条', detail.steps.length);
ok(detail.steps[0].name === '赤口' && detail.steps[2].name === '大安', '逐宫次序正确');
ok(detail.steps[0].label === '天时' && detail.steps[2].label === '人和', '逐宫标签正确');
ok(detail.steps[0].image.indexOf('挑剔') >= 0, '赤口取象含「挑剔」');
ok(detail.steps[2].image.indexOf('家常') >= 0, '大安取象含「家常」');
ok(detail.flowKey === 'up', '判为起难后易');
ok(detail.summary.indexOf('挑三拣四') >= 0 && detail.summary.indexOf('家常') >= 0,
  '综合取象含起头与落宫', detail.summary);
ok(detail.summary.indexOf('{') < 0, '综合取象无未替换占位符', detail.summary);
ok(detail.picks.join('').indexOf('炖汤') >= 0, '建议含炖汤');
ok(detail.avoid.indexOf('重油重辣') >= 0, '避忌含重油重辣');
ok(detail.action.indexOf('两三个') >= 0, '做法含「两三个」选项');
ok(detail.note.indexOf('娱乐参考') >= 0, '附免责声明');

const txt = L.toText(detail);
ok(txt.indexOf('【就事细读 · 吃什么】') === 0, '复制文本标题');
ok(txt.indexOf('所问：许丹璇今晚想吃什么') >= 0, '复制文本含所问');
ok(txt.indexOf('综合：') >= 0 && txt.indexOf('建议：') >= 0 && txt.indexOf('避忌：') >= 0, '复制文本结构完整');
ok(txt.split('\n').length >= 9, '复制文本行数充足', txt.split('\n').length);

/* 每类 × 每宫都能生成无占位符的细读 */
let combos = 0;
D.cats.forEach(function (cat) {
  D.order.forEach(function (pk, idx) {
    const lastP = P.filter(p => p.key === pk)[0];
    const firstP = P[(idx + 2) % 6];
    const fake = { stops: [
      { palace: firstP, meta: { label: '天时' } },
      { palace: lastP, meta: { label: '人和' } }
    ], main: lastP };
    const d = L.interpret(fake, cat.key === 'general' ? '' : cat.hints[0]);
    combos++;
    if (d.summary.indexOf('{') >= 0 || !d.picks.length || !d.avoid || !d.action) {
      ok(false, cat.key + '/' + pk + ' 细读完整');
    }
  });
});
ok(combos === 54, '九类 × 六宫全部生成', combos);
ok(fail === 0, '全部组合无缺口');

/* 未填所问走通用 */
const d0 = L.interpret(r, '');
ok(d0.key === 'general' && !d0.hasQuestion, '未填所问用通用取象');
ok(d0.summary.indexOf('{') < 0, '通用细读无占位符');

console.log('\n通过 ' + pass + ' / ' + (pass + fail));
if (fails.length) {
  console.log('\n失败项：');
  fails.forEach(f => console.log('  - ' + f));
}
process.exit(fail ? 1 : 0);
