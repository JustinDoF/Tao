/* ==========================================================
   jiaobei-data.js — 圣杯（掷筊）杯相与判读表
   一副两片：平面为阳，凸面为阴。
   一阴一阳为圣杯；两阳为笑杯；两阴为阴杯。
   ========================================================== */
(function (global) {
  'use strict';

  var SIDES = {
    yang: {
      key: 'yang',
      name: '阳面',
      short: '阳',
      shape: '平',
      desc: '平坦的一面朝上'
    },
    yin: {
      key: 'yin',
      name: '阴面',
      short: '阴',
      shape: '凸',
      desc: '凸起的一面朝上'
    }
  };

  var TYPES = {
    sheng: {
      key: 'sheng',
      name: '圣杯',
      alias: '允杯 · 有杯 · 圣筊',
      mark: '圣',
      cls: 'luck-ji',
      plain: '一阴一阳，表示所问之事得到应允。',
      detail: '两片筊杯一片阳面朝上、一片阴面朝上，是为圣杯。民间以此表示神意许可，此事可行。',
      advice: '得一圣只是起意；通行做法须连得三圣，才算明确应允。中途出现笑杯或阴杯，连圣数重新计。'
    },
    xiao: {
      key: 'xiao',
      name: '笑杯',
      alias: '笑筊 · 无定杯',
      mark: '笑',
      cls: 'luck-ji2',
      plain: '两阳朝上，表示未置可否、主意未定。',
      detail: '两片都是平坦的阳面朝上，是为笑杯。多解作所问说得不清楚、机缘未到，或所问之事尚有变数。',
      advice: '把问题收窄成一件具体的事，再问一次。笑杯之后，连圣数归零。'
    },
    yin: {
      key: 'yin',
      name: '阴杯',
      alias: '怒杯 · 无杯 · 伏杯',
      mark: '阴',
      cls: 'luck-xiong',
      plain: '两阴朝上，表示不予应允。',
      detail: '两片都是凸起的阴面朝上，是为阴杯，也有称怒杯、无杯、伏杯。多解作此事不可行、不宜强求。',
      advice: '此事暂缓，不必紧接着再掷。若确需再问，宜隔日静心另问；阴杯之后，连圣数归零。'
    }
  };

  /* 四种物理杯相，按左杯|右杯建表 */
  var COMBOS = [
    { key: 'yang|yang', left: 'yang', right: 'yang', type: 'xiao', label: '阳阳', face: '两阳朝上' },
    { key: 'yang|yin',  left: 'yang', right: 'yin',  type: 'sheng', label: '阳阴', face: '一阳一阴' },
    { key: 'yin|yang',  left: 'yin',  right: 'yang', type: 'sheng', label: '阴阳', face: '一阴一阳' },
    { key: 'yin|yin',   left: 'yin',  right: 'yin',  type: 'yin', label: '阴阴', face: '两阴朝上' }
  ];
  var COMBO_MAP = {};
  COMBOS.forEach(function (c) { COMBO_MAP[c.key] = c; });

  function comboOf(left, right) {
    return COMBO_MAP[left + '|' + right] || null;
  }

  /* 一卦的判读，按当前连续圣杯数与最后一杯决定 */
  var VERDICTS = {
    empty: {
      key: 'empty',
      label: '静待一问',
      cls: '',
      lines: ['心中只存一件事，问得越具体越好。'],
      advice: '按下「摇杯」，或用手机摇一摇。'
    },
    confirmed: {
      key: 'confirmed',
      label: '三圣 · 应允',
      cls: 'luck-ji',
      lines: [
        '连续三次掷出圣杯，所问之事得到明确应允。',
        '三圣是通行确认标准：一圣为起意，二圣为再确认，三圣才算定论。',
        '此前若出现笑杯或阴杯，均以最后这串连三圣为准。'
      ],
      advice: '可以着手去做，但仍要量力而行；应允不等于万事无忧，只表示此事可行。'
    },
    sheng1: {
      key: 'sheng1',
      label: '一圣 · 再问',
      cls: 'luck-ji2',
      lines: [
        '得一杯圣杯，有初步应允之意，但还没有成定论。',
        '按同一问题再摇一次；若下一杯不是圣杯，连圣数要重新计。'
      ],
      advice: '心中守住原先那一问，不要中途换题。'
    },
    sheng2: {
      key: 'sheng2',
      label: '二圣 · 再问',
      cls: 'luck-ji2',
      lines: [
        '已连得两杯圣杯，应允之意更明，但还差最后一圣。',
        '再得一圣即可成「三圣」；若中途出笑杯或阴杯，则从头再计。'
      ],
      advice: '屏气凝神，仍是同一件事，再摇一杯。'
    },
    xiao: {
      key: 'xiao',
      label: '笑杯 · 未定',
      cls: 'luck-ji2',
      lines: [
        '两阳朝上，得笑杯：神意未定，或问题说得不够清楚。',
        '笑杯不是准许也不是否决，连圣数到此归零。'
      ],
      advice: '把所问的事说得更具体，一次只问一件，再摇一杯。'
    },
    yin: {
      key: 'yin',
      label: '阴杯 · 不允',
      cls: 'luck-xiong',
      lines: [
        '两阴朝上，得阴杯：此事眼下不予应允。',
        '阴杯表示不可行、不宜强求；连圣数到此归零。'
      ],
      advice: '暂缓此事。若确需再问，隔日静心另问，不要连环追问。'
    }
  };

  var RULE = {
    target: 3,
    text: '以连续三次圣杯为准；笑杯或阴杯出现，连圣数归零。',
    // 理想条件下每片阴阳各半：圣 2/4，笑 1/4，阴 1/4
    probability: { sheng: 0.5, xiao: 0.25, yin: 0.25 }
  };

  global.JiaobeiData = {
    sides: SIDES,
    types: TYPES,
    combos: COMBOS,
    verdicts: VERDICTS,
    rule: RULE,
    comboOf: comboOf
  };

})(window);
