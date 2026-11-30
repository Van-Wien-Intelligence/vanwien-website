/* Van Wien Intelligence — smoke and oak textures, menu, reveal-on-scroll.
   Everything here is decoration: the page reads fully without JavaScript. */
(function () {
  'use strict';

  /* ---------- Header + menu ---------- */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('nav');

  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (toggle && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Reveal on scroll ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Noise ---------- */
  var P = new Uint8Array(512);
  (function () {
    var p = [], i, s = 1337;
    for (i = 0; i < 256; i++) p[i] = i;
    for (i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; var j = s % (i + 1), t = p[i]; p[i] = p[j]; p[j] = t; }
    for (i = 0; i < 512; i++) P[i] = p[i & 255];
  })();
  function fade(t) { return t * t * (3 - 2 * t); }
  function h(x, y) { return P[(P[x & 255] + y) & 511] / 255; }
  function noise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    var u = fade(xf), v = fade(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, o) { var s = 0, a = .5, f = 1; for (var i = 0; i < o; i++) { s += a * noise(x * f, y * f); f *= 2.03; a *= .5; } return s; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function sm(e0, e1, x) { var t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }

  /* ---------- Smoke: domain-warped fbm on a small canvas, scaled up by the browser ---------- */
  function Smoke(canvas) {
    var W = +canvas.dataset.w || 200, H = +canvas.dataset.h || 110, warm = canvas.dataset.smoke === 'warm';
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
    var base = [11, 18, 32], mid = [27, 42, 71], hi = [128, 140, 160], ember = [92, 63, 43];
    this.visible = true;
    this.draw = function (t) {
      var i = 0;
      for (var y = 0; y < H; y++) {
        var v = y / H * 2.2;
        for (var x = 0; x < W; x++) {
          var u = x / W * 3.6;
          var q = fbm(u + t * .02, v - t * .01, 3);
          var r = fbm(u + 1.8 * q + 1.7 + t * .035, v + 1.8 * q + 9.2, 3);
          var n = fbm(u + 1.6 * r, v + 1.6 * r - t * .015, 4);
          var k = sm(.38, .82, n), w = sm(.55, .95, r) * .55 * k * .6;
          var cr = mix(mix(base[0], mid[0], k), hi[0], w);
          var cg = mix(mix(base[1], mid[1], k), hi[1], w);
          var cb = mix(mix(base[2], mid[2], k), hi[2], w);
          if (warm) {
            var e = sm(.6, 1, q) * (1 - y / H) * .35;
            cr = mix(cr, ember[0], e); cg = mix(cg, ember[1], e); cb = mix(cb, ember[2], e);
          }
          d[i++] = cr; d[i++] = cg; d[i++] = cb; d[i++] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };
  }

  /* ---------- Oak grain: stretched noise drives ring bands, fine streaks and pores on top ---------- */
  function oak(canvas, seed) {
    var W = 900, H = 14;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d'), img = ctx.createImageData(W, H), d = img.data, i = 0;
    var dark = [42, 27, 18], mid = [80, 54, 37], light = [122, 88, 61];
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var n = fbm(x * .0035 + seed, y * .045 + seed, 4);
        var ring = Math.pow(Math.abs(Math.sin((y * .05 + n * 7.5) * Math.PI)), .45);
        var t = ring * .75 + fbm(x * .002 + seed * 3, y * .9, 2) * .35, r, g, b;
        if (t < .5) { var a = t / .5; r = mix(dark[0], mid[0], a); g = mix(dark[1], mid[1], a); b = mix(dark[2], mid[2], a); }
        else { var c = (t - .5) / .5 * .7; r = mix(mid[0], light[0], c); g = mix(mid[1], light[1], c); b = mix(mid[2], light[2], c); }
        var pore = noise(x * .9, y * 2.7) > .93 ? .82 : 1;
        d[i++] = r * pore; d[i++] = g * pore; d[i++] = b * pore; d[i++] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  var canvasOK = !!document.createElement('canvas').getContext;
  if (!canvasOK) return;

  document.querySelectorAll('canvas[data-oak]').forEach(function (c) { oak(c, parseFloat(c.dataset.oak)); });

  var smokes = [];
  document.querySelectorAll('canvas[data-smoke]').forEach(function (c, idx) {
    var s = new Smoke(c);
    s.offset = idx * 3;
    s.draw(s.offset);
    smokes.push(s);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { s.visible = e[0].isIntersecting; }).observe(c);
    }
  });

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !smokes.length) return;

  var t = 0, last = 0;
  (function loop(now) {
    requestAnimationFrame(loop);
    if (now - last < 66) return; // ~15 fps is plenty for drifting smoke
    last = now; t += .066;
    for (var i = 0; i < smokes.length; i++) if (smokes[i].visible) smokes[i].draw(t + smokes[i].offset);
  })(0);
})();
