import { TRIP, DAYS, SPOTS, CHECKLIST, MAP } from './data.mjs';

const GLYPH = { sun: 'sun', peak: 'peak', water: 'water', gorge: 'gorge', lake: 'lake', house: 'house', temple: 'temple' };

export function amapUrl(q, city) {
  return 'https://uri.amap.com/search?keyword=' + encodeURIComponent(q) + '&city=' + encodeURIComponent(city || '九江') + '&callnative=1';
}

export function mlink(text, key) {
  const m = MAP[key] || { q: key || text, city: '九江' };
  return `<a class="mlink" href="${amapUrl(m.q, m.city)}" target="_blank" rel="noopener" data-map data-q="${m.q}" data-city="${m.city}" data-name="${text}" aria-haspopup="dialog" aria-label="地图：${text}">${text}</a>`;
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

const TOOLS = [
  { href: 'backup.html', label: '应急', sub: '停运 · 封山', path: '<path d="M12 3l9 17H3z"/><path d="M12 9v5M12 17v.5"/>' },
  { href: 'budget.html', label: '预算', sub: '花多少钱', path: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/>' },
  { href: 'checklist.html', label: '清单', sub: '要办 · 装备', path: '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>' },
  { href: 'spots.html', label: '景点', sub: '8 个 · 索引', path: '<path d="M3 19.5L9 8l4.5 7.5L16 12l5 7.5z"/><path d="M12.5 5.5h.01"/>' }
];

function toolEntries() {
  return `<nav class="mast-tools" aria-label="工具入口">${TOOLS.map(t => `
    <a href="${t.href}"><svg viewBox="0 0 24 24" aria-hidden="true">${t.path}</svg><span>${t.label}</span><small>${t.sub}</small></a>`).join('')}
  </nav>`;
}

export function topbar({ back, title, backLabel = '返回' }) {
  return `<header class="topbar">
  <a class="back" href="${back}" aria-label="${backLabel}">←</a>
  <span class="topbar-title">${title}</span>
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
  <div class="legal">本页为旅行者整理的攻略，非景区官方站点。</div>
</div></footer>`;
}

export function sprite() { return SPRITE; }

export function page({ title, desc, body, footer = false, back, barTitle, backLabel }) {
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
<body>
<a class="skip" href="#main">跳到正文</a>
${bar}
<main id="main">${body}</main>
${footer ? foot() : ''}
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

export function timeline(d, iso) {
  return `<ol class="tl" data-date="${iso || d.iso}">${d.items.map(it => {
    const title = it.maps ? mlinkSegs(it.title, it.maps) : it.map ? mlink(it.title, it.map) : it.title;
    return `
  <li${it.hi ? ' class="hi"' : ''}${it.date ? ` data-date="${it.date}"` : ''} data-time="${it.time}">
    <div class="tl-head"><time>${it.time}</time><span class="tt">${title}</span></div>
    <div class="tl-body">
      <div class="tl-body-in">
        <p>${linkify(it.text)}</p>
        ${it.cost ? `<span class="cost">${it.cost}</span>` : ''}
        ${it.spot ? `<a class="go" href="spot-${it.spot}.html">看详情</a>` : ''}
      </div>
    </div>
    <button type="button" class="tl-fold" aria-expanded="true" aria-label="展开或收起该节点" hidden></button>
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
  </svg><img class="mast-photo" id="coverPhoto" alt="" hidden></div>
  <div class="mast-inner">
    <div class="mast-top"><span>NEXT STOP</span></div>
    <p class="mast-kicker">深圳出发 · 元旦 2 天</p>
    <h1>庐山</h1>
    <p class="mast-dates">${TRIP.dates} · 山上住 1 晚</p>
    <p class="mast-quote">不识庐山真面目，只缘身在此山中。</p>
    ${toolEntries()}
  </div>
</header>`;
}

const COVER_PALETTES = {
  sun:    { sky: ['#1c130e', '#5a2f1d', '#d08048'], glow: '#ffd9a0', r: ['#7a4a30', '#4a2c1e', '#241511'] },
  peak:   { sky: ['#0a1712', '#1e4234', '#6f9678'], glow: '#d8ecd0', r: ['#3f6650', '#2a4838', '#14261d'] },
  water:  { sky: ['#0a1a1e', '#1c4650', '#6fa0a8'], glow: '#cfe8e4', r: ['#2f5a56', '#1e3d3a', '#0f2422'] },
  gorge:  { sky: ['#0c1712', '#224536', '#7a9a72'], glow: '#d8e6c8', r: ['#3d5c44', '#27402f', '#13221a'] },
  lake:   { sky: ['#0a1620', '#1e3d52', '#6e94a6'], glow: '#d6e4e6', r: ['#33566b', '#223c4d', '#11222e'] },
  leaf:   { sky: ['#101b0f', '#2c4a24', '#8aa060'], glow: '#e6e2b8', r: ['#46603a', '#2e4227', '#172317'] },
  house:  { sky: ['#17100a', '#4a3222', '#b58252'], glow: '#f4d6a2', r: ['#6b4a33', '#46301f', '#241811'] },
  temple: { sky: ['#171106', '#4a3417', '#b98c48'], glow: '#ffe2a8', r: ['#77552c', '#4d371c', '#271b0d'] }
};

/* 景点封面明信片：按类型换色调，SVG 零请求；img 层留给访客相册图 */
export function spotCover(s) {
  const p = COVER_PALETTES[s.glyph] || COVER_PALETTES.peak;
  return `<div class="cover" data-cover="${s.slug}">
  <div class="cover-art" aria-hidden="true"><svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="csSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".48" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${p.sky[2]}"/></linearGradient>
      <radialGradient id="csGlow"><stop offset="0" stop-color="${p.glow}" stop-opacity=".85"/><stop offset=".5" stop-color="${p.glow}" stop-opacity=".25"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
      <linearGradient id="csR1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.r[0]}"/><stop offset="1" stop-color="${p.r[1]}"/></linearGradient>
      <linearGradient id="csR2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.r[1]}"/><stop offset="1" stop-color="${p.r[2]}"/></linearGradient>
    </defs>
    <rect width="640" height="320" fill="url(#csSky)"/>
    <circle cx="520" cy="128" r="120" fill="url(#csGlow)"/>
    <circle cx="520" cy="128" r="18" fill="${p.glow}" opacity=".9"/>
    <path d="M0 198 L54 170 L104 188 L158 154 L214 180 L272 150 L334 176 L394 146 L454 174 L516 152 L572 178 L640 158 L640 320 L0 320Z" fill="url(#csR1)" opacity=".92"/>
    <path d="M0 236 C58 220 110 236 168 224 C228 212 278 232 338 220 C396 210 446 228 506 216 C564 206 606 222 640 214 L640 320 L0 320Z" fill="url(#csR2)"/>
    <path d="M0 282 C72 268 136 282 208 274 C284 264 348 280 424 270 C494 262 566 276 640 266 L640 320 L0 320Z" fill="${p.r[2]}"/>
  </svg></div>
  <img class="cover-photo" src="assets/photos/cover-${s.slug}.jpg" alt="" decoding="async">
  <span class="cover-name">${s.name}</span>
</div>`;
}

/* 拍照点缩略图：小尺寸 SVG 占位，选中色调；img 层留给访客相册图 */
export function shotThumb(s, i) {
  const p = COVER_PALETTES[s.glyph] || COVER_PALETTES.peak;
  const id = `sh-${s.slug}-${i}`;
  const sx = 62 + (i % 3) * 9;
  const h = [34, 40, 30][i % 3];
  return `<svg viewBox="0 0 96 72" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".55" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${p.sky[2]}"/></linearGradient>
          <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.r[0]}"/><stop offset="1" stop-color="${p.r[2]}"/></linearGradient>
        </defs>
        <rect width="96" height="72" fill="url(#${id}s)"/>
        <circle cx="${sx}" cy="20" r="8" fill="${p.glow}" opacity=".85"/>
        <path d="M0 ${h + 18} L18 ${h + 4} L34 ${h + 14} L52 ${h} L70 ${h + 12} L84 ${h + 6} L96 ${h + 14} L96 72 L0 72Z" fill="url(#${id}r)" opacity=".95"/>
        <path d="M0 ${h + 30} C16 ${h + 24} 32 ${h + 32} 48 ${h + 26} C64 ${h + 22} 80 ${h + 30} 96 ${h + 26} L96 72 L0 72Z" fill="${p.r[2]}"/>
      </svg>`;
}

export function routes(d) {
  const tabs = d.routes.map((r, i) => `<button type="button" role="tab" id="rt-${r.id}" aria-controls="rp-${r.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${r.label}<em>${r.tag}</em></button>`).join('');
  const panels = d.routes.map((r, i) => `<div class="route" id="rp-${r.id}" role="tabpanel" aria-labelledby="rt-${r.id}"${i === 0 ? '' : ' hidden'}>
    <p class="route-sum">${r.summary}</p>
    ${r.warn ? `<p class="note route-warn">${r.warn}</p>` : ''}
    ${timeline(r, d.iso)}
    <p class="route-foot">${r.foot}</p>
  </div>`).join('');
  return `<div class="seg" role="tablist" aria-label="1 月 2 日上午怎么走">${tabs}</div><div class="routes">${panels}</div>`;
}

export function checklist() {
  const total = CHECKLIST.reduce((n, g) => n + g.items.length, 0);
  return `<div class="check-wrap">
  <div class="check-head"><div class="row"><b>行前清单</b><span id="ckCount">0 / ${total}</span></div><div class="bar"><i id="ckBar"></i></div></div>
  ${CHECKLIST.map(g => `<div class="check-group">
    <div class="check-sub"><b>${g.title}</b><span>0 / ${g.items.length}</span></div>
    <div class="checks">${g.items.map(([k, label]) => `<label class="check"><input type="checkbox" data-ck="${k}"><span>${label}</span></label>`).join('')}</div>
  </div>`).join('\n  ')}
  <div class="check-foot"><button type="button" id="ckReset">清空重来</button><small>只保存在你的手机里</small></div>
</div>`;
}

export { SPOTS, DAYS, TRIP };
