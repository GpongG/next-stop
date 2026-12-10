import fs from 'node:fs';
import { DAYS, SPOTS, TRIP, CHECKLIST } from './src/data.mjs';
import { page, masthead, dayCard, timeline, spotRow, crumbs, checklist, routes, mlink, linkify, mlinkSegs } from './src/render.mjs';

fs.rmSync('day-3.html', { force: true });
const written = [];
function write(file, html) {
  fs.writeFileSync(file, html);
  written.push(file);
}

/* ---------------- 首页 ---------------- */
const homeBody = `${masthead()}
<div class="wrap">
  <div class="sec-head"><h2>两天怎么走</h2><a href="spots.html">景点索引</a></div>
  ${DAYS.map(dayCard).join('\n  ')}

  <div class="sec-head"><h2>出门前四件事</h2></div>
  <ul class="gl-list">
    <li>12306：去程、返程都已定，返程 17:19 别记错</li>
    <li>「一机游庐山」：1 月 1 日门票，160 元/人</li>
    <li>山上酒店：正街或索道口，可免费取消</li>
    <li>美庐：免费，但要单独预约</li>
  </ul>
</div>`;

write('index.html', page({
  title: '庐山 · 元旦 2 天｜深圳出发行程总览',
  desc: '2026.12.31–2027.1.2 深圳往返庐山：两天行程、索道与封山备选、交通和预算，一页一页查。',
  active: 'plan',
  body: homeBody,
  footer: true
}));

