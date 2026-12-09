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
