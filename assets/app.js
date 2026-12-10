(function () {
  'use strict';

  /* 行前清单：localStorage 持久化 */
  var KEY = 'lushan.trip.checklist.v1';
  var boxes = Array.prototype.slice.call(document.querySelectorAll('[data-ck]'));
  if (boxes.length) {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
    var count = document.getElementById('ckCount');
    var bar = document.getElementById('ckBar');
    var total = boxes.length;
    var groups = Array.prototype.slice.call(document.querySelectorAll('.check-group'));

    function update() {
      var done = boxes.filter(function (b) { return b.checked; }).length;
      if (count) count.textContent = done + ' / ' + total;
      if (bar) bar.style.width = (done / total * 100) + '%';
      groups.forEach(function (g) {
        var all = g.querySelectorAll('[data-ck]');
        var n = 0;
        for (var i = 0; i < all.length; i++) if (all[i].checked) n++;
        var out = g.querySelector('.check-sub span');
        if (out) out.textContent = n + ' / ' + all.length;
      });
    }

    boxes.forEach(function (b) {
      if (saved[b.dataset.ck]) b.checked = true;
      b.addEventListener('change', function () {
        if (b.checked) { saved[b.dataset.ck] = 1; } else { delete saved[b.dataset.ck]; }
        try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
        update();
      });
    });

    var reset = document.getElementById('ckReset');
    if (reset) {
      reset.addEventListener('click', function () {
        saved = {};
        boxes.forEach(function (b) { b.checked = false; });
        try { localStorage.removeItem(KEY); } catch (e) {}
        update();
      });
    }
    update();
  }

  /* 离线缓存：只在 https 或 localhost 注册 */
  var secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && secure) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();

/* 1/2 路线切换 */
(function () {
  var seg = document.querySelector('.seg[role="tablist"]');
  if (!seg) return;
  var tabs = Array.prototype.slice.call(seg.querySelectorAll('[role="tab"]'));
  function pick(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
    if (history.replaceState) history.replaceState(null, '', '#' + tab.id.replace(/^rt-/, ''));
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { pick(tab); });
    tab.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      pick(tabs[(i + d + tabs.length) % tabs.length], true);
    });
  });
  var id = (location.hash || '').replace('#', '');
  var hit = tabs.filter(function (t) { return t.id === 'rt-' + id; })[0];
  if (hit) pick(hit);
})();

/* 地图选择弹层 */
(function () {
  var sheet = null, mask = null, lastFocus = null;
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isWeChat = /MicroMessenger/i.test(navigator.userAgent);
  function urlAmap(q, city) {
    return 'https://uri.amap.com/search?keyword=' + encodeURIComponent(q) + '&city=' + encodeURIComponent(city || '九江') + '&callnative=1';
  }
  function urlApple(q) {
    return 'https://maps.apple.com/?q=' + encodeURIComponent(q);
  }
  function build() {
    mask = document.createElement('div');
    mask.className = 'map-mask';
    sheet = document.createElement('div');
    sheet.className = 'map-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', '选择地图');
    sheet.innerHTML = '<h3 id="mapTitle">地点</h3><p class="ms-sub">选择地图打开</p>' +
      '<a class="map-opt" data-p="amap" target="_blank" rel="noopener">高德地图<span>推荐</span></a>' +
      '<a class="map-opt" data-p="baidu" target="_blank" rel="noopener">百度地图<span>网页版</span></a>' +
      '<a class="map-opt" data-p="apple" target="_blank" rel="noopener">Apple 地图<span>iOS 原生</span></a>' +
      '<button type="button" class="map-cancel">取消</button>' +
      '<p class="map-hint">微信里打不开，点右上角用浏览器打开</p>';
    document.body.appendChild(mask);
    document.body.appendChild(sheet);
    sheet.querySelector('.map-cancel').addEventListener('click', close);
    mask.addEventListener('click', close);
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('.map-opt')) setTimeout(close, 120);
    });
  }
  function close() {
    if (!sheet) return;
    sheet.classList.remove('on');
    mask.classList.remove('on');
    document.body.style.overflow = '';
    setTimeout(function () {
      sheet.hidden = true;
      mask.hidden = true;
    }, 240);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function open(name, q, city) {
    if (!sheet) build();
    lastFocus = document.activeElement;
    sheet.hidden = false;
    mask.hidden = false;
    sheet.querySelector('#mapTitle').textContent = name;
    sheet.querySelector('[data-p="amap"]').href = urlAmap(q, city);
    sheet.querySelector('[data-p="baidu"]').href = 'https://map.baidu.com/search/' + encodeURIComponent(q);
    sheet.querySelector('[data-p="apple"]').href = urlApple(q);
    document.body.style.overflow = 'hidden';
    void sheet.offsetHeight;
    sheet.classList.add('on');
    mask.classList.add('on');
    sheet.querySelector('.map-opt').focus();
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet && !sheet.hidden) close();
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-map]') : null;
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var q = a.getAttribute('data-q');
    if (isIOS && !isWeChat) {
      location.href = urlApple(q);
      return;
    }
    open(a.getAttribute('data-name') || q, q, a.getAttribute('data-city'));
  });
})();

