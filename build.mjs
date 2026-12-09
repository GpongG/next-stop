import fs from 'node:fs';
import { DAYS, SPOTS, TRIP, CHECKLIST } from './src/data.mjs';
import { page, masthead, dayCard, timeline, spotRow, pager, crumbs, checklist, topbar, foot } from './src/render.mjs';

const written = [];
function write(file, html) {
  fs.writeFileSync(file, html);
  written.push(file);
}

/* ---------------- 首页 ---------------- */
const homeBody = `${masthead()}
<div class="wrap">
  <a class="status-card" href="backup.html">
    <span class="dot" aria-hidden="true"></span>
    <div><b>出发前查三件事</b><p>索道 · 五老峰 · 三叠泉</p></div>
    <span class="go">详情</span>
  </a>

  <div class="sec-head"><h2>三天怎么走</h2><a href="spots.html">景点索引</a></div>
  ${DAYS.map(dayCard).join('\n  ')}

  <div class="sec-head"><h2>要查什么</h2></div>
  <div class="entry-grid">
    <a class="entry" href="transport.html"><span class="arw">›</span><b>交通</b><span>去程 / 返程 / 索道 / 57 路</span></a>
    <a class="entry" href="backup.html"><span class="arw">›</span><b>应急</b><span>索道停运 / 景点封闭</span></a>
    <a class="entry" href="spots.html"><span class="arw">›</span><b>景点</b><span>这趟会去的 8 个点</span></a>
    <a class="entry" href="info.html"><span class="arw">›</span><b>实用</b><span>装备 / 预算 / 订票</span></a>
  </div>

  <div class="sec-head"><h2>出门前四件事</h2></div>
  <ul class="gl-list">
    <li>12306：去程已定；返程买可改签的</li>
    <li>「一机游庐山」：1 月 1 日门票，160 元/人</li>
    <li>山上酒店：正街或索道口，可免费取消</li>
    <li>美庐：免费，但要单独预约</li>
  </ul>
</div>`;

write('index.html', page({
  title: '庐山 · 元旦 3 天｜深圳出发行程总览',
  desc: '2026.12.31–2027.1.3 深圳往返庐山：三天行程、索道与封山备选、交通和预算，一页一页查。',
  active: 'plan',
  body: homeBody,
  footer: true
}));

