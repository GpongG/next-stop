import fs from 'node:fs';
import { DAYS, SPOTS, TRIP, CHECKLIST } from './src/data.mjs';
import { page, masthead, dayCard, timeline, spotRow, crumbs, checklist, routes, mlink, linkify, mlinkSegs, spotCover, shotThumb } from './src/render.mjs';

fs.rmSync('day-3.html', { force: true });
fs.rmSync('transport.html', { force: true });
fs.rmSync('info.html', { force: true });
const written = [];
function write(file, html) {
  fs.writeFileSync(file, html);
  written.push(file);
}

/* ---------------- 首页 ---------------- */
const homeBody = `${masthead()}
<div class="wrap home">
  ${DAYS.map(dayCard).join('\n  ')}
</div>`;

write('index.html', page({
  title: '庐山 · 元旦 2 天｜深圳出发行程总览',
  desc: '2026.12.31–2027.1.2 深圳往返庐山：两天行程、索道与封山备选、交通和预算，一页一页查。',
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

  <div class="sec-head"><h2>${d.routes ? '选一条走' : '时间轴'}</h2></div>
  ${d.routes ? routes(d) : timeline(d)}

  <p class="note" style="margin-top:18px">${d.note}</p>

</div>`;

  write(d.file, page({
    title: `第 ${d.n} 天 · ${d.date} ${d.theme.split(' · ')[0]}｜庐山元旦 2 天`,
    desc: d.lead.replace(/<[^>]+>/g, ''),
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
  ${spotCover(s)}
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

  <div class="block"><h2>拍照取景点</h2>
    <div class="line-list">${s.shots.map(([n, t], i) => `<div class="line-row shot-row">
      <span class="shot" data-shot="${s.slug}-${i}">
        <span class="shot-art" aria-hidden="true">${shotThumb(s, i)}</span>
        <img class="shot-photo" src="assets/photos/shot-${s.slug}-${i}.jpg" alt="" loading="lazy" decoding="async">
      </span>
      <span class="shot-txt"><b>${n}</b><p class="small muted">${t}</p></span>
    </div>`).join('')}</div>
  </div>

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
    body,
    back: day.file,
    backLabel: `返回第 ${s.day} 天`,
    barTitle: s.name
  }));
});

/* ---------------- 应急 ---------------- */
const backupBody = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">应急 / BACKUP</span>
    <h1 class="page-title">索道停了、山封了怎么办</h1>
    <p class="page-lead">先记住一个电话：<b>400-900-6162</b>。出发前一晚、当天早上各打一次，问三件事。返程只有 <b>17:19</b> 一班，所有判断都要往前赶。</p>
  </div>

  <ol class="steps">
    <li><b>索道运行吗</b><p>大风、冻雨都可能临时停运。</p></li>
    <li><b>南北公路通吗</b><p>公路通就能坐观光车上山，45 分钟。</p></li>
    <li><b>五老峰 / 三叠泉开放吗</b><p>结冰会临时封闭，只影响这两个点。</p></li>
  </ol>
  <p class="small muted" style="margin-top:2px">也可以看「庐山风景区」公众号公告，或到索道下站问服务台。</p>

  <div class="sub-h">索道的三种状态</div>
  <div class="state"><span class="k ok">A</span><div><b>索道正常</b><p>按 Day 2 三条路线走，15:30 前到庐山站。元旦首日排队约 30 分钟，8:15 前到。</p></div></div>
  <div class="state"><span class="k warn">B</span><div><b>索道停 · 公路通</b><p>改北门或南门坐观光车，90 元含上下山，单程约 45 分钟。13:00 前上观光车下山。</p></div></div>
  <div class="state"><span class="k bad">C</span><div><b>索道停 · 公路管制</b><p>1/1 上不了山：改走山下线，住九江或温泉镇，具体见下面「还在九江」。</p></div></div>

  <div class="sub-h">已经在山上</div>
  <ul class="gl-list">
    <li>公路也封：马上改签或多住一晚，别赌 17:19。</li>
    <li>索道恢复立刻下山，15:30 前到庐山站才稳。</li>
  </ul>

  <div class="sub-h">还在九江</div>
  <ul class="gl-list">
    <li>1/1 行李寄存九江站或索道下站，走山下线：${mlink('东林寺', '东林寺')}（免费）→ ${mlink('白鹿洞书院', '白鹿洞书院')}（含通票）→ ${mlink('秀峰', '秀峰')}。</li>
    <li>1/2 7:30 恢复就上山走${mlink('含鄱口', '含鄱口')} + ${mlink('五老峰', '五老峰')}，14:00 下山；不恢复直接去庐山站。</li>
    <li>住宿改九江市区或温泉镇，别住山上等。</li>
  </ul>

</div>`;

write('backup.html', page({
  title: '应急 · 索道停运与封山处置｜庐山元旦 2 天',
  desc: '电话 400-900-6162、索道三种状态、已经在山上和还在九江的两条行动线，1/2 17:19 返程前的紧急处置。',

  body: backupBody,
  back: 'index.html',
  backLabel: '返回行程总览',
  barTitle: '应急'
}));

/* ---------------- 预算 ---------------- */
const budgetBody = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">预算 / BUDGET</span>
    <h1 class="page-title">两个人要花多少</h1>
    <p class="page-lead">按 2 人、山上 1 晚算。人数、住宿和往返火车票都能拖，合计实时变。</p>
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
    <div class="calc-slide">
      <div class="cs-head"><span class="lb">住宿<small>每晚 1 间</small></span><output id="hotelOut">¥200</output></div>
      <input type="range" id="hotelRange" min="50" max="500" step="10" value="200" aria-label="住宿每晚价格">
    </div>
    <div class="calc-slide">
      <div class="cs-head"><span class="lb">大交通 · 去程<small>每人</small></span><output id="goOut">¥300</output></div>
      <input type="range" id="goRange" min="0" max="600" step="10" value="300" aria-label="去程火车票，每人">
    </div>
    <div class="calc-slide">
      <div class="cs-head"><span class="lb">大交通 · 返程<small>每人</small></span><output id="backOut">¥300</output></div>
      <input type="range" id="backRange" min="0" max="600" step="10" value="300" aria-label="返程火车票，每人">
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
      <p class="num"><span>¥</span><b id="totalOut">2,500</b></p>
      <p class="pp">人均 <b id="perOut">¥1,250</b></p>
      <div class="lines">
        <div><span>门票</span><b id="bdTicket">¥320</b></div>
        <div><span>大交通</span><b id="bdTravel">¥1,200</b></div>
        <div><span>山上交通</span><b id="bdTransport">¥380</b></div>
        <div><span>缆车</span><b id="bdCable">¥0</b></div>
        <div><span>住宿</span><b id="bdHotel">¥200</b></div>
        <div><span>餐饮</span><b id="bdMeal">¥400</b></div>
      </div>
    </div>
    <p class="hint">门票 160/人、住宿按间（1 晚）、餐饮 100/人/天 × 2 天；大交通 = 往返火车票，按每人拖。都是估算，以实际购票为准；拖动结果只存在你的手机里。</p>
  </div>

</div>`;

write('budget.html', page({
  title: '预算 · 两个人要花多少｜庐山元旦 2 天',
  desc: '2 人庐山元旦预算：人数、住宿、往返火车票滑块可调，门票、索道、观光车、餐饮实时合计。',
  body: budgetBody,
  back: 'index.html',
  backLabel: '返回行程总览',
  barTitle: '预算'
}));

/* ---------------- 清单 ---------------- */
const checklistBody = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">清单 / CHECKLIST</span>
    <h1 class="page-title">出发前要办的事</h1>
    <p class="page-lead">四组：现在要办、证件随身、冬季装备、出发前确认。勾选状态只存在你的手机里。</p>
  </div>

  ${checklist()}
</div>`;

write('checklist.html', page({
  title: '清单 · 行前要办与冬季装备｜庐山元旦 2 天',
  desc: '四组行前清单：现在要办、证件随身、冬季装备、出发前确认，勾选只存在你的手机里。',
  body: checklistBody,
  back: 'index.html',
  backLabel: '返回行程总览',
  barTitle: '清单'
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
  body: notFound,
  back: 'index.html',
  backLabel: '返回行程总览',
  barTitle: '404'
}));

/* ---------------- Service Worker ---------------- */
const PHOTOS = [];
SPOTS.forEach(s => {
  PHOTOS.push(`assets/photos/cover-${s.slug}.jpg`);
  s.shots.forEach((_, i) => PHOTOS.push(`assets/photos/shot-${s.slug}-${i}.jpg`));
});
PHOTOS.forEach(p => {
  if (!fs.existsSync(p)) throw new Error('缺少照片: ' + p);
});
const CORE = ['./', ...written.map(f => './' + f), './assets/app.css', './assets/app.js', './apple-touch-icon.png', ...PHOTOS.map(p => './' + p)];
const sw = `/* 庐山 · 元旦 2 天 · 全量预缓存。改内容后把 CACHE 版本 +1 */
const CACHE = 'lushan-v50';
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