/* ---------------- 三天 ---------------- */
function dayPage(d) {
  const body = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">第 ${d.n} 天 · ${d.date} ${d.week}</span>
    <h1 class="page-title">${d.theme}</h1>
    <p class="page-lead">${d.lead}</p>
    <div class="chips">${d.chips.map(c => `<span class="chip">${c}</span>`).join('')}</div>
  </div>

  <div class="sec-head"><h2>${d.routes ? '选一条走' : '时间轴'}</h2><span class="small muted">${d.routes ? '点标签切换，15:30 前到庐山站' : '点「看详情」查单个景点'}</span></div>
  ${d.routes ? routes(d) : timeline(d)}

  <p class="note" style="margin-top:18px">${d.note}</p>

</div>`;

  write(d.file, page({
    title: `第 ${d.n} 天 · ${d.date} ${d.theme.split(' · ')[0]}｜庐山元旦 2 天`,
    desc: d.lead.replace(/<[^>]+>/g, ''),
    active: 'plan',
    body,
    back: 'index.html',
    backLabel: '返回行程总览',
    barTitle: `第 ${d.n} 天 · ${d.theme.split(' · ')[0]}`
  }));
}
DAYS.forEach(dayPage);

/* ---------------- 景点索引 ---------------- */
const spotsBody = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">景点 / SPOTS</span>
    <h1 class="page-title">这趟会去的 8 个点</h1>
    <p class="page-lead">每个点一页：怎么到、冬天什么状态、关了换哪。没列进来的，就是这趟不推荐去。</p>
  </div>
  ${DAYS.map(d => `
  <div class="sub-h">第 ${d.n} 天 · ${d.date}</div>
  ${SPOTS.filter(s => s.day === d.n).map(spotRow).join('\n  ')}`).join('')}
  <p class="note" style="margin-top:18px">五老峰和三叠泉冬季可能因结冰临时封闭，出发前看 <a href="backup.html" style="color:inherit;text-decoration:underline">应急页</a> 的替代方案。</p>
</div>`;

write('spots.html', page({
  title: '景点索引 · 庐山元旦 2 天',
  desc: '这趟庐山会去的 8 个景点：含鄱口、五老峰、三叠泉、锦绣谷、花径、大天池、美庐、东林寺。',
  active: 'plan',
  body: spotsBody,
  back: 'index.html',
  backLabel: '返回行程总览',
  barTitle: '景点索引'
}));

/* ---------------- 景点详情 ---------------- */
SPOTS.forEach((s, i) => {
  const day = DAYS.find(d => d.n === s.day);
  const next = SPOTS[i + 1];
  const body = `<div class="wrap">
  ${crumbs([{ label: '行程', href: 'index.html' }, { label: `第 ${s.day} 天`, href: day.file }, { label: s.name }])}
  <div class="hero-line">
    <span class="eyebrow">第 ${s.day} 天 · ${s.where}</span>
    <h1>${s.maps ? mlinkSegs(s.name, s.maps) : mlink(s.name, s.name.split(' · ')[0])}</h1>
    <p class="page-lead">${s.lead}</p>
    <div class="chips">${s.tags.map(t => `<span class="chip">${t}</span>`).join('')}</div>
  </div>

  <dl class="meta-grid">
    <div><dt>建议用时</dt><dd>${s.time}</dd></div>
    <div><dt>体力</dt><dd>${s.effort}</dd></div>
    <div><dt>开放</dt><dd>${s.open}</dd></div>
    <div><dt>位置</dt><dd>${s.where}</dd></div>
  </dl>

  <div class="block"><h2>为什么去</h2>${s.why.map(p => `<p>${p}</p>`).join('')}</div>

  <div class="block"><h2>怎么到</h2>
    <ol class="steps">${s.how.map(p => `<li><p>${p}</p></li>`).join('')}</ol>
  </div>

  <div class="block"><h2 class="warn">冬季提醒</h2><p class="note">${s.winter}</p></div>

  <div class="block"><h2>关了去哪</h2>
    ${s.alt.map(a => `<div class="alt-row"><b>${linkify(a.name)}</b><span class="tag">替代</span><p>${a.text}</p></div>`).join('')}
  </div>

</div>`;

  write(`spot-${s.slug}.html`, page({
    title: `${s.name} · 第 ${s.day} 天｜庐山元旦 2 天`,
    desc: s.lead,
    active: 'plan',
    body,
    back: day.file,
    backLabel: `返回第 ${s.day} 天`,
    barTitle: s.name
  }));
});

/* ---------------- 交通 ---------------- */
const transportBody = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">交通 / TRANSPORT</span>
    <h1 class="page-title">每一段怎么接</h1>
    <p class="page-lead">去程深圳东卧铺过夜，回程 ${mlink('庐山站', '庐山站')} 17:19 到 ${mlink('光明城', '光明城站')}。山上只靠<b>索道 + 观光车</b>，末班时间要记牢。</p>
  </div>

  <div class="sub-h">去程 · 12/31 → 1/1</div>
  <ol class="steps">
    <li><b>19:58 ${mlink('深圳东', '深圳东站')} 上车</b><p>卧铺过夜。带耳塞、保温杯、充电宝，睡前把 1 月 1 日门票预约和酒店地址核对一遍。</p><span class="cost">11 小时 26 分</span></li>
    <li><b>07:24 到 ${mlink('九江站', '九江站')}</b><p>出站先吃早饭：炒粉、萝卜饼、瓦罐汤。</p></li>
    <li><b>07:50 去 ${mlink('索道下站', '索道下站')}</b><p>带行李建议打车，约 40 分钟、60–80 元；想省钱坐 57 路（08:00 一班），3 元、约 1 小时。</p><span class="cost">打车 60–80 / 公交 3 元</span></li>
    <li><b>08:40 索道上山</b><p>7 分钟到牯岭，往返 120 元。元旦首日可能排队 30 分钟。</p><span class="cost">往返 120 元</span></li>
    <li><b>09:10 ${mlink('牯岭镇', '牯岭镇')}</b><p>先去酒店寄存行李，入住一般 14:00 后。</p></li>
  </ol>

  <div class="sub-h">返程 · 1/2</div>
  <ol class="steps">
    <li><b>13:40 前索道下山</b><p>Day 2 三条路线都按这个点倒排；索道停运就走北门观光车，再提前 45 分钟。</p></li>
    <li><b>14:10 打车去 ${mlink('庐山站', '庐山站')}</b><p>索道下站出发约 25 分钟，雪天多留 15 分钟。</p><span class="cost">60–80 元</span></li>
    <li><b>15:30 前到站</b><p>17:19 发车，留 1 小时 49 分缓冲。</p></li>
    <li><b>17:19 ${mlink('庐山站', '庐山站')} → ${mlink('光明城', '光明城站')} 22:03</b><p>4 小时 44 分，以最终出票为准。</p><span class="cost">22:03 到光明城</span></li>
  </ol>
  <p class="note" style="margin-top:10px"><b>返程日没有第二班：</b>14:40 还没到索道站，就放弃最后一个点直接下山。</p>

  <div class="sub-h">索道</div>
  <dl class="meta-grid">
    <div><dt>冬季运营</dt><dd>7:30–18:30</dd></div>
    <div><dt>票价</dt><dd>往返 120 / 上 75 / 下 65</dd></div>
    <div><dt>时长</dt><dd>约 7 分钟</dd></div>
    <div><dt>年检</dt><dd>近四年都在 5–6 月</dd></div>
  </dl>
  <p class="note" style="margin-top:10px">年检之外，<b>大风、冻雨</b>也会临时停运。出发前一晚打 400-900-6162 确认，停运时改北门/南门观光车。</p>

  <div class="sub-h">观光车</div>
  <p class="small muted">山上 70 元 / 含上下山 90 元，7 天内不限次。旺季 7:30–19:00，淡季 7:30–18:00。</p>
  <div class="line-list" style="margin-top:10px">
    <div class="line-row"><b>西线</b><p class="small muted">会议中心 → 正街 → 花径 → 仙人洞 → 大天池 → 电站大坝</p></div>
    <div class="line-row"><b>东线</b><p class="small muted">运管所 → 美庐 → 会议旧址 → 芦林大桥 → 含鄱口 → 植物园 → 五老峰 → 三叠泉</p></div>
  </div>
  <p class="note" style="margin-top:10px">末班车 18:00（淡季）。看日落别贪晚，错过只能走回镇上。</p>

  <div class="sub-h">57 路</div>
  <p class="small muted">九江火车站外广场 → 庐山交通索道下站，06:40–17:20，40 分钟一班，3 元，约 1 小时。07:24 到站赶不上 07:20 那班，下一班 08:00。</p>

</div>`;

write('transport.html', page({
  title: '交通 · 深圳东到九江、索道与 17:19 返程｜庐山元旦 2 天',
  desc: '深圳东 19:58 到九江 07:24，九江站到索道下站方案，索道与观光车时间，1/2 17:19 庐山到光明城 22:03。',
  active: 'transport',
  body: transportBody,
  back: 'index.html',
  backLabel: '返回行程总览',
  barTitle: '交通'
}));

/* ---------------- 应急 ---------------- */
const backupBody = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">应急 / BACKUP</span>
    <h1 class="page-title">索道停了、山封了怎么办</h1>
    <p class="page-lead">先记住一个电话：<b>400-900-6162</b>。出发前一晚、当天早上各打一次，问三件事。返程只有 <b>17:19</b> 一班，所有判断都要往前赶。</p>
  </div>

  <ol class="steps">
    <li><b>索道运行吗</b><p>年检之外，大风和冻雨都可能临时停。</p></li>
    <li><b>南北公路通吗</b><p>公路通就能坐观光车上山，45 分钟。</p></li>
    <li><b>五老峰 / 三叠泉开放吗</b><p>结冰会临时封闭，只影响这两个点。</p></li>
  </ol>
  <p class="small muted" style="margin-top:2px">也可以看「庐山风景区」公众号、「一机游庐山」公告，或到索道下站问服务台。</p>

  <div class="sub-h">索道的三种状态</div>
  <div class="state"><span class="k ok">A</span><div><b>索道正常</b><p>按 Day 2 三条路线走，15:30 前到庐山站。元旦首日排队约 30 分钟，8:15 前到。</p></div></div>
  <div class="state"><span class="k warn">B</span><div><b>索道停 · 公路通</b><p>改北门或南门坐观光车，90 元含上下山，单程约 45 分钟。当天再提前 1 小时下山，13:00 前上观光车。</p></div></div>
  <div class="state"><span class="k bad">C</span><div><b>索道停 · 公路管制</b><p>1/1 上不了山：先走山下线（${mlink('东林寺', '东林寺')} + ${mlink('白鹿洞', '白鹿洞书院')} + ${mlink('秀峰', '秀峰')}），住九江或温泉镇。1/2 早上 7:30 若恢复，上山只走含鄱口 + 五老峰，14:00 前下山；仍不通就直接山下 → 庐山站。</p></div></div>

  <div class="sub-h">封了去哪</div>
  <div class="alt-row"><b>${mlink('五老峰', '五老峰')}</b><span class="tag">封闭</span><p>${mlink('植物园', '植物园')} 1 小时 → ${mlink('芦林湖', '芦林湖')} + ${mlink('博物馆', '博物馆')} 1 小时 → ${mlink('美庐', '美庐')} 40 分钟，东线观光车一线串完。</p></div>
  <div class="alt-row"><b>${mlink('三叠泉', '三叠泉')}</b><span class="tag">封闭</span><p>改 ${mlink('小天池', '小天池')} 看云海，或逛别墅群；返程日别再去温泉镇。</p></div>
  <div class="alt-row"><b>${mlink('锦绣谷', '锦绣谷')}</b><span class="tag">结冰</span><p>改${mlink('花径', '花径')} + ${mlink('如琴湖', '如琴湖')} + ${mlink('美庐', '美庐')} + ${mlink('会议旧址', '会议旧址')}，全程平路，不爬台阶。</p></div>
  <div class="alt-row"><b>${mlink('含鄱口', '含鄱口')}</b><span class="tag">路封</span><p>改${mlink('街心公园', '街心公园')}或${mlink('小天池', '小天池')}看日出；东线早班车可能停驶。</p></div>
  <div class="alt-row"><b>山下景区</b><span class="tag">关闭</span><p>${mlink('东林寺', '东林寺')}通常不受影响；${mlink('白鹿洞书院', '白鹿洞书院')}、${mlink('秀峰', '秀峰')}以当天公告为准。</p></div>

  <div class="sub-h">已经在山上</div>
  <ul class="gl-list">
    <li>公路通：最晚 13:00 从北门坐观光车下山，约 45 分钟。</li>
    <li>公路也封：马上改签或多住一晚，别赌 17:19。</li>
    <li>索道恢复后立刻下山，15:30 前到庐山站才算稳。</li>
  </ul>

  <div class="sub-h">还在九江</div>
  <ul class="gl-list">
    <li>1/1 先把行李寄存在九江站或索道下站，走山下线：${mlink('东林寺', '东林寺')}（免费）→ ${mlink('白鹿洞书院', '白鹿洞书院')}（含通票）→ ${mlink('秀峰', '秀峰')}。</li>
    <li>1/2 7:30 索道若恢复，直接上山走${mlink('含鄱口', '含鄱口')} + ${mlink('五老峰', '五老峰')}，14:00 下山；不恢复就去庐山站。</li>
    <li>住宿改九江市区或温泉镇，别住山上等。</li>
  </ul>

  <p class="note" style="margin-top:18px">门票 7 日有效，但这次只有 1/2 一个上山窗口。冬季装备：冰爪（山下 20–30 元/副）、高帮防滑鞋、三层穿法、暖宝宝、墨镜。</p>

</div>`;

write('backup.html', page({
  title: '应急 · 索道停运与五老峰三叠泉封闭｜庐山元旦 2 天',
  desc: '索道停运怎么上山、五老峰和三叠泉结冰封闭后的替代点位，以及 1/2 17:19 返程前的处置方案。',

  active: 'backup',
  body: backupBody,
  back: 'index.html',
  backLabel: '返回行程总览',
  barTitle: '应急'
}));

/* ---------------- 实用 ---------------- */
const infoBody = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">实用 / INFO</span>
    <h1 class="page-title">装备、预算、订票</h1>
    <p class="page-lead">按 2 人、山上 1 晚算。点按钮改人数和档位，合计会实时变；大交通不含在预算里。</p>
  </div>

  <div class="calc" id="budget">
    <div class="calc-row">
      <span class="lb">人数<small>1.2 米以下免票</small></span>
      <div class="stepper">
        <button type="button" data-step="-1" aria-label="减少一人">−</button>
        <output id="paxOut">2</output>
        <button type="button" data-step="1" aria-label="增加一人">+</button>
      </div>
    </div>
    <div class="calc-opts" data-group="hotel" role="group" aria-label="住宿档位">
      <button type="button" class="opt" data-val="220" aria-pressed="false">民宿 · 220</button>
      <button type="button" class="opt" data-val="380" aria-pressed="true">舒适 · 380</button>
      <button type="button" class="opt" data-val="600" aria-pressed="false">景观 · 600</button>
    </div>
    <div class="calc-opts" data-group="transport" role="group" aria-label="交通方式">
      <button type="button" class="opt" data-val="190" aria-pressed="true">索道 + 山上车 · 190</button>
      <button type="button" class="opt" data-val="90" aria-pressed="false">观光车上下山 · 90</button>
    </div>
    <div class="calc-opts" data-group="cable" role="group" aria-label="三叠泉缆车">
      <button type="button" class="opt" data-val="0" aria-pressed="true">不坐三叠泉缆车</button>
      <button type="button" class="opt" data-val="80" aria-pressed="false">加三叠泉缆车 · 80</button>
    </div>
    <div class="total" aria-live="polite">
      <p class="cap">两天 1 晚 · 合计</p>
      <p class="num"><span>¥</span><b id="totalOut">1,480</b></p>
      <p class="pp">人均 <b id="perOut">¥740</b></p>
      <div class="lines">
        <div><span>门票</span><b id="bdTicket">¥320</b></div>
        <div><span>交通</span><b id="bdTransport">¥380</b></div>
        <div><span>缆车</span><b id="bdCable">¥0</b></div>
        <div><span>住宿</span><b id="bdHotel">¥380</b></div>
        <div><span>餐饮</span><b id="bdMeal">¥400</b></div>
      </div>
    </div>
    <p class="hint">门票 160/人、住宿 1 晚、餐饮 100/人/天 × 2 天；不含往返火车票。</p>
  </div>

  ${checklist()}

  <div class="sub-h">现在要办的四件事</div>
  <ul class="gl-list">
    <li>12306：去程、返程都已定，返程 17:19 别记错</li>
    <li>「一机游庐山」：1 月 1 日门票，160 元/人，实名预约</li>
    <li>山上酒店：正街或索道口，选可免费取消的</li>
    <li>美庐：免费，但要在小程序单独预约</li>
  </ul>

  <div class="sub-h">冬季装备</div>
  <div class="info-grid">
    <div class="info"><b>冰爪</b><span>山下或九江买，20–30 元/副</span></div>
    <div class="info"><b>防滑鞋</b><span>高帮、防水、纹路深</span></div>
    <div class="info"><b>三层穿法</b><span>速干 + 抓绒 + 防风羽绒</span></div>
    <div class="info"><b>小件</b><span>帽子、手套、围巾、厚袜</span></div>
    <div class="info"><b>电子</b><span>充电宝、暖宝宝（贴手机）</span></div>
    <div class="info"><b>其他</b><span>墨镜防雪盲、头灯、保温杯</span></div>
  </div>

  <div class="sub-h">安全五条</div>
  <ul class="gl-list">
    <li>走路不观景，观景不走路；结冰用「企鹅步」。</li>
    <li>避开屋檐冰凌下方，别靠崖边太近。</li>
    <li>每 40–60 分钟进室内回暖，补充热水和能量。</li>
    <li>山上比山下低 8–10℃，看日出体感接近深秋。</li>
    <li>索道、观光车末班时间记牢，别贪最后一班。</li>
  </ul>

  <div class="sub-h">电话与来源</div>
  <p class="small muted">景区咨询 <a href="tel:4009006162" style="color:var(--jade);text-decoration:underline">400-900-6162</a>。票价、索道与封山状态以当天公告为准。</p>
  <p class="small muted" style="margin-top:6px">来源：庐山市人民政府《庐山 A 级旅游景区简介》、庐山风景区线上实名预约通告、九江市文旅局《庐山追雪行动指南》、庐山交通索道检修公告；车次参考 12306。</p>

</div>`;

write('info.html', page({
  title: '实用 · 装备、预算与订票｜庐山元旦 2 天',
  desc: '2 人庐山元旦预算：门票、索道、观光车、住宿、餐饮可点选调整，冬季装备清单与订票步骤。',
  active: 'info',
  body: infoBody,
  back: 'index.html',
  backLabel: '返回行程总览',
  barTitle: '实用信息'
}));

/* ---------------- 404 ---------------- */
const notFound = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">404</span>
    <h1 class="page-title">这页不在行程里</h1>
    <p class="page-lead">链接可能改过了。回总览重新选一天。</p>
  </div>
</div>`;
write('404.html', page({
  title: '页面不存在｜庐山元旦 2 天',
  desc: '页面不存在，回庐山元旦 2 天行程总览。',
  active: 'plan',
  body: notFound,
  back: 'index.html',
  backLabel: '返回行程总览',
  barTitle: '404'
}));

/* ---------------- Service Worker ---------------- */
const CORE = ['./', ...written.map(f => './' + f), './assets/app.css', './assets/app.js', './apple-touch-icon.png'];
const sw = `/* 庐山 · 元旦 2 天 · 全量预缓存。改内容后把 CACHE 版本 +1 */
const CACHE = 'lushan-v14';
const CORE = ${JSON.stringify(CORE, null, 2)};

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    const network = fetch(req).catch(() => null);
    const timeout = new Promise((r) => setTimeout(r, 1500));
    e.respondWith(
      Promise.race([network, timeout])
        .then((res) => res || caches.match(req, { ignoreSearch: true }))
        .then((res) => res || caches.match('./index.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }))
  );
});
`;
fs.writeFileSync('sw.js', sw);
written.push('sw.js');

console.log('built', written.length, 'files');
console.log(written.join('\n'));
