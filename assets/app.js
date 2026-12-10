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

    function update() {
      var done = boxes.filter(function (b) { return b.checked; }).length;
      if (count) count.textContent = done + ' / ' + total;
      if (bar) bar.style.width = (done / total * 100) + '%';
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
  var pax = 2, hotel = 380, transport = 190, cable = 0;
  var paxOut = document.getElementById('paxOut');
  var totalOut = document.getElementById('totalOut');
  var perOut = document.getElementById('perOut');
  var bd = {
    ticket: document.getElementById('bdTicket'),
    transport: document.getElementById('bdTransport'),
    cable: document.getElementById('bdCable'),
    hotel: document.getElementById('bdHotel'),
    meal: document.getElementById('bdMeal')
  };
  var fmt = function (n) { return '¥' + n.toLocaleString('zh-CN'); };
  function render() {
    var rooms = Math.ceil(pax / 2);
    var ticket = 160 * pax;
    var trans = transport * pax;
    var cab = cable * pax;
    var stay = rooms * hotel;
    var meal = 100 * pax * 2;
    var total = ticket + trans + cab + stay + meal;
    paxOut.textContent = pax;
    bd.ticket.textContent = fmt(ticket);
    bd.transport.textContent = fmt(trans);
    bd.cable.textContent = fmt(cab);
    bd.hotel.textContent = fmt(stay);
    bd.meal.textContent = fmt(meal);
    totalOut.textContent = total.toLocaleString('zh-CN');
    perOut.textContent = fmt(Math.round(total / pax));
    calc.querySelectorAll('[data-step]').forEach(function (b) {
      b.disabled = (b.dataset.step === '-1' && pax <= 1) || (b.dataset.step === '1' && pax >= 6);
    });
  }
  calc.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      pax = Math.min(6, Math.max(1, pax + Number(b.dataset.step)));
      render();
    });
  });
  calc.querySelectorAll('.calc-opts').forEach(function (group) {
    var opts = group.querySelectorAll('.opt');
    opts.forEach(function (opt) {
      opt.addEventListener('click', function () {
        opts.forEach(function (o) { o.setAttribute('aria-pressed', o === opt ? 'true' : 'false'); });
        var v = Number(opt.dataset.val);
        var g = group.dataset.group;
        if (g === 'hotel') hotel = v;
        if (g === 'transport') transport = v;
        if (g === 'cable') cable = v;
        render();
      });
    });
  });
  render();
})();
