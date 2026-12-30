/* Rotating scenes behind the home hero: photos and short silent clips in turns. The first scene is in
   the HTML; the rest load one by one, each only before its turn. Visitors who ask for less motion or
   less data get the first scene only. The headline also types who the system is built for.
   Clips: Mixkit Stock Video Free License (42617, 42644, 42620), graded to the site's navy. */
(function () {
  'use strict';
  var hero = document.getElementById('home'), pan = hero && hero.querySelector('.hm-pan'), nav = hero && hero.querySelector('.hm-nav');
  if (!pan || !nav) return;
  var conn = navigator.connection || {};
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || conn.saveData) { nav.remove(); return; }

  // flip: the person stands on the side of the text on desktop, so the scene is mirrored there
  var phone = matchMedia('(max-width:768px)').matches;
  var SCENES = [
    { src: 'scene-1', flip: 1 }, { src: 'clip-1', video: 1 }, { src: 'scene-2' }, { src: 'clip-2', video: 1 },
    { src: 'scene-6', flip: 1 }, { src: 'clip-3', video: 1 }, { src: 'scene-3' }, { src: 'scene-4', flip: 1 }, { src: 'scene-5' }
  ];
  if (phone) SCENES.length = 6; // fewer bars and less data on a phone
  var COUNT = SCENES.length, FIRST = 4000, HOLD = 6500, cur = 0, timer = 0, laps = 0, stopped = false, seen = true, ticket = 0;
  var slides = [pan.querySelector('.hm-slide')], bars = [];
  var PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  function en() { return document.body.classList.contains('en'); }

  function load(i) {
    if (slides[i]) return slides[i];
    var s = SCENES[i], base = '/brand/hero/' + s.src, d = document.createElement('div');
    d.className = 'hm-slide' + (s.flip ? ' flip' : '');
    if (s.video) {
      var v = document.createElement('video'), f = base + (phone ? '-m' : '');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('disablepictureinpicture', '');
      v.poster = f + '.webp'; v.src = f + '.mp4'; d.appendChild(v);
    } else {
      d.innerHTML = '<picture><source media="(max-width:768px)" srcset="' + base + '-m.webp"><img alt="" decoding="async" src="' + base + '.webp"></picture>';
    }
    pan.appendChild(d); slides[i] = d; return d;
  }
  function ready(i) {
    var el = load(i).querySelector('video,img');
    if (el.tagName === 'IMG') return el.decode ? el.decode() : Promise.resolve();
    if (el.readyState > 2) return Promise.resolve();
    return new Promise(function (ok, no) {
      el.addEventListener('canplay', ok, { once: true }); el.addEventListener('error', no, { once: true });
      setTimeout(no, 8000);
    });
  }
  // only the clip on screen plays; if the browser refuses, its poster stays as a photo
  function clips() {
    slides.forEach(function (d, n) {
      var v = d && d.querySelector('video'); if (!v) return;
      if (n === cur && running()) { var p = v.play(); if (p) p.catch(function () {}); } else if (n === cur || !d.classList.contains('on')) v.pause();
    });
  }
  function running() { return !stopped && seen && !document.hidden; }
  function schedule() {
    clearTimeout(timer);
    hero.classList.toggle('hm-paused', !running());
    clips();
    if (!running()) return;
    timer = setTimeout(function () { go((cur + 1) % COUNT); }, laps++ ? HOLD : FIRST);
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
      var v = next.querySelector('video'); if (v && old !== next) v.currentTime = 0;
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

  // the headline types who the system is built for. Screen readers get the whole first sentence.
  var word = 0, len = 0, back = true, typed = null, words = [];
  function type() {
    var el = hero.querySelector('.ht-t'), wait = 90;
    if (!el) return;
    if (el !== typed) { // first run, or the language was switched
      typed = el; words = el.getAttribute('data-words').split('|'); word = 0; len = words[0].length; back = true;
      var h = el.closest('.hero-title');
      h.setAttribute('aria-label', h.querySelector('.ht-l1').textContent.trim() + ' ' + h.querySelector('.ht-l2').textContent.trim());
      el.classList.add('typing'); wait = 2600;
    } else if (running()) {
      if (back) { len--; wait = 45; if (len <= 0) { len = 0; back = false; word = (word + 1) % words.length; wait = 260; } }
      else { len++; if (len >= words[word].length) { back = true; wait = 2600; } }
      el.textContent = words[word].slice(0, len);
    } else wait = 400;
    setTimeout(type, wait);
  }

  function start() { slides[0].classList.add('zoom'); schedule(); type(); setTimeout(function () { load(1); }, 1200); }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