/* ---------------- 三天 ---------------- */
function dayPage(d, idx) {
  const prev = idx === 0
    ? { href: 'index.html', label: '行程总览' }
    : { href: DAYS[idx - 1].file, label: '第 ' + DAYS[idx - 1].n + ' 天' };
  const next = idx === DAYS.length - 1
    ? { href: 'index.html', label: '回总览' }
    : { href: DAYS[idx + 1].file, label: '第 ' + DAYS[idx + 1].n + ' 天 · ' + DAYS[idx + 1].theme.split(' · ')[0] };

  const body = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">第 ${d.n} 天 · ${d.date} ${d.week}</span>
    <h1 class="page-title">${d.theme}</h1>
    <p class="page-lead">${d.lead}</p>
    <div class="chips">${d.chips.map(c => `<span class="chip">${c}</span>`).join('')}</div>
  </div>

  <div class="sec-head"><h2>时间轴</h2><span class="small muted">点「看详情」查单个景点</span></div>
  ${timeline(d)}

  <p class="note" style="margin-top:18px">${d.note}</p>

  ${pager(prev, next)}
</div>`;

  write(d.file, page({
    title: `第 ${d.n} 天 · ${d.date} ${d.theme.split(' · ')[0]}｜庐山元旦 3 天`,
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
  title: '景点索引 · 庐山元旦 3 天',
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
    <h1>${s.name}</h1>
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
    ${s.alt.map(a => `<div class="alt-row"><b>${a.name}</b><span class="tag">替代</span><p>${a.text}</p></div>`).join('')}
  </div>

  ${pager({ href: day.file, label: `回第 ${s.day} 天` }, { href: 'spots.html', label: '景点索引' })}
</div>`;

  write(`spot-${s.slug}.html`, page({
    title: `${s.name} · 第 ${s.day} 天｜庐山元旦 3 天`,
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
    <p class="page-lead">去程深圳东卧铺过夜，回程庐山站高铁。山上只靠<b>索道 + 观光车</b>，末班时间要记牢。</p>
  </div>

  <div class="sub-h">去程 · 12/31 → 1/1</div>
  <ol class="steps">
    <li><b>19:58 深圳东上车</b><p>卧铺过夜。带耳塞、保温杯、充电宝，睡前把 1 月 1 日门票预约和酒店地址核对一遍。</p><span class="cost">11 小时 26 分</span></li>
    <li><b>07:24 到九江站</b><p>出站先吃早饭：炒粉、萝卜饼、瓦罐汤。</p></li>
    <li><b>07:50 去索道下站</b><p>带行李建议打车，约 40 分钟、60–80 元；想省钱坐 57 路（08:00 一班），3 元、约 1 小时。</p><span class="cost">打车 60–80 / 公交 3 元</span></li>
    <li><b>08:40 索道上山</b><p>7 分钟到牯岭，往返 120 元。元旦首日可能排队 30 分钟。</p><span class="cost">往返 120 元</span></li>
    <li><b>09:10 牯岭镇</b><p>先去酒店寄存行李，入住一般 14:00 后。</p></li>
  </ol>

  <div class="sub-h">返程 · 1/3</div>
  <ol class="steps">
    <li><b>07:30 索道下山</b><p>停运就走北门观光车，也是 7:30 首班，约 45 分钟。</p></li>
    <li><b>08:30 东林寺</b><p>索道下站旁，免费，1.5 小时；行李寄存在下站。</p></li>
    <li><b>13:30 到庐山站</b><p>从索道下站打车 20–30 分钟，雪天多留 15 分钟。</p></li>
    <li><b>16:14 G635</b><p>庐山 → 深圳北 20:57，4 小时 43 分。以最终出票为准；改九江站可坐 14:28 的 K105。</p><span class="cost">参考车次</span></li>
  </ol>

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

  ${pager({ href: 'index.html', label: '行程总览' }, { href: 'backup.html', label: '应急方案' })}
</div>`;

write('transport.html', page({
  title: '交通 · 深圳东到九江、索道与 57 路｜庐山元旦 3 天',
  desc: '深圳东 19:58 到九江 07:24，九江站到索道下站的打车/57 路方案，索道与观光车时间、返程庐山站高铁。',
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
    <p class="page-lead">先记住一个电话：<b>400-900-6162</b>。出发前一晚、当天早上各打一次，问三件事。</p>
  </div>

  <ol class="steps">
    <li><b>索道运行吗</b><p>年检之外，大风和冻雨都可能临时停。</p></li>
    <li><b>南北公路通吗</b><p>公路通就能坐观光车上山，45 分钟。</p></li>
    <li><b>五老峰 / 三叠泉开放吗</b><p>结冰会临时封闭，只影响这两个点。</p></li>
  </ol>
  <p class="small muted" style="margin-top:2px">也可以看「庐山风景区」公众号、「一机游庐山」公告，或到索道下站问服务台。</p>

  <div class="sub-h">索道的三种状态</div>
  <div class="state"><span class="k ok">A</span><div><b>索道正常</b><p>按三天行程走。元旦首日排队约 30 分钟，8:15 前到。</p></div></div>
  <div class="state"><span class="k warn">B</span><div><b>索道停 · 公路通</b><p>改北门或南门坐观光车，90 元含上下山，单程约 45 分钟。行程顺延 1 小时，返程提前 1.5 小时。</p></div></div>
  <div class="state"><span class="k bad">C</span><div><b>索道停 · 公路管制</b><p>当天上不了山。启动山下线：东林寺 + 白鹿洞书院 + 秀峰，住九江或温泉镇；1 月 2 日路通再上山。<b>门票 7 日有效，改天入园不用重买。</b></p></div></div>

  <div class="sub-h">封了去哪</div>
  <div class="alt-row"><b>五老峰</b><span class="tag">封闭</span><p>植物园 1 小时 → 芦林湖 + 博物馆 1 小时 → 美庐 40 分钟，东线观光车一线串完。</p></div>
  <div class="alt-row"><b>三叠泉</b><span class="tag">封闭</span><p>小天池看云海日落，或逛别墅群；想泡汤就去山下温泉镇。</p></div>
  <div class="alt-row"><b>锦绣谷</b><span class="tag">结冰</span><p>改花径 + 如琴湖 + 美庐 + 会议旧址，全程平路，不爬台阶。</p></div>
  <div class="alt-row"><b>含鄱口</b><span class="tag">路封</span><p>改街心公园或小天池看日出；东线早班车可能停驶。</p></div>
  <div class="alt-row"><b>山下景区</b><span class="tag">关闭</span><p>东林寺通常不受影响；白鹿洞书院、秀峰以当天公告为准。</p></div>

  <div class="sub-h">已经在山上</div>
  <ul class="gl-list">
    <li>公路通：从北门坐观光车下山，约 45 分钟。</li>
    <li>公路也封：山上多住一晚，车票改签，别硬赶。</li>
    <li>索道恢复后优先下山，给返程留 2 小时余量。</li>
  </ul>

  <div class="sub-h">还在九江</div>
  <ul class="gl-list">
    <li>先把行李寄存在九江站或索道下站。</li>
    <li>山下线：东林寺（免费）→ 白鹿洞书院（含通票）→ 秀峰。</li>
    <li>住宿改九江市区或温泉镇，1 月 2 日再看路况上山。</li>
  </ul>

  <p class="note" style="margin-top:18px">冬季装备：冰爪（山下 20–30 元/副）、高帮防滑鞋、三层穿法、暖宝宝、墨镜。结冰路面用「企鹅步」，避开屋檐冰凌。</p>

  ${pager({ href: 'transport.html', label: '交通' }, { href: 'info.html', label: '实用信息' })}
</div>`;

write('backup.html', page({
  title: '应急 · 索道停运与五老峰三叠泉封闭｜庐山元旦 3 天',
  desc: '索道停运怎么上山、五老峰和三叠泉结冰封闭后的替代点位，以及已经在山上/还在九江的两套处置方案。',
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
    <p class="page-lead">按 2 人、山上 2 晚算。大交通不含在下面的预算里。</p>
  </div>

  <div class="budget">
    <p class="cap">山上两天 · 2 人</p>
    <p class="num"><span>¥</span>2,060</p>
    <div class="lines">
      <div><span>门票</span><b>¥320</b></div>
      <div><span>索道往返</span><b>¥240</b></div>
      <div><span>观光车</span><b>¥140</b></div>
      <div><span>住宿 2 晚</span><b>¥760</b></div>
      <div><span>餐饮 3 天</span><b>¥600</b></div>
    </div>
  </div>
  <p class="small muted" style="margin-top:8px">门票 160×2，索道 120×2，观光车 70×2，住宿 380×2 晚，餐饮 100×2 人×3 天。索道停运改观光车上下山，还能省 200 左右。</p>

  ${checklist()}

  <div class="sub-h">现在要办的四件事</div>
  <ul class="gl-list">
    <li>12306：返程票买可改签的</li>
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

  ${pager({ href: 'backup.html', label: '应急方案' }, { href: 'index.html', label: '回行程总览' })}
</div>`;

write('info.html', page({
  title: '实用 · 装备、预算与订票｜庐山元旦 3 天',
  desc: '2 人庐山元旦预算约 2060 元：门票、索道、观光车、住宿、餐饮明细，冬季装备清单与订票步骤。',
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
  ${pager({ href: 'index.html', label: '回行程总览' }, { href: 'spots.html', label: '景点索引' })}
</div>`;
write('404.html', page({
  title: '页面不存在｜庐山元旦 3 天',
  desc: '页面不存在，回庐山元旦 3 天行程总览。',
  active: 'plan',
  body: notFound,
  back: 'index.html',
  backLabel: '返回行程总览',
  barTitle: '404'
}));

/* ---------------- Service Worker ---------------- */
const CORE = ['./', ...written.map(f => './' + f), './assets/app.css', './assets/app.js', './apple-touch-icon.png'];
const sw = `/* 庐山 · 元旦 3 天 · 全量预缓存。改内容后把 CACHE 版本 +1 */
const CACHE = 'lushan-v7';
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
