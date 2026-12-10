import { TRIP, DAYS, SPOTS, CHECKLIST, MAP } from './data.mjs';

const GLYPH = { sun: 'sun', peak: 'peak', water: 'water', gorge: 'gorge', lake: 'lake', house: 'house', temple: 'temple' };

export function amapUrl(q, city) {
  return 'https://uri.amap.com/search?keyword=' + encodeURIComponent(q) + '&city=' + encodeURIComponent(city || '九江') + '&callnative=1';
}

export function mlink(text, key) {
  const m = MAP[key] || { q: key || text, city: '九江' };
  return `<a class="mlink" href="${amapUrl(m.q, m.city)}" target="_blank" rel="noopener" data-map data-q="${m.q}" data-city="${m.city}" data-name="${text}" aria-haspopup="dialog" aria-label="地图：${text}">${text}<span class="mi" aria-hidden="true">↗</span></a>`;
}

/* 文案里的 [[地名]] → 地图链接；地名需在 MAP 中 */
export function linkify(text) {
  return text.replace(/\[\[([^\]]+)\]\]/g, (m, name) => mlink(name, name));
}

/* 「A · B」标题逐段链接，keys 与段一一对应 */
export function mlinkSegs(title, keys) {
  return title.split(' · ').map((seg, i) => mlink(seg, keys[i] || seg)).join(' · ');
}

const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M5.2 18.8l1.4-1.4M17.4 6.6l1.4-1.4"/></symbol>
<symbol id="i-peak" viewBox="0 0 24 24"><path d="M2 20l6.5-11 4 6.5 2.5-4L22 20z"/><path d="M8.5 9l1.6 2.6"/></symbol>
<symbol id="i-water" viewBox="0 0 24 24"><path d="M7 3.5v9M12 2.5v11M17 4.5v8"/><path d="M3.5 18c2-1.6 4-1.6 6 0s4 1.6 6 0 3.5-1.5 5-.5"/></symbol>
<symbol id="i-gorge" viewBox="0 0 24 24"><path d="M2 20l5-9 3 5 2-3 4 7"/><path d="M14 20l3-7 5 7"/><path d="M2 20h20"/></symbol>
<symbol id="i-lake" viewBox="0 0 24 24"><path d="M3 9c2-1.3 4-1.3 6 0s4 1.3 6 0 3.3-1 6 0"/><path d="M3 15c2-1.3 4-1.3 6 0s4 1.3 6 0 3.3-1 6 0"/><path d="M3 21c2-1.3 4-1.3 6 0s4 1.3 6 0 3.3-1 6 0"/></symbol>
<symbol id="i-house" viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5.5 9.8V20h13V9.8"/><path d="M10 20v-5h4v5"/></symbol>
<symbol id="i-temple" viewBox="0 0 24 24"><path d="M12 2l8 5H4z"/><path d="M5 21v-7h14v7"/><path d="M9 21v-4h6v4"/><path d="M3 21h18"/></symbol>
<symbol id="i-leaf" viewBox="0 0 24 24"><path d="M20 4C10 4 4 8 4 15a5 5 0 0 0 5 5c7 0 11-6 11-16z"/><path d="M4 20L15 9"/></symbol>
</svg>`;

const TABS = [
  { id: 'plan', href: 'index.html', label: '行程', path: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>' },
  { id: 'transport', href: 'transport.html', label: '交通', path: '<rect x="4" y="4" width="16" height="12" rx="2.5"/><path d="M4 10h16M8 20l1.5-4M16 20l-1.5-4"/>' },
  { id: 'backup', href: 'backup.html', label: '应急', path: '<path d="M12 3l9 17H3z"/><path d="M12 9v5M12 17v.5"/>' },
  { id: 'info', href: 'info.html', label: '实用', path: '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>' }
];

export function tabbar(active) {
  return `<nav class="tabbar" aria-label="主导航">${TABS.map(t => `
  <a class="tab" href="${t.href}"${t.id === active ? ' aria-current="page"' : ''}>
    <svg viewBox="0 0 24 24" aria-hidden="true">${t.path}</svg><span>${t.label}</span>
  </a>`).join('')}
