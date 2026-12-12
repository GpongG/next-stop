export const BUDGET = {
  title: '500 一个人够不够',
  desc: '2 人惠州元旦预算：自驾按车、高铁按人切换，住宿可拖，门票、索道、租车实时合计，人均 500 上限。',
  lead: '按 2 人、惠城住 1 晚算。自驾按车摊、高铁按人，人数、住宿和三个开关都能改，合计实时变。',
  pax: { label: '人数', sub: '1.3 米以下免票', min: 1, max: 6, def: 2 },
  nights: 1,
  days: 2,
  roomPax: 2,
  cap: 500,
  totalCap: '两天 1 晚 · 合计',
  items: [
    { id: 'ticket', kind: 'fixed', unit: 'pax', amount: 43 },
    {
      id: 'mode', kind: 'option', label: '怎么去',
      items: [
        { label: '自驾 · 约 300/车', value: 300, unit: 'car', def: true },
        { label: '高铁 + 城际公交 · 约 180/人', value: 180, unit: 'pax' }
      ]
    },
    {
      id: 'cable', kind: 'option', label: '罗浮山索道', unit: 'pax',
      items: [
        { label: '徒步上下山 · 0', value: 0, def: true },
        { label: '索道往返 · 约 130', value: 130 }
      ]
    },
    {
      id: 'bike', kind: 'option', label: '红花湖绿道', unit: 'pax',
      items: [
        { label: '徒步主坝段 · 0', value: 0, def: true },
        { label: '租车 1.5 小时 · 约 40', value: 40 }
      ]
    },
    { id: 'hotel', kind: 'slider', label: '住宿', sub: '每晚 1 间', aria: '住宿每晚价格', unit: 'room-night', min: 50, max: 500, step: 10, def: 180 },
    { id: 'meal', kind: 'fixed', unit: 'pax-day', amount: 80 }
  ],
  lines: [
    { label: '门票', sum: ['ticket'] },
    { label: '交通', sum: ['mode'] },
    { label: '索道', sum: ['cable'] },
    { label: '租车', sum: ['bike'] },
    { label: '住宿', sum: ['hotel'] },
    { label: '餐饮', sum: ['meal'] }
  ],
  hint: '门票 43/人（原价 54，元旦 8 折）。自驾 = 深圳→罗浮山约 115 + 罗浮山→惠城约 65 + 惠城→深圳约 95 的油费过路费，加停车约 20，合计约 300/车，3 个人摊最省。高铁 = 往返车票约 100 + 罗浮山往返约 62 + 市内公交约 12，合计约 180/人，另可能花罗浮山寄存行李 15–20 元/件。住宿按间（1 晚），餐饮 80/人/天 × 2 天。都是估算，以实际购票为准；结果只存在你的手机里。'
};
