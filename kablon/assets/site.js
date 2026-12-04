(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // מילות יחס לא נשארות בסוף שורה: רווח קשיח אחריהן (כמו bindPrepositions בתבנית site-src)
  var W = /(^|\s)(ובלי|בלי|ללא|על|של|עם|את|אל|לפי|מול|בין|כל|לכל|או|גם|עד|ועד|לא|אם|כי|כמו|רק|כך)[ \t\n\r]+/g;
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  var nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function (n) {
    var p = n.parentNode && n.parentNode.nodeName;
    if (p === 'SCRIPT' || p === 'STYLE') return;
    var v = n.nodeValue.replace(W, function (m, a, w) { return a + w + ' '; });
    // מספר לא נפרד מהמילה שהוא סופר ("14 ימים", "59 ₪")
    v = v.replace(/(\d+)[ ](?=\S)/g, '$1 ');
    if (v !== n.nodeValue) n.nodeValue = v;
  });

  // הדגמת הטלפון: התראה, הפקה, קבלה. מתחלף בין ביט לפייבוקס עם לקוח אחר בכל פעם
  var demo = document.getElementById('demo');
  if (demo && !reduce) {
    var scenes = [
      { app: 'bit', ico: '/kablon/assets/logos/bit.png', pb: false, msg: 'דנה לוי העבירה לך 250 ₪', doc: 'קבלה', no: '20417', name: 'דנה לוי', via: 'ביט', sum: '250 ₪' },
      { app: 'PayBox', ico: '/kablon/assets/logos/paybox.png', pb: true, msg: 'יוסי כהן שלח לך 180 ₪ בפייבוקס', doc: 'חשבונית מס קבלה', no: '20418', name: 'יוסי כהן', via: 'פייבוקס', sum: '180 ₪' },
      { app: 'bit', ico: '/kablon/assets/logos/bit.png', pb: false, msg: 'מיכל אברהם העבירה לך 420 ₪', doc: 'קבלה', no: '20419', name: 'מיכל אברהם', via: 'ביט', sum: '420 ₪' }
    ];
    var q = function (s) { return demo.querySelector(s); };
    var i = 0;
    var show = function () {
      var s = scenes[i % scenes.length];
      demo.setAttribute('data-step', '0');
      q('[data-app]').textContent = s.app;
      var ico = q('[data-ico]');
      ico.classList.toggle('pb', s.pb);
      ico.querySelector('img').src = s.ico;
      q('[data-msg]').textContent = s.msg;
      q('[data-doc]').innerHTML = s.doc + ' <bdi>' + s.no + '</bdi>';
      q('[data-name]').textContent = s.name;
      q('[data-via]').textContent = s.via;
      q('[data-sum]').innerHTML = '<bdi>' + s.sum + '</bdi>';
      setTimeout(function () { demo.setAttribute('data-step', '1'); }, 1300);
      setTimeout(function () { demo.setAttribute('data-step', '2'); }, 2600);
      i++;
    };
    show();
    setInterval(show, 6500);
  }

  // רכיב נגישות: הגדלת טקסט, ניגודיות, איפוס. נשמר בדפדפן בלבד
  var box = document.querySelector('.a11y');
  if (box) {
    var btn = box.querySelector('button');
    var panel = box.querySelector('.a11y-panel');
    var hcBtn = panel.querySelector('[data-hc]');
    var fs = 100, hc = false;
    try { fs = +localStorage.getItem('kb-fs') || 100; hc = localStorage.getItem('kb-hc') === '1'; } catch (e) {}
    var apply = function () {
      document.documentElement.style.setProperty('--fs', fs + '%');
      document.body.classList.toggle('hc', hc);
      hcBtn.setAttribute('aria-pressed', hc ? 'true' : 'false');
      try { localStorage.setItem('kb-fs', fs); localStorage.setItem('kb-hc', hc ? '1' : '0'); } catch (e) {}
    };
    apply();
    btn.addEventListener('click', function () {
      var open = panel.hasAttribute('hidden');
      if (open) panel.removeAttribute('hidden'); else panel.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    panel.addEventListener('click', function (e) {
      var t = e.target;
      if (t.getAttribute('data-fs') === '+') fs = Math.min(150, fs + 10);
      else if (t.getAttribute('data-fs') === '-') fs = Math.max(90, fs - 10);
      else if (t.hasAttribute('data-hc')) hc = !hc;
      else if (t.hasAttribute('data-reset')) { fs = 100; hc = false; }
      else return;
      apply();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hasAttribute('hidden')) { panel.setAttribute('hidden', ''); btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
  }

  // חשיפה בגלילה
  if (reduce || !('IntersectionObserver' in window)) return;
  var targets = document.querySelectorAll('.card, .sect-head, .price-box, .faq details, .final .box');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  targets.forEach(function (t, k) { t.classList.add('reveal'); t.style.setProperty('--d', (k % 3) * 80 + 'ms'); io.observe(t); });
})();