</nav>`;
}

export function topbar({ back, title, backLabel = '返回' }) {
  return `<header class="topbar">
  <a class="back" href="${back}" aria-label="${backLabel}">←</a>
  <span class="topbar-title">${title}</span>
  <a class="status" href="backup.html">状态</a>
</header>`;
}

export function crumbs(items) {
  return `<nav class="crumbs" aria-label="面包屑">${items.map((it, i) =>
    i === items.length - 1 ? `<b>${it.label}</b>` : `<a href="${it.href}">${it.label}</a><span>›</span>`
  ).join('')}</nav>`;
}

export function foot() {
  return `<footer class="foot"><div class="wrap">
  <h3>${TRIP.name}</h3>
  <p>信息更新于 ${TRIP.updated}。票价、索道与封山状态以景区当天公告为准。</p>
  <a class="tel" href="tel:4009006162">景区咨询 400-900-6162</a>
  <div class="legal">来源：庐山市人民政府《庐山 A 级旅游景区简介》、庐山风景区线上实名预约通告、九江市文旅局《庐山追雪行动指南》、庐山交通索道检修公告；车次参考 12306。本页为旅行者整理的攻略，非景区官方站点。</div>
</div></footer>`;
}

export function sprite() { return SPRITE; }

export function page({ title, desc, active, body, footer = false, back, barTitle, backLabel }) {
  const bar = back ? topbar({ back, title: barTitle, backLabel }) : '';
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#0d1f1a">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230d1f1a'/%3E%3Cpath d='M8 46l14-20 8 11 6-8 20 17z' fill='%23f0e8d6'/%3E%3Ccircle cx='45' cy='19' r='5' fill='%23a95a24'/%3E%3C/svg%3E">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:locale" content="zh_CN">
<link rel="stylesheet" href="assets/app.css">
</head>
<body data-tab="${active}">
<a class="skip" href="#main">跳到正文</a>
${bar}
<main id="main">${body}</main>
${footer ? foot() : ''}
${tabbar(active)}
${sprite()}
<noscript><style>.seg{display:none}.route[hidden]{display:block}</style></noscript>
<script src="assets/app.js" defer></script>
</body>
</html>`;
}

export function dayCard(d) {
  return `<a class="day-card" href="${d.file}">
  <span class="arw">›</span>
  <div class="dh"><span class="dn">第 ${d.n} 天</span><span class="dd">${d.date.replace(' ', '')} · ${d.week}</span></div>
  <h3>${d.theme}</h3>
  <p>${d.lead}</p>
  <div class="times">${d.chips.map(c => `<span>${c}</span>`).join('')}</div>
</a>`;
}

export function timeline(d) {
  return `<ol class="tl">${d.items.map(it => {
    const title = it.maps ? mlinkSegs(it.title, it.maps) : it.map ? mlink(it.title, it.map) : it.title;
    return `
  <li${it.hi ? ' class="hi"' : ''}>
    <time>${it.time}</time>
    <span class="tt">${title}</span>
    <p>${linkify(it.text)}</p>
    ${it.cost ? `<span class="cost">${it.cost}</span>` : ''}
    ${it.spot ? `<a class="go" href="spot-${it.spot}.html">看详情</a>` : ''}
  </li>`;
  }).join('')}
</ol>`;
}

export function spotRow(s) {
  const g = GLYPH[s.glyph] ? `<svg aria-hidden="true"><use href="#i-${GLYPH[s.glyph]}"/></svg>` : '';
  const cls = s.glyph === 'sun' ? ' sun' : s.glyph === 'water' ? ' water' : '';
  return `<a class="spot-row" href="spot-${s.slug}.html">
  <span class="g${cls}">${g}</span>
  <span><b>${s.name}</b><small>${s.tags.join(' · ')} · ${s.time}</small></span>
  <span class="arw">›</span>
</a>`;
}

