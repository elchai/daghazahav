/* Rotating scenes behind the home hero. The first scene is in the HTML; the rest load one by one,
   each only before its turn. Visitors who ask for less motion or less data get the first scene only. */
(function () {
  'use strict';
  var hero = document.getElementById('home'), pan = hero && hero.querySelector('.hm-pan'), nav = hero && hero.querySelector('.hm-nav');
  if (!pan || !nav) return;
  var conn = navigator.connection || {};
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || conn.saveData) { nav.remove(); return; }

  var COUNT = 6, HOLD = 6500, cur = 0, timer = 0, stopped = false, seen = true, ticket = 0;
  var slides = [pan.querySelector('.hm-slide')], bars = [];
  var PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  function en() { return document.body.classList.contains('en'); }

  function load(i) {
    if (slides[i]) return slides[i];
    var d = document.createElement('div'); d.className = 'hm-slide';
    d.innerHTML = '<picture><source media="(max-width:768px)" srcset="/brand/hero/scene-' + (i + 1) + '-m.webp"><img alt="" decoding="async" src="/brand/hero/scene-' + (i + 1) + '.webp"></picture>';
    pan.appendChild(d); slides[i] = d; return d;
  }
  function ready(i) {
    var img = load(i).querySelector('img');
    return img.decode ? img.decode() : Promise.resolve();
  }
  function running() { return !stopped && seen && !document.hidden; }
  function schedule() {
    clearTimeout(timer);
    hero.classList.toggle('hm-paused', !running());
    if (!running()) return;
    timer = setTimeout(function () { go((cur + 1) % COUNT); }, HOLD);
  }
  function go(i) {
    var mine = ++ticket;
    clearTimeout(timer);
    ready(i).then(function () {
      if (mine !== ticket) return;
      var old = slides[cur], next = slides[i];
      if (old !== next) {
        old.classList.remove('on');
        setTimeout(function () { if (!old.classList.contains('on')) old.classList.remove('zoom'); }, 1700);
      }
      next.classList.add('on', 'zoom');
      cur = i; mark(); schedule();
      if (running()) load((i + 1) % COUNT);
    }, function () {
      // a scene that failed to load is skipped, the current one stays on screen
      if (mine !== ticket) return;
      if (slides[i]) { slides[i].remove(); slides[i] = null; }
      timer = setTimeout(function () { if (running()) go((i + 1) % COUNT); }, HOLD);
    });
  }
  function mark() {
    bars.forEach(function (b, n) {
      b.classList.toggle('on', n === cur);
      if (n === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }
  function label() {
    toggle.innerHTML = stopped ? PLAY : PAUSE;
    toggle.setAttribute('aria-label', en() ? (stopped ? 'Play background' : 'Pause background') : (stopped ? 'הפעלת הרקע' : 'עצירת הרקע'));
    bars.forEach(function (b, n) { b.setAttribute('aria-label', (en() ? 'Scene ' : 'תמונה ') + (n + 1)); });
  }

  var toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'hm-toggle';
  toggle.onclick = function () { stopped = !stopped; label(); schedule(); };
  nav.appendChild(toggle);
  for (var k = 0; k < COUNT; k++) (function (n) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'hm-bar'; b.innerHTML = '<i></i>';
    b.onclick = function () { go(n); };
    nav.appendChild(b); bars.push(b);
  })(k);
  label(); mark();
  new MutationObserver(label).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; schedule(); }).observe(hero);

  // the scene leans gently with the mouse
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) hero.addEventListener('mousemove', function (e) {
    if (stopped) return;
    pan.style.transform = 'translate(' + ((0.5 - e.clientX / innerWidth) * 24).toFixed(1) + 'px,' + ((0.5 - e.clientY / innerHeight) * 18).toFixed(1) + 'px)';
  });

  function start() { slides[0].classList.add('zoom'); schedule(); setTimeout(function () { load(1); }, 1500); }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
