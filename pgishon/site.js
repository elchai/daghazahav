// The home page: the menu on a phone, the phones that lean toward the mouse, and the accessibility button.
(function () {
  var root = document.documentElement;
  var menu = document.getElementById('menu');
  var mb = document.querySelector('.mb');
  function open(on) { menu.classList.toggle('on', on); mb.setAttribute('aria-expanded', String(on)); mb.setAttribute('aria-label', on ? 'סגירת תפריט' : 'פתיחת תפריט'); }
  mb.addEventListener('click', function () { open(!menu.classList.contains('on')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });

  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.stage').forEach(function (stage) {
      var phone = stage.querySelector('[data-tilt]');
      stage.addEventListener('mousemove', function (e) {
        if (still.matches || root.classList.contains('still')) return;
        var r = stage.getBoundingClientRect();
        phone.style.transform = 'rotateY(' + ((e.clientX - r.left) / r.width - 0.5) * 18 + 'deg) rotateX(' + (0.5 - (e.clientY - r.top) / r.height) * 12 + 'deg)';
      });
      stage.addEventListener('mouseleave', function () { phone.style.transform = ''; });
    });
  }

  var KEY = 'pgishon-a11y'; var state = {};
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { state = {}; }
  var btn = document.querySelector('.fl.x'); var panel = document.getElementById('axp');
  function apply() {
    panel.querySelectorAll('[data-ax]').forEach(function (b) {
      var k = b.dataset.ax; if (k === 'reset') return;
      root.classList.toggle(k, !!state[k]); b.setAttribute('aria-pressed', String(!!state[k]));
    });
  }
  function show(on) { panel.hidden = !on; btn.setAttribute('aria-expanded', String(on)); }
  btn.addEventListener('click', function () { show(panel.hidden); });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ax]'); if (!b) return;
    if (b.dataset.ax === 'reset') state = {}; else state[b.dataset.ax] = !state[b.dataset.ax];
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* works for this visit only */ }
    apply();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!panel.hidden) { show(false); btn.focus(); }
    if (menu.classList.contains('on')) { open(false); mb.focus(); }
  });
  apply();
})();