/* 预算计算 */
(function () {
  var calc = document.getElementById('budget');
  if (!calc) return;
  var KEY = 'lushan.trip.budget.v1';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  function val(v, min, max, fallback) {
    v = Number(v);
    return isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
  }
  var pax = val(saved.pax, 1, 6, 2);
  var transport = val(saved.transport, 0, 1000, 190);
  if (transport !== 190 && transport !== 90) transport = 190;
  var cable = val(saved.cable, 0, 1000, 0);
  if (cable !== 0 && cable !== 80) cable = 0;
  var hotelR = document.getElementById('hotelRange');
  var goR = document.getElementById('goRange');
  var backR = document.getElementById('backRange');
  var paxOut = document.getElementById('paxOut');
  var totalOut = document.getElementById('totalOut');
  var perOut = document.getElementById('perOut');
  var hotelOut = document.getElementById('hotelOut');
  var goOut = document.getElementById('goOut');
  var backOut = document.getElementById('backOut');
  hotelR.value = val(saved.hotel, 50, 500, 200);
  goR.value = val(saved.go, 0, 600, 300);
  backR.value = val(saved.back, 0, 600, 300);
  calc.querySelectorAll('.calc-opts').forEach(function (group) {
    var g = group.dataset.group;
    var v = g === 'transport' ? transport : g === 'cable' ? cable : null;
    group.querySelectorAll('.opt').forEach(function (o) {
      o.setAttribute('aria-pressed', Number(o.dataset.val) === v ? 'true' : 'false');
    });
  });
  var bd = {
    ticket: document.getElementById('bdTicket'),
    travel: document.getElementById('bdTravel'),
    transport: document.getElementById('bdTransport'),
    cable: document.getElementById('bdCable'),
    hotel: document.getElementById('bdHotel'),
    meal: document.getElementById('bdMeal')
  };
  var fmt = function (n) { return '¥' + n.toLocaleString('zh-CN'); };
  function render() {
    var hotel = Number(hotelR.value);
    var travelUnit = Number(goR.value) + Number(backR.value);
    var rooms = Math.ceil(pax / 2);
    var ticket = 160 * pax;
    var travel = travelUnit * pax;
    var trans = transport * pax;
    var cab = cable * pax;
    var stay = rooms * hotel;
    var meal = 100 * pax * 2;
    var total = ticket + travel + trans + cab + stay + meal;
    paxOut.textContent = pax;
    hotelOut.textContent = fmt(hotel);
    goOut.textContent = fmt(Number(goR.value));
    backOut.textContent = fmt(Number(backR.value));
    bd.ticket.textContent = fmt(ticket);
    bd.travel.textContent = fmt(travel);
    bd.transport.textContent = fmt(trans);
    bd.cable.textContent = fmt(cab);
    bd.hotel.textContent = fmt(stay);
    bd.meal.textContent = fmt(meal);
    totalOut.textContent = total.toLocaleString('zh-CN');
    perOut.textContent = fmt(Math.round(total / pax));
    calc.querySelectorAll('[data-step]').forEach(function (b) {
      b.disabled = (b.dataset.step === '-1' && pax <= 1) || (b.dataset.step === '1' && pax >= 6);
    });
    try {
      localStorage.setItem(KEY, JSON.stringify({
        pax: pax,
        hotel: Number(hotelR.value),
        go: Number(goR.value),
        back: Number(backR.value),
        transport: transport,
        cable: cable
      }));
    } catch (e) {}
  }
  calc.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      pax = Math.min(6, Math.max(1, pax + Number(b.dataset.step)));
      render();
    });
  });
  [hotelR, goR, backR].forEach(function (r) {
    r.addEventListener('input', render);
  });
  calc.querySelectorAll('.calc-opts').forEach(function (group) {
    var opts = group.querySelectorAll('.opt');
    opts.forEach(function (opt) {
      opt.addEventListener('click', function () {
        opts.forEach(function (o) { o.setAttribute('aria-pressed', o === opt ? 'true' : 'false'); });
        var v = Number(opt.dataset.val);
        var g = group.dataset.group;
        if (g === 'transport') transport = v;
        if (g === 'cable') cable = v;
        render();
      });
    });
  });
  render();
})();

