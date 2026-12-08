/* Shared layout: header, mega menu, drawer, footer, cart (demo, localStorage). */
(function () {
  var C = window.CATALOG || [];
  var BIZ = window.BIZ = {
    name: 'טלמונים אספקה טכנית',
    phone: '02-5441413', tel: '025441413',
    office: '02-9400131', fax: '02-5441412',
    email: 'libi@lbv.co.il',
    wa: '97225441413',
    address: 'אזור התעשייה נריה, גוש טלמון',
    lat: 31.952127, lng: 35.1291838,
    hours: [['ראשון עד חמישי', '07:30 עד 19:30'], ['שישי וערבי חג', '09:00 עד 13:00'], ['שבת', 'סגור']]
  };

  var I = window.ICONS = {
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.2A11.8 11.8 0 0 0 1.7 17.9L0 24l6.3-1.6a11.8 11.8 0 0 0 5.7 1.4c6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.1-3.4-8.4z"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1.4"/><circle cx="19" cy="21" r="1.4"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 4h14v12H1zM15 8h4l4 4v4h-8z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 0 1 10 10c0 2-.6 3.8-1.6 5.3L22 22l-4.7-1.6A10 10 0 1 1 12 2z"/><path d="M8 11h8M8 15h5"/></svg>',
    palette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2a2 2 0 0 0-1.5 3.3A1.6 1.6 0 0 1 12 22z"/><circle cx="7.5" cy="10.5" r="1.3"/><circle cx="12" cy="7" r="1.3"/><circle cx="16.5" cy="10.5" r="1.3"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
    arrowL: '<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    arrowR: '<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    waze: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12.5c0 3.6-3.6 6.5-8 6.5h-1.5a2 2 0 1 1-3.7-1A7 7 0 0 1 4 13V11a8 8 0 0 1 16 0z"/><circle cx="9.5" cy="10" r=".6" fill="currentColor"/><circle cx="14.5" cy="10" r=".6" fill="currentColor"/><path d="M9.5 13.5c1.3 1 3.7 1 5 0"/></svg>'
  };

  // helpers
  var H = window.H = {
    esc: function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); },
    money: function (n) { return (Math.round(n * 100) / 100).toLocaleString('he-IL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' ₪'; },
    all: function () { var a = []; C.forEach(function (c) { c.products.forEach(function (p) { a.push(Object.assign({ cat: c.slug, catName: c.name }, p)); }); }); return a; },
    find: function (id) { return H.all().filter(function (p) { return p.id === id; })[0]; },
    cat: function (slug) { return C.filter(function (c) { return c.slug === slug; })[0]; },
    q: function (k) { return new URLSearchParams(location.search).get(k); },
    wa: function (text) { return 'https://wa.me/' + BIZ.wa + '?text=' + encodeURIComponent(text); },
    card: function (p) {
      var sale = p.old && p.old > p.price;
      var pct = sale ? Math.round((1 - p.price / p.old) * 100) : 0;
      return '<article class="card">' +
        (sale ? '<span class="badge">' + pct + '% הנחה</span>' : '') +
        '<a class="pi" href="product.html?id=' + p.id + '"><img loading="lazy" src="img/p/' + p.id + '.jpg" alt="' + H.esc(p.name) + '" width="600" height="600"></a>' +
        '<div class="pb"><span class="pcat">' + H.esc(p.catName || '') + '</span>' +
        '<h3><a href="product.html?id=' + p.id + '">' + H.esc(p.name) + '</a></h3>' +
        '<div class="price"><span class="now' + (sale ? ' sale' : '') + '">' + H.money(p.price) + '</span>' + (sale ? '<s>' + H.money(p.old) + '</s>' : '') + '</div>' +
        '<button class="add" data-add="' + p.id + '">' + I.cart + 'הוספה לעגלה</button></div></article>';
    }
  };

  // cart (demo)
  var Cart = window.Cart = {
    get: function () { try { return JSON.parse(localStorage.getItem('tl_cart') || '{}'); } catch (e) { return {}; } },
    set: function (c) { localStorage.setItem('tl_cart', JSON.stringify(c)); Cart.badge(); },
    add: function (id, n) { var c = Cart.get(); c[id] = (c[id] || 0) + (n || 1); Cart.set(c); },
    count: function () { var c = Cart.get(); return Object.keys(c).reduce(function (s, k) { return s + c[k]; }, 0); },
    badge: function () { document.querySelectorAll('.cart-count').forEach(function (e) { e.textContent = Cart.count(); }); }
  };

  function toast(html) {
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = html; t.classList.add('on');
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }
  window.toast = toast;

  // header
  var megaItems = C.map(function (c) {
    return '<li><a href="category.html?c=' + c.slug + '">' + H.esc(c.name) + '</a><div class="mega">' +
      c.subs.map(function (s) { return '<a href="category.html?c=' + c.slug + '&s=' + encodeURIComponent(s) + '">' + H.esc(s) + '</a>'; }).join('') +
      '<a href="category.html?c=' + c.slug + '" style="font-weight:700;color:var(--teal-d)">כל ' + H.esc(c.name) + '</a></div></li>';
  }).join('');

  var header =
    '<a class="sr" href="#main">דילוג לתוכן</a>' +
    '<div class="topbar"><div class="wrap">' +
      '<span class="tb-msg">' + I.truck.replace('<svg', '<svg style="width:18px;height:18px;vertical-align:-4px;margin-left:6px"') + 'אספקה ישירה לכל אזור בנימין והשומרון</span>' +
      '<div class="tb-links"><a href="tel:' + BIZ.tel + '">' + I.phone + BIZ.phone + '</a>' +
      '<a href="' + H.wa('שלום, אשמח לקבל פרטים') + '" target="_blank" rel="noopener">' + I.wa + 'וואצאפ</a>' +
      '<a href="contact.html">' + I.pin + 'א.ת. נריה</a></div>' +
    '</div></div>' +
    '<header class="header"><div class="wrap">' +
      '<button class="burger" aria-label="תפריט" data-drawer>' + I.menu + '</button>' +
      '<a class="logo" href="index.html" aria-label="טלמונים אספקה טכנית, לדף הבית"><img src="img/logo.png" alt="טלמונים אספקה טכנית" width="297" height="240"></a>' +
      '<form class="search" action="category.html" role="search"><input name="q" type="search" placeholder="מה מחפשים היום? מברגה, צבע, ברז..." aria-label="חיפוש מוצרים"><button aria-label="חיפוש">' + I.search + '</button></form>' +
      '<div class="h-actions"><a class="h-act" href="contact.html">' + I.user + '<span class="lbl">צור קשר</span></a>' +
      '<a class="h-act" href="cart.html" aria-label="עגלת קניות">' + I.cart + '<span class="cart-count">0</span><span class="lbl">העגלה</span></a></div>' +
    '</div></header>' +
    '<nav class="catnav" aria-label="קטגוריות"><div class="wrap"><ul>' + megaItems +
      '<li><a class="sale-link" href="category.html?c=sale">מבצעים</a></li></ul></div></nav>';

  var drawer =
    '<div class="drawer" aria-hidden="true"><div class="scrim" data-close></div><nav aria-label="תפריט ראשי">' +
    '<div class="d-head"><img src="img/logo.png" alt="טלמונים"><button class="x" data-close aria-label="סגירה">×</button></div>' +
    C.map(function (c) {
      return '<details><summary>' + H.esc(c.name) + '</summary>' +
        c.subs.map(function (s) { return '<a href="category.html?c=' + c.slug + '&s=' + encodeURIComponent(s) + '">' + H.esc(s) + '</a>'; }).join('') +
        '<a href="category.html?c=' + c.slug + '"><b>כל הקטגוריה</b></a></details>';
    }).join('') +
    '<a class="d-plain" href="category.html?c=sale" style="color:var(--orange-d)">מבצעים</a>' +
    '<a class="d-plain" href="contact.html">צור קשר</a><a class="d-plain" href="tel:' + BIZ.tel + '">חייגו ' + BIZ.phone + '</a></nav></div>';

  var year = new Date().getFullYear();
  var footer =
    '<footer class="footer"><div class="wrap f-grid">' +
      '<div><a class="f-logo" href="index.html"><img src="img/logo.png" alt="טלמונים אספקה טכנית"></a>' +
      '<p style="margin:0">חומרי בניין, כלי עבודה ואספקה טכנית לבית ולקבלן, בלב גוש טלמון.</p>' +
      '<div class="social"><a href="' + H.wa('שלום, אשמח לקבל פרטים') + '" target="_blank" rel="noopener" aria-label="וואצאפ">' + I.wa + '</a>' +
      '<a href="tel:' + BIZ.tel + '" aria-label="טלפון">' + I.phone + '</a>' +
      '<a href="https://waze.com/ul?ll=' + BIZ.lat + ',' + BIZ.lng + '&navigate=yes" target="_blank" rel="noopener" aria-label="ניווט בוויז">' + I.waze + '</a></div></div>' +
      '<div><h4>מחלקות</h4><ul>' + C.map(function (c) { return '<li><a href="category.html?c=' + c.slug + '">' + H.esc(c.name) + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><h4>מידע ושירות</h4><ul><li><a href="index.html#about">אודות</a></li><li><a href="contact.html">צור קשר</a></li><li><a href="contact.html#hours">שעות פתיחה</a></li><li><a href="index.html#tips">טיפים מקצועיים</a></li><li><a href="category.html?c=sale">מבצעים</a></li><li><a href="cart.html">עגלת קניות</a></li><li><a href="credits.html">קרדיט לתמונות</a></li></ul></div>' +
      '<div><h4>יצירת קשר</h4><ul class="f-contact">' +
        '<li>' + I.pin + '<span>' + BIZ.address + '</span></li>' +
        '<li>' + I.phone + '<span>חנות: <a href="tel:' + BIZ.tel + '">' + BIZ.phone + '</a><br>משרד: <a href="tel:029400131">' + BIZ.office + '</a> · פקס: ' + BIZ.fax + '</span></li>' +
        '<li>' + I.mail + '<a href="mailto:' + BIZ.email + '">' + BIZ.email + '</a></li>' +
        '<li>' + I.clock + '<span>א-ה 07:30 עד 19:30<br>שישי 09:00 עד 13:00</span></li></ul></div>' +
    '</div><div class="f-bottom"><div class="wrap"><span>© ' + year + ' טלמונים אספקה טכנית בע"מ · המחירים באתר לדוגמה</span>' +
    '<span>אתר הדגמה · עיצוב ופיתוח: <a href="https://daghazahav.com/" target="_blank" rel="noopener">דג הזהב</a></span></div></div></footer>' +
    '<a class="wa-float" href="' + H.wa('שלום, אשמח לקבל פרטים') + '" target="_blank" rel="noopener" aria-label="שליחת הודעה בוואצאפ">' + I.wa + '</a>';

  document.getElementById('site-header').innerHTML = header + drawer;
  document.getElementById('site-footer').innerHTML = footer;

  // search keeps query
  var sq = H.q('q'); if (sq) { var si = document.querySelector('.search input'); if (si) si.value = sq; }

  // drawer
  var dr = document.querySelector('.drawer');
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-drawer]')) { dr.classList.add('open'); dr.setAttribute('aria-hidden', 'false'); }
    if (e.target.closest('[data-close]')) { dr.classList.remove('open'); dr.setAttribute('aria-hidden', 'true'); }
    var a = e.target.closest('[data-add]');
    if (a) {
      var p = H.find(a.getAttribute('data-add'));
      Cart.add(p.id, 1);
      toast('נוסף לעגלה: ' + H.esc(p.name) + ' <a href="cart.html">לעגלה</a>');
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') dr.classList.remove('open'); });
  Cart.badge();

  // reveal on scroll
  window.reveal = function () {
    var els = document.querySelectorAll('.rv:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (e) { io.observe(e); });
  };
})();
