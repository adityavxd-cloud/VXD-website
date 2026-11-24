/* ===== Liquid Glass Navbar (vanilla JS port) ===== */
(function () {
  'use strict';

  function init() {
    var navLinks = document.getElementById('navLinks');
    if (!navLinks) return;

    // Collect page links (exclude CTA button)
    var links = Array.prototype.slice.call(navLinks.querySelectorAll('a')).filter(function (a) {
      return !a.classList.contains('nav-cta');
    });
    if (!links.length) return;

    // Build liquid nav container
    var lnav = document.createElement('div');
    lnav.className = 'lnav';
    var glass = document.createElement('span');
    glass.className = 'lnav-glass';
    glass.setAttribute('aria-hidden', 'true');
    var drop = document.createElement('span');
    drop.className = 'lnav-drop';
    drop.setAttribute('aria-hidden', 'true');
    lnav.appendChild(glass);
    lnav.appendChild(drop);

    // Move links into lnav (keep CTA outside)
    links.forEach(function (a) { lnav.appendChild(a); });
    navLinks.insertBefore(lnav, navLinks.firstChild);

    // State
    var state = {
      // drop physics: center x, width, scaleY
      x: 0, tx: 0, w: 0, tw: 0, sy: 1, vsy: 0,
      ready: false,
      active: -1,
      raf: 0,
      last: 0
    };

    function itemMetrics(a) {
      return {
        cx: a.offsetLeft + a.offsetWidth / 2,
        w: a.offsetWidth + 8,
        h: a.offsetHeight
      };
    }

    function findActive() {
      var path = location.pathname.split('/').pop() || 'index.html';
      var hash = location.hash;
      for (var i = 0; i < links.length; i++) {
        var href = links[i].getAttribute('href') || '';
        if (href.charAt(0) === '#') {
          if ((path === 'index.html' || path === '') && hash === href) return i;
        } else if (href === path || path.endsWith('/' + href) || href === path) {
          return i;
        }
      }
      // index home link fallback
      if (path === 'index.html' || path === '') {
        for (var j = 0; j < links.length; j++) {
          var h2 = links[j].getAttribute('href') || '';
          if (h2 === '#home' || h2 === 'index.html') return j;
        }
      }
      return 0;
    }

    function setActive(i, animate) {
      links.forEach(function (a, idx) {
        if (idx === i) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      state.active = i;
      var m = itemMetrics(links[i]);
      state.tx = m.cx;
      state.tw = m.w;
      if (!state.ready) {
        state.x = state.tx; state.w = state.tw;
        state.ready = true;
        render();
      } else if (animate !== false) {
        kick();
      }
    }

    function render() {
      drop.style.width = state.w + 'px';
      drop.style.transform = 'translateX(' + (state.x - state.w / 2) + 'px) scaleY(' + state.sy + ')';
    }

    function kick() {
      if (state.raf) return;
      state.last = performance.now();
      var tick = function (now) {
        var dt = Math.min((now - state.last) / 1000, 1 / 30);
        state.last = now;
        // spring for x and width
        var kx = 210, cx = 22;
        var kv = 260, cv = 14;
        state._vx = (state._vx || 0) + (kx * (state.tx - state.x) - cx * (state._vx || 0)) * dt;
        state.x += state._vx * dt;
        state._vw = (state._vw || 0) + (kv * (state.tw - state.w) - cv * (state._vw || 0)) * dt;
        state.w += state._vw * dt;
        // squash & stretch based on velocity
        var targetSy = 1 - Math.min(Math.abs(state._vx) / 2500, 0.18);
        state.vsy += (300 * (targetSy - state.sy) - 10 * state.vsy) * dt;
        state.sy += state.vsy * dt;
        render();
        var settled = Math.abs(state.tx - state.x) < 0.4 && Math.abs(state.tw - state.w) < 0.4 && Math.abs(state._vx || 0) < 4 && Math.abs(state.vsy) < 0.02;
        if (!settled) state.raf = requestAnimationFrame(tick);
        else { state.raf = 0; state._vx = 0; state._vw = 0; }
      };
      state.raf = requestAnimationFrame(tick);
    }

    // Ripple on pointer down
    function ripple(x, y) {
      var r = document.createElement('span');
      r.className = 'lnav-ripple';
      r.style.left = x + 'px';
      r.style.top = y + 'px';
      lnav.appendChild(r);
      setTimeout(function () { r.remove(); }, 700);
    }

    // Icon fx animation class
    function playFx(a, kind) {
      a.classList.remove('lnav-fx');
      void a.offsetWidth; // restart animation
      a.classList.add('lnav-fx-' + kind);
      setTimeout(function () { a.classList.remove('lnav-fx-' + kind); }, 900);
    }

    // Synth plip sound
    var audioCtx = null;
    function plip() {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = audioCtx || new AC();
        var ctx = audioCtx;
        if (ctx.state === 'suspended') ctx.resume();
        var t = ctx.currentTime;
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(420 + Math.random() * 80, t);
        o.frequency.exponentialRampToValueAtTime(1500, t + 0.07);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.14, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + 0.18);
      } catch (e) {}
    }

    // Wire events
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        var r = lnav.getBoundingClientRect();
        ripple(e.clientX - r.left, e.clientY - r.top);
        plip();
        playFx(a, 'pop');
        setActive(i);
        // let hash links work naturally; for page links normal nav happens
      });
    });

    lnav.addEventListener('pointerdown', function (e) {
      if (e.target === lnav || e.target === glass || e.target === drop) {
        var r = lnav.getBoundingClientRect();
        ripple(e.clientX - r.left, e.clientY - r.top);
      }
    });

    // Re-measure on resize
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        state.ready = false;
        setActive(state.active >= 0 ? state.active : findActive(), false);
      }, 120);
    });

    // Fonts loading can change widths
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        state.ready = false;
        setActive(state.active >= 0 ? state.active : findActive(), false);
      });
    }

    setActive(findActive(), false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
