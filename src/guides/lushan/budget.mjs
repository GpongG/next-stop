export const BUDGET = {
  title: '两个人要花多少',
  desc: '2 人庐山元旦预算：人数、住宿、往返火车票滑块可调，门票、索道、观光车、餐饮实时合计。',
  lead: '按 2 人、山上 1 晚算。人数、住宿和往返火车票都能拖，合计实时变。',
  pax: { label: '人数', sub: '1.2 米以下免票', min: 1, max: 6, def: 2 },
  nights: 1,
  days: 2,
  roomPax: 2,
  totalCap: '两天 1 晚 · 合计',
  items: [
    { id: 'ticket', kind: 'fixed', unit: 'pax', amount: 160 },
    { id: 'hotel', kind: 'slider', label: '住宿', sub: '每晚 1 间', aria: '住宿每晚价格', unit: 'room-night', min: 50, max: 500, step: 10, def: 200 },
    { id: 'go', kind: 'slider', label: '大交通 · 去程', sub: '每人', aria: '去程火车票，每人', unit: 'pax', min: 0, max: 600, step: 10, def: 300 },
    { id: 'back', kind: 'slider', label: '大交通 · 返程', sub: '每人', aria: '返程火车票，每人', unit: 'pax', min: 0, max: 600, step: 10, def: 300 },
    {
      id: 'transport', kind: 'option', label: '交通方式', unit: 'pax',
      items: [
        { label: '索道 + 山上车 · 190', value: 190, def: true },
        { label: '观光车上下山 · 90', value: 90 }
      ]
    },
    {
      id: 'cable', kind: 'option', label: '三叠泉缆车', unit: 'pax',
      items: [
        { label: '不坐三叠泉缆车', value: 0, def: true },
        { label: '加三叠泉缆车 · 80', value: 80 }
      ]
    },
    { id: 'meal', kind: 'fixed', unit: 'pax-day', amount: 100 }
  ],
  lines: [
    { label: '门票', sum: ['ticket'] },
    { label: '大交通', sum: ['go', 'back'] },
    { label: '山上交通', sum: ['transport'] },
    { label: '缆车', sum: ['cable'] },
    { label: '住宿', sum: ['hotel'] },
    { label: '餐饮', sum: ['meal'] }
  ],
  hint: '门票 160/人、住宿按间（1 晚）、餐饮 100/人/天 × 2 天；大交通 = 往返火车票，按每人拖。都是估算，以实际购票为准；拖动结果只存在你的手机里。'
};
