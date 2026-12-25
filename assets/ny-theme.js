/* ============================================================
   New Year decorations — assets/ny-theme.js
   Self-contained: builds snow, a garland of lights, a festive
   greeting with a live countdown to New Year, and a toggle.
   State is persisted in localStorage ('ny_deco');
   default = ON for the holiday season.
   ============================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'ny_deco';
  var root = document.documentElement;
  var countTimer = null;
  var toggleBtn = null;

  function getEnabled() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      return v !== 'off'; // default ON
    } catch (e) {
      return true;
    }
  }

  function setEnabled(on) {
    if (on) {
      root.classList.add('ny-on');
      root.classList.remove('ny-off');
      buildAll();
    } else {
      root.classList.add('ny-off');
      root.classList.remove('ny-on');
      clearAll();
    }
    try { localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off'); } catch (e) {}
    updateToggle();
  }

  /* ---------- Snow ---------- */
  function buildSnow() {
    if (document.querySelector('.ny-snow')) return;
    var layer = document.createElement('div');
    layer.className = 'ny-snow';
    layer.setAttribute('aria-hidden', 'true');
    var count = Math.min(72, Math.max(28, Math.round(window.innerWidth / 18)));
    var html = '';
    for (var i = 0; i < count; i++) {
      var size = (3 + Math.random() * 7).toFixed(1);   // 3–10px
      var left = (Math.random() * 100).toFixed(2);      // vw
      var dur = (6 + Math.random() * 9).toFixed(2);     // 6–15s
      var delay = (-Math.random() * 15).toFixed(2);     // start mid-fall
      var drift = (Math.random() * 90 - 45).toFixed(1); // -45..45px
      var op = (0.45 + Math.random() * 0.5).toFixed(2);
      html += '<span class="ny-flake" style="'
        + 'left:' + left + 'vw;'
        + 'width:' + size + 'px;height:' + size + 'px;'
        + 'opacity:' + op + ';'
        + 'animation-duration:' + dur + 's;'
        + 'animation-delay:' + delay + 's;'
        + '--nx:' + drift + 'px;"></span>';
    }
    layer.innerHTML = html;
    document.body.appendChild(layer);
  }

  /* ---------- Garland of lights ---------- */
  function buildGarland() {
    if (document.querySelector('.ny-garland')) return;
    var wrap = document.createElement('div');
    wrap.className = 'ny-garland';
    wrap.setAttribute('aria-hidden', 'true');
    var colors = ['#ff4d5e', '#ffd23f', '#43e07a', '#4db5ff', '#ff8ad8', '#fff3b0'];
    var count = Math.min(64, Math.max(14, Math.round(window.innerWidth / 22)));
    var html = '';
    for (var i = 0; i < count; i++) {
      var c = colors[i % colors.length];
      var delay = (Math.random() * 1.8).toFixed(2);
      var dur = (1.3 + Math.random() * 1.2).toFixed(2);
      html += '<span class="ny-bulb" style="color:' + c
        + ';animation-delay:' + delay + 's;animation-duration:' + dur + 's;"></span>';
    }
    wrap.innerHTML = html;
    document.body.appendChild(wrap);
  }

  /* ---------- Greeting + countdown ---------- */
  function nextNewYear() {
    var now = new Date();
    var year = now.getFullYear();
    var target = new Date(year + 1, 0, 1, 0, 0, 0, 0);
    return { target: target, year: year + 1 };
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function tickCountdown(g, target) {
    var dEl = g.querySelector('[data-d]');
    var hEl = g.querySelector('[data-h]');
    var mEl = g.querySelector('[data-m]');
    var sEl = g.querySelector('[data-s]');
    var h2 = g.querySelector('h2');
    function tick() {
      var diff = target - new Date();
      if (diff <= 0) {
        if (h2) h2.textContent = '🎉 С Новым ' + target.getFullYear() + ' годом! 🎉';
        dEl.textContent = '0'; hEl.textContent = '00'; mEl.textContent = '00'; sEl.textContent = '00';
        if (countTimer) { clearInterval(countTimer); countTimer = null; }
        return;
      }
      var sec = Math.floor(diff / 1000);
      dEl.textContent = Math.floor(sec / 86400);
      hEl.textContent = pad(Math.floor((sec % 86400) / 3600));
      mEl.textContent = pad(Math.floor((sec % 3600) / 60));
      sEl.textContent = pad(sec % 60);
    }
    tick();
    countTimer = setInterval(tick, 1000);
  }

  function buildGreeting() {
    if (document.querySelector('.ny-greeting')) return;
    var host = document.querySelector('.landing') || document.querySelector('.card');
    if (!host) return;

    var ny = nextNewYear();
    var g = document.createElement('div');
    g.className = 'ny-greeting';
    g.innerHTML =
      '<h2>🎄 С Новым ' + ny.year + ' годом! 🎁</h2>' +
      '<div class="ny-count">' +
        '<span class="ny-unit"><span class="ny-num" data-d>--</span><span class="ny-lab">дней</span></span>' +
        '<span class="ny-sep">:</span>' +
        '<span class="ny-unit"><span class="ny-num" data-h>--</span><span class="ny-lab">часов</span></span>' +
        '<span class="ny-sep">:</span>' +
        '<span class="ny-unit"><span class="ny-num" data-m>--</span><span class="ny-lab">мин</span></span>' +
        '<span class="ny-sep">:</span>' +
        '<span class="ny-unit"><span class="ny-num" data-s>--</span><span class="ny-lab">сек</span></span>' +
      '</div>';

    host.insertBefore(g, host.firstChild);
    tickCountdown(g, ny.target);
  }

  /* ---------- Toggle ---------- */
  function buildToggle() {
    if (toggleBtn) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ny-toggle';
    btn.addEventListener('click', function () {
      setEnabled(root.classList.contains('ny-off'));
    });
    document.body.appendChild(btn);
    toggleBtn = btn;
    updateToggle();
  }

  function updateToggle() {
    if (!toggleBtn) return;
    var on = !root.classList.contains('ny-off');
    toggleBtn.textContent = on ? '❄️' : '🚫';
    toggleBtn.setAttribute('aria-label', on
      ? 'Выключить новогодние украшения'
      : 'Включить новогодние украшения');
    toggleBtn.title = on ? 'Новогодние украшения: вкл' : 'Новогодние украшения: выкл';
  }

  /* ---------- Build / teardown ---------- */
  function buildAll() {
    buildSnow();
    buildGarland();
    buildGreeting();
  }

  function clearAll() {
    var s = document.querySelector('.ny-snow'); if (s) s.remove();
    var g = document.querySelector('.ny-garland'); if (g) g.remove();
    var gr = document.querySelector('.ny-greeting');
    if (gr && gr._timer) { clearInterval(gr._timer); }
    if (gr) gr.remove();
    if (countTimer) { clearInterval(countTimer); countTimer = null; }
  }

  function init() {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', init, { once: true });
      return;
    }
    buildToggle();
    if (getEnabled()) {
      root.classList.add('ny-on');
      buildAll();
    } else {
      root.classList.add('ny-off');
    }
    updateToggle();
  }

  init();
})();
