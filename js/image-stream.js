/* ===== Image Stream Hero (vanilla JS port) =====
 * Two rails of cards ride from far behind the screen toward the viewer.
 * Auto-inits on elements with class .image-stream and data attributes:
 *   data-images="url1,url2,..."   (comma separated image URLs)
 *   data-cards="9"                (cards per rail, default 9)
 *   data-speed="18"               (seconds per card journey, default 18)
 *   data-axis="55"                (corridor axis height %, default 55)
 * Children/content of the element render above the corridor.
 */
(function () {
  'use strict';

  var PATH = {
    perspective: 30,
    cardWidth: 18,
    cardHeight: 25,
    cardRadius: 0.4,
    birthHeight: 2.6,
    exitHeight: 46,
    railBirth: -11,
    railExit: 44,
    fan: 3.3,
    turnBirth: 6,
    turnExit: 28,
    stops: 24
  };

  function keyframes(dir, name, p) {
    var steps = [];
    for (var s = 0; s <= p.stops; s++) {
      var u = s / p.stops;
      var scale = (p.birthHeight / p.cardHeight) * Math.pow(p.exitHeight / p.birthHeight, u);
      var z = p.perspective * (1 - 1 / scale);
      var rail = p.railExit - (p.railExit - p.railBirth) * Math.pow(1 - u, p.fan);
      var turn = p.turnBirth + (p.turnExit - p.turnBirth) * u;
      steps.push((u * 100).toFixed(2) + '%{transform:translate3d(' + (dir * rail).toFixed(2) +
        'cqw,0,' + z.toFixed(2) + 'cqw) rotateY(' + (-dir * turn).toFixed(2) + 'deg)}');
    }
    return '@keyframes ' + name + '{' + steps.join('') + '}';
  }

  function num(v, d) { var n = parseFloat(v); return isNaN(n) ? d : n; }

  function init() {
    var els = document.querySelectorAll('.image-stream');
    els.forEach(function (el, idx) {
      if (el._streamInit) return;
      el._streamInit = true;

      var images = (el.getAttribute('data-images') || '')
        .split(',')
        .map(function (s) { return s.trim(); })
        .filter(Boolean);
      var cards = Math.max(1, Math.round(num(el.getAttribute('data-cards'), 9)));
      var speed = num(el.getAttribute('data-speed'), 18);
      var axis = num(el.getAttribute('data-axis'), 55);
      var p = PATH;

      var uid = 'ish' + idx + Math.random().toString(36).slice(2, 7);
      var right = 'ish-r-' + uid;
      var left = 'ish-l-' + uid;
      var cardCls = 'ish-c-' + uid;

      // Inject keyframes
      var style = document.createElement('style');
      style.textContent =
        keyframes(1, right, p) + keyframes(-1, left, p) +
        '@media(prefers-reduced-motion:reduce){.' + cardCls + '{animation-play-state:paused}}';
      el.appendChild(style);

      // Corridor layer
      var corridor = document.createElement('div');
      corridor.className = 'ish-corridor';
      corridor.setAttribute('aria-hidden', 'true');
      var world = document.createElement('div');
      world.className = 'ish-world';
      corridor.appendChild(world);
      el.appendChild(corridor);

      [right, left].forEach(function (name) {
        for (var i = 0; i < cards; i++) {
          var card = document.createElement('div');
          card.className = cardCls + ' ish-card';
          card.style.left = '50%';
          card.style.top = axis + '%';
          card.style.width = p.cardWidth + 'cqw';
          card.style.height = p.cardHeight + 'cqw';
          card.style.marginLeft = (-p.cardWidth / 2) + 'cqw';
          card.style.marginTop = (-p.cardHeight / 2) + 'cqw';
          card.style.borderRadius = p.cardRadius + 'cqw';
          card.style.animation = name + ' ' + speed + 's linear infinite';
          card.style.animationDelay = (-(i * speed) / cards) + 's';
          if (images.length) {
            var img = document.createElement('img');
            img.src = images[i % images.length];
            img.alt = '';
            img.loading = 'lazy';
            img.decoding = 'async';
            img.draggable = false;
            card.appendChild(img);
          }
          world.appendChild(card);
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