/* 时间轴手风琴：默认只展开离当前时间最近的一个节点 */
(function () {
  var lists = Array.prototype.slice.call(document.querySelectorAll('.tl[data-date]'));
  if (!lists.length) return;

  function parse(dateStr, timeStr) {
    var d = dateStr.split('-'), t = timeStr.split(':');
    return new Date(+d[0], +d[1] - 1, +d[2], parseInt(t[0], 10), parseInt(t[1], 10), 0).getTime();
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  var models = lists.map(function (tl) {
    tl.classList.add('snap');
    var date = tl.getAttribute('data-date');
    var rows = Array.prototype.slice.call(tl.querySelectorAll('li[data-time]')).map(function (el) {
      return { el: el, t: parse(el.getAttribute('data-date') || date, el.getAttribute('data-time')), btn: el.querySelector('.tl-fold') };
    });
    var nowLi = document.createElement('li');
    nowLi.className = 'tl-now';
    nowLi.setAttribute('aria-hidden', 'true');
    rows.forEach(function (r) { r.btn.hidden = false; });
    return { tl: tl, alt: !!tl.closest('.routes'), date: date, rows: rows, nowLi: nowLi, pick: null };
  });

  function nearest(m, t) {
    var best = -1, bestD = Infinity;
    m.rows.forEach(function (r, i) {
      var d = Math.abs(r.t - t);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }

  /* 「现在」分隔线：行程当天只显示时间，其他日子补日期 */
  function nowLabel(now, date) {
    var sameDay = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) === date;
    return sameDay
      ? '现在 · ' + pad(now.getHours()) + ':' + pad(now.getMinutes())
      : '现在 · ' + (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日 ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
  }

  function render(m, now) {
    var t = now.getTime();
    var open = m.pick === null ? nearest(m, t) : m.pick;
    m.rows.forEach(function (r, i) {
      var on = i === open;
      r.el.classList.toggle('collapsed', !on);
      r.btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    });

    if (!m.alt) return;
    m.nowLi.textContent = nowLabel(now, m.date);
    var idx = 0;
    while (idx < m.rows.length && m.rows[idx].t <= t) idx++;
    var anchor = m.rows[idx] ? m.rows[idx].el : null;
    if (anchor) m.tl.insertBefore(m.nowLi, anchor);
    else m.tl.appendChild(m.nowLi);
  }

  /* 同一页的顺序时间轴（如交通页去程/返程）共用一条「现在」分隔线 */
  var flow = models.filter(function (m) { return !m.alt; });
  function flowDivider(now) {
    if (!flow.length) return;
    var t = now.getTime();
    var host = null, anchor = null;
    for (var i = 0; i < flow.length; i++) {
      var m = flow[i], idx = 0;
      while (idx < m.rows.length && m.rows[idx].t <= t) idx++;
      if (idx < m.rows.length) { host = m; anchor = m.rows[idx].el; break; }
      if (i === flow.length - 1) { host = m; anchor = null; }
    }
    if (!host) return;
    flow.forEach(function (m) {
      if (m !== host && m.nowLi.parentNode) m.nowLi.parentNode.removeChild(m.nowLi);
    });
    host.nowLi.textContent = nowLabel(now, host.date);
    if (anchor) host.tl.insertBefore(host.nowLi, anchor);
    else host.tl.appendChild(host.nowLi);
  }

  models.forEach(function (m) {
    m.tl.addEventListener('click', function (e) {
      var li = e.target.closest ? e.target.closest('li[data-time]') : null;
      if (!li || !m.tl.contains(li)) return;
      if (e.target.closest('a')) return;
      var idx = -1;
      for (var i = 0; i < m.rows.length; i++) if (m.rows[i].el === li) idx = i;
      if (idx < 0) return;
      var isOpen = !li.classList.contains('collapsed');
      /* 展开态只有头部或按钮可收起，点正文不误触 */
      if (isOpen && !e.target.closest('.tl-head') && !e.target.closest('.tl-fold')) return;
      m.pick = isOpen ? -1 : idx;
      render(m, new Date());
    });
  });

  function tick() {
    var now = new Date();
    models.forEach(function (m) { render(m, now); });
    flowDivider(now);
  }
  tick();
  /* 首屏折叠不做动画：强制回流后再打开过渡 */
  lists.forEach(function (tl) { void tl.offsetHeight; });
  lists.forEach(function (tl) { tl.classList.remove('snap'); });
  setInterval(tick, 60000);
})();

/* 封面：首页和景点详情，点封面从相册选图，图片只存在本机 */
(function () {
  function encode(img, maxW, maxH, quality) {
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    var scale = Math.min(1, maxW / iw, maxH / ih);
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(iw * scale));
    c.height = Math.max(1, Math.round(ih * scale));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', quality);
  }
  function save(key, src) {
    try { localStorage.setItem(key, src); return true; } catch (e) { return false; }
  }
  function setup(opt) {
    var host = opt.host, img = opt.img, key = opt.key, custom = false;
    var defaultSrc = img.getAttribute('src') || '';
    var upLabel = opt.label || '换封面';
    var resetLabel = opt.resetLabel || '恢复默认';
    var upAria = opt.aria || '从相册换封面';
    var resetAria = opt.resetAria || '恢复默认封面';

    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.className = 'sr';
    input.tabIndex = -1;
    input.setAttribute('aria-hidden', 'true');
    host.appendChild(input);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = opt.btnClass;
    btn.textContent = upLabel;
    btn.setAttribute('aria-label', upAria);
    opt.btnHost.appendChild(btn);

    function setCustom(src) {
      img.src = src;
      img.hidden = false;
      host.classList.add('has-cover');
      custom = true;
      btn.textContent = resetLabel;
      btn.setAttribute('aria-label', resetAria);
    }
    function clearCustom() {
      if (defaultSrc) {
        img.src = defaultSrc;
        img.hidden = false;
      } else {
        img.hidden = true;
        img.removeAttribute('src');
      }
      host.classList.remove('has-cover');
      custom = false;
      btn.textContent = upLabel;
      btn.setAttribute('aria-label', upAria);
      try { localStorage.removeItem(key); } catch (e) {}
    }
    function handle(file) {
      if (!file || (file.type && file.type.indexOf('image/') !== 0)) return;
      var url;
      try { url = URL.createObjectURL(file); } catch (e) { return; }
      var im = new Image();
      im.onload = function () {
        var src = encode(im, opt.maxW, opt.maxH, 0.8);
        if (src.length > 1600000) src = encode(im, Math.round(opt.maxW * .75), Math.round(opt.maxH * .75), 0.72);
        /* 存不下就换更小一档；仍失败也先显示，本机额度恢复后再存 */
        if (!save(key, src)) {
          src = encode(im, Math.round(opt.maxW * .6), Math.round(opt.maxH * .6), 0.68);
          save(key, src);
        }
        URL.revokeObjectURL(url);
        setCustom(src);
      };
      im.onerror = function () { URL.revokeObjectURL(url); };
      im.src = url;
    }

    input.addEventListener('change', function () {
      handle(input.files && input.files[0]);
      input.value = '';
    });
    btn.addEventListener('click', function () {
      if (custom) clearCustom(); else input.click();
    });
    /* 整块封面都可点：链接、按钮等交互元素除外 */
    host.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a,button,input,label,select,textarea')) return;
      input.click();
    });

    var saved = '';
    try { saved = localStorage.getItem(key) || ''; } catch (e) {}
    if (saved.indexOf('data:image/') === 0) setCustom(saved);
  }

  var mast = document.querySelector('.masthead');
  var mastImg = document.getElementById('coverPhoto');
  if (mast && mastImg) {
    setup({
      host: mast, img: mastImg, btnHost: mast.querySelector('.mast-top'), btnClass: 'mast-cover',
      key: 'lushan.trip.cover.v1', maxW: 1280, maxH: 1600
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('.cover[data-cover]'), function (c) {
    var im = c.querySelector('.cover-photo');
    if (!im) return;
    setup({
      host: c, img: im, btnHost: c, btnClass: 'cover-btn',
      key: 'lushan.trip.spotcover.v1.' + c.getAttribute('data-cover'), maxW: 1280, maxH: 900
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('.shot[data-shot]'), function (sh) {
    var im = sh.querySelector('.shot-photo');
    if (!im) return;
    setup({
      host: sh, img: im, btnHost: sh, btnClass: 'shot-btn',
      key: 'lushan.trip.shot.v1.' + sh.getAttribute('data-shot'), maxW: 640, maxH: 640,
      label: '换图', resetLabel: '恢复', aria: '从相册换这张图', resetAria: '恢复默认图'
    });
  });
})();
