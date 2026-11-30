/* Van Wien Intelligence — menu, reveal-on-scroll and the constellation texture.
   Everything here is decoration: the page reads fully without JavaScript. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Constellation: small groups of mint nodes joined by thin lines ---------- */
  var canvas = document.querySelector('canvas.constellation');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, groups = [], visible = true, seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  function build() {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    seed = 7; groups = [];
    var count = Math.max(5, Math.min(14, Math.round(W * H / 85000)));
    for (var g = 0; g < count; g++) {
      var x = rnd() * W, y = rnd() * H, ang = rnd() * Math.PI * 2;
      var k = 3 + Math.floor(rnd() * 4), pts = [];
      for (var i = 0; i < k; i++) {
        pts.push({ x: x, y: y, r: rnd() > .7 ? 4 + rnd() * 2.5 : 2.2 + rnd() * 1.4, ph: rnd() * 6.283 });
        ang += (rnd() - .5) * 1.8;
        var len = 46 + rnd() * 96;
        x += Math.cos(ang) * len; y += Math.sin(ang) * len;
      }
      groups.push({ pts: pts, ph: rnd() * 6.283, sx: 14 + rnd() * 22, sy: 8 + rnd() * 14, close: k === 4 && rnd() > .5 });
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(94, 196, 174, .2)';
    for (var g = 0; g < groups.length; g++) {
      var gp = groups[g];
      var dx = Math.sin(t * .00009 + gp.ph) * gp.sx, dy = Math.cos(t * .00007 + gp.ph) * gp.sy;
      var p = gp.pts, xy = [];
      for (var i = 0; i < p.length; i++) {
        xy.push([p[i].x + dx + Math.sin(t * .0004 + p[i].ph) * 2.5, p[i].y + dy + Math.cos(t * .00035 + p[i].ph) * 2.5]);
      }
      ctx.beginPath();
      ctx.moveTo(xy[0][0], xy[0][1]);
      for (i = 1; i < xy.length; i++) ctx.lineTo(xy[i][0], xy[i][1]);
      if (gp.close) ctx.lineTo(xy[1][0], xy[1][1]);
      ctx.stroke();
      for (i = 0; i < xy.length; i++) {
        ctx.beginPath();
        ctx.fillStyle = p[i].r > 4 ? 'rgba(94, 196, 174, .28)' : 'rgba(94, 196, 174, .42)';
        ctx.arc(xy[i][0], xy[i][1], p[i].r, 0, 6.283);
        ctx.fill();
      }
    }
  }

  build();
  draw(0);

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { build(); draw(performance.now()); }, 150);
  });

  if (reduce) return;

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
  }

  var last = 0;
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!visible || now - last < 33) return; // ~30 fps is plenty for a slow drift
    last = now;
    draw(now);
  })(0);
})();