export function masthead() {
  return `<header class="masthead">
  <div class="mast-art" aria-hidden="true"><svg viewBox="0 0 500 380" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08150f"/><stop offset=".45" stop-color="#17342a"/><stop offset=".72" stop-color="#4a5340"/><stop offset="1" stop-color="#c98a58"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#ffe0b4" stop-opacity=".9"/><stop offset=".45" stop-color="#f0a869" stop-opacity=".35"/><stop offset="1" stop-color="#f0a869" stop-opacity="0"/></radialGradient>
      <linearGradient id="r1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b7a66"/><stop offset="1" stop-color="#3b5a49"/></linearGradient>
      <linearGradient id="r2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#31503f"/><stop offset="1" stop-color="#203a2e"/></linearGradient>
      <linearGradient id="r3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#152d24"/><stop offset="1" stop-color="#0b1a15"/></linearGradient>
    </defs>
    <rect width="500" height="380" fill="url(#sky)"/>
    <circle cx="418" cy="150" r="150" fill="url(#glow)"/>
    <circle cx="418" cy="150" r="22" fill="#ffe6bd" opacity=".92"/>
    <path d="M0 236 L40 206 L78 224 L120 186 L165 214 L210 182 L258 210 L305 176 L352 206 L400 184 L445 212 L500 190 L500 380 L0 380Z" fill="url(#r1)" opacity=".92"/>
    <path d="M0 280 C45 262 85 278 128 266 C175 252 215 272 260 260 C305 248 345 268 390 256 C435 244 470 260 500 252 L500 380 L0 380Z" fill="url(#r2)"/>
    <path d="M0 334 C55 316 105 332 160 322 C220 310 270 328 330 318 C385 308 440 324 500 314 L500 380 L0 380Z" fill="url(#r3)"/>
  </svg></div>
  <div class="mast-inner">
    <div class="mast-top"><span>NEXT STOP</span></div>
    <p class="mast-kicker">深圳出发 · 元旦 2 天</p>
    <h1>庐山</h1>
    <p class="mast-dates">${TRIP.dates} · 山上住 1 晚</p>
    <p class="mast-quote">不识庐山真面目，只缘身在此山中。</p>
    <div class="mast-facts">
      <div><b>1 晚</b><span>牯岭镇</span></div>
      <div><b>07:11</b><span>1/2 日出</span></div>
      <div><b>7 分钟</b><span>索道上山</span></div>
      <div><b>160 元</b><span>通票 · 7 日</span></div>
    </div>
  </div>
</header>`;
}

export function routes(d) {
  const tabs = d.routes.map((r, i) => `<button type="button" role="tab" id="rt-${r.id}" aria-controls="rp-${r.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${r.label}<em>${r.tag}</em></button>`).join('');
  const panels = d.routes.map((r, i) => `<div class="route" id="rp-${r.id}" role="tabpanel" aria-labelledby="rt-${r.id}"${i === 0 ? '' : ' hidden'}>
    <p class="route-sum">${r.summary}</p>
    ${r.warn ? `<p class="note route-warn">${r.warn}</p>` : ''}
    ${timeline(r)}
    <p class="route-foot">${r.foot}</p>
  </div>`).join('');
  return `<div class="seg" role="tablist" aria-label="1 月 2 日上午怎么走">${tabs}</div><div class="routes">${panels}</div>`;
}

export function checklist() {
  return `<div class="check-wrap">
  <div class="check-head"><div class="row"><b>行前清单</b><span id="ckCount">0 / ${CHECKLIST.length}</span></div><div class="bar"><i id="ckBar"></i></div></div>
  <div class="checks">${CHECKLIST.map(([k, label]) => `<label class="check"><input type="checkbox" data-ck="${k}"><span>${label}</span></label>`).join('')}</div>
  <div class="check-foot"><button type="button" id="ckReset">清空重来</button><small>只保存在你的手机里</small></div>
</div>`;
}

export { SPOTS, DAYS, TRIP };
