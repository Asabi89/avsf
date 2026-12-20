/* ============================================================
   CodeMeet Benin — main.js
   Shared UI: header, footer, mobile menu, scroll reveal,
   toasts, newsletter, and the event-card placeholder artwork.
   Loaded on every page (after data.js).
   ============================================================ */

(function () {
  'use strict';

  const CM = (window.CM = window.CM || {});
  const D = window.CODEMEET;

  /* ---------- SVG icons (inline, no external dependency for critical UI) ---------- */
  CM.icon = {
    code: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="8 7 3 12 8 17"/><polyline points="16 7 21 12 16 17"/></svg>',
    cart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    close: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    calendar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    clock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>',
    pin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    heart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    ticket: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><line x1="12" y1="7" x2="12" y2="17" stroke-dasharray="2 3"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    spark: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
    rocket: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>',
    music: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    glass: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3h16l-7 9v6"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="18" x2="12" y2="21"/></svg>',
    mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m2 7 10 6 10-6"/></svg>',
    phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.5-1.1a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z"/></svg>',
    zap: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    trophy: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3"/></svg>',
    play: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    chevronR: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
  };

  // Logo mark: boxless </> (chevrons in brand/white, slash in lime) + wordmark.
  CM.logo = function (dark) {
    const chev = dark ? '#FFFFFF' : '#06452E';
    const svg =
      '<svg width="40" height="30" viewBox="0 0 44 32" fill="none" aria-hidden="true">' +
        '<path d="M13 7 L5 16 L13 25" stroke="' + chev + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M31 7 L39 16 L31 25" stroke="' + chev + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M25 5 L19 27" stroke="#C4FF00" stroke-width="3.4" stroke-linecap="round"/>' +
      '</svg>';
    return '<span class="flex items-center gap-1.5">' + svg +
      '<span class="logo-word"' + (dark ? ' style="color:#fff"' : '') + '>Code<span class="accent">Meet</span></span></span>';
  };

  const socialSvg = {
    linkedin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0zM.5 8h4V24h-4zM8 8h3.8v2.2h.05A4.2 4.2 0 0 1 15.6 8c4 0 4.9 2.6 4.9 6V24h-4v-7.2c0-1.7 0-3.9-2.4-3.9s-2.7 1.9-2.7 3.8V24H8z"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 2H22l-7.3 8.3L23 22h-6.7l-5.2-6.8L5 22H2l7.8-8.9L1.5 2h6.9l4.7 6.2zM17.8 20l-11-14.6H5.3L16.5 20z"/></svg>',
    instagram: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
    youtube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.5a3 3 0 0 0-2.1-2.1C19 5 12 5 12 5s-7 0-8.9.4A3 3 0 0 0 1 7.5 31 31 0 0 0 .6 12 31 31 0 0 0 1 16.5a3 3 0 0 0 2.1 2.1C5 19 12 19 12 19s7 0 8.9-.4a3 3 0 0 0 2.1-2.1A31 31 0 0 0 23.4 12 31 31 0 0 0 23 7.5zM9.75 15.5v-7l6 3.5z"/></svg>',
    tiktok: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 2h-3v14a2.5 2.5 0 1 1-2.5-2.5c.2 0 .4 0 .5.05V10.5a5.5 5.5 0 1 0 5 5.5V8.3a7 7 0 0 0 4 1.3V6.5a4 4 0 0 1-4-4z"/></svg>',
  };

  /* ---------- Header ---------- */
  CM.renderHeader = function (active) {
    const base = CM.pathPrefix || '';
    const links = [
      { href: base + 'index.html', label: 'Accueil', key: 'accueil' },
      { href: base + 'evenements.html', label: 'Événements', key: 'evenements' },
      { href: base + 'communaute.html', label: 'Communauté', key: 'communaute' },
      { href: base + 'faq.html', label: 'FAQ', key: 'faq' },
    ];
    const navLinks = links.map(function (l) {
      return '<a class="nav-link ' + (active === l.key ? 'active' : '') + '" href="' + l.href + '">' + l.label + '</a>';
    }).join('');

    const logo =
      '<a class="flex items-center" href="' + base + 'index.html" aria-label="CodeMeet — accueil">' + CM.logo(false) + '</a>';

    const header =
      '<header class="site-header"><div class="container"><div class="nav-inner">' +
        logo +
        '<nav class="nav-links" aria-label="Navigation principale">' + navLinks + '</nav>' +
        '<div class="nav-actions">' +
          '<button class="cart-btn" id="cartOpen" aria-label="Ouvrir le panier">' + CM.icon.cart +
            '<span class="cart-count" id="cartCount" data-count="0">0</span></button>' +
          '<a class="btn btn-dark desktop-only" href="' + base + 'compte.html">' + CM.icon.user + '<span>Mon compte</span></a>' +
          '<button class="hamburger" id="menuOpen" aria-label="Ouvrir le menu">' + CM.icon.menu + '</button>' +
        '</div>' +
      '</div></div></header>';

    // Mobile menu overlay
    const mobile =
      '<div class="mobile-menu" id="mobileMenu" role="dialog" aria-label="Menu">' +
        '<div class="mobile-panel">' +
          '<div class="flex items-center justify-between mb-2">' + CM.logo(false) +
            '<button class="hamburger" id="menuClose" aria-label="Fermer le menu">' + CM.icon.close + '</button>' +
          '</div>' +
          navLinks +
          '<a class="btn btn-dark btn-block mt-3" href="' + base + 'compte.html">' + CM.icon.user + '<span>Mon compte</span></a>' +
          '<a class="btn btn-primary btn-block" href="' + base + 'index.html#billets">Acheter mon billet</a>' +
        '</div>' +
      '</div>';

    const mount = document.getElementById('site-header');
    if (mount) mount.innerHTML = header + mobile;
    CM.initMobileMenu();
    if (window.Cart) window.Cart.updateBadge();
  };

  /* ---------- Footer ---------- */
  CM.renderFooter = function () {
    const base = CM.pathPrefix || '';
    const legal = base + 'legal/';
    const footer =
      '<footer class="site-footer on-dark">' +
        '<div class="container" style="padding-block:56px 28px;">' +
          '<div class="grid gap-10 md:grid-cols-[1.6fr_1fr_1.2fr_1.2fr]">' +
            '<div>' +
              '<div class="flex items-center mb-4">' + CM.logo(true) + '</div>' +
              '<p class="text-sm leading-relaxed" style="max-width:320px">La communauté tech qui se rencontre, collabore et fête au Bénin.</p>' +
              '<div class="flex gap-2.5 mt-5">' +
                '<a class="social-btn" href="#" aria-label="LinkedIn">' + socialSvg.linkedin + '</a>' +
                '<a class="social-btn" href="#" aria-label="X">' + socialSvg.x + '</a>' +
                '<a class="social-btn" href="#" aria-label="Instagram">' + socialSvg.instagram + '</a>' +
                '<a class="social-btn" href="#" aria-label="YouTube">' + socialSvg.youtube + '</a>' +
                '<a class="social-btn" href="#" aria-label="TikTok">' + socialSvg.tiktok + '</a>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div class="footer-title">Navigation</div>' +
              '<ul class="space-y-2.5 text-sm">' +
                '<li><a href="' + base + 'index.html">Accueil</a></li>' +
                '<li><a href="' + base + 'evenements.html">Événements</a></li>' +
                '<li><a href="' + base + 'communaute.html">Communauté</a></li>' +
                '<li><a href="' + base + 'faq.html">FAQ</a></li>' +
              '</ul>' +
            '</div>' +
            '<div>' +
              '<div class="footer-title">Légal</div>' +
              '<ul class="space-y-2.5 text-sm">' +
                '<li><a href="' + legal + 'confidentialite.html">Politique de confidentialité</a></li>' +
                '<li><a href="' + legal + 'conditions-generales.html">Conditions générales de vente</a></li>' +
                '<li><a href="' + legal + 'remboursements.html">Politique de remboursement</a></li>' +
                '<li><a href="' + legal + 'cookies.html">Politique des cookies</a></li>' +
                '<li><a href="' + legal + 'mentions-legales.html">Mentions légales</a></li>' +
                '<li><a href="' + legal + 'admission-securite.html">Admission & sécurité</a></li>' +
              '</ul>' +
            '</div>' +
            '<div>' +
              '<div class="footer-title">Contact</div>' +
              '<ul class="space-y-2.5 text-sm">' +
                '<li class="flex items-center gap-2.5">' + CM.icon.mail + '<a href="mailto:' + D.brand.email + '">' + D.brand.email + '</a></li>' +
                '<li class="flex items-center gap-2.5">' + CM.icon.phone + '<a href="tel:+22901234567 89">' + D.brand.phone + '</a></li>' +
                '<li class="flex items-center gap-2.5">' + CM.icon.pin + '<span>' + D.brand.location + '</span></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="mt-12 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs" style="border-top:1px solid rgba(255,255,255,.12)">' +
            '<span>© 2027 CodeMeet. Tous droits réservés.</span>' +
            '<span style="opacity:.8">18+ &nbsp;|&nbsp; L\'abus d\'alcool est dangereux pour la santé. À consommer avec modération.</span>' +
          '</div>' +
        '</div>' +
      '</footer>';
    const mount = document.getElementById('site-footer');
    if (mount) mount.innerHTML = footer;
  };

  /* ---------- Event-card placeholder artwork (consistent SVG) ----------
     NOTE: these are generated placeholders. Replace with real event
     photography/illustration in assets/events/ when available. */
  CM.eventVisual = function (ev) {
    const colors = (D.cityColors[ev.city] || ['#06452E', '#0C6B45']);
    const gid = 'g_' + ev.id.replace(/[^a-z0-9]/gi, '');
    return (
      '<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Visuel ' + ev.city + '">' +
        '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + colors[0] + '"/><stop offset="1" stop-color="' + colors[1] + '"/>' +
        '</linearGradient></defs>' +
        '<rect width="400" height="250" fill="url(#' + gid + ')"/>' +
        '<circle cx="330" cy="60" r="120" fill="#C4FF00" opacity="0.08"/>' +
        '<circle cx="60" cy="210" r="90" fill="#C4FF00" opacity="0.06"/>' +
        '<g fill="#C4FF00" opacity="0.9">' +
          '<path d="M150 108l-20 17 20 17" fill="none" stroke="#C4FF00" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M250 108l20 17-20 17" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M215 100l-30 50" stroke="#C4FF00" stroke-width="7" stroke-linecap="round"/>' +
        '</g>' +
        '<text x="200" y="196" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="30" font-weight="800" fill="#ffffff">' + ev.city + '</text>' +
        '<text x="200" y="222" text-anchor="middle" font-family="Satoshi, sans-serif" font-size="13" fill="#C4FF00" letter-spacing="2">SOIRÉE TECH &amp; NETWORKING</text>' +
      '</svg>'
    );
  };

  /* ---------- Mobile menu ---------- */
  CM.initMobileMenu = function () {
    const menu = document.getElementById('mobileMenu');
    const open = document.getElementById('menuOpen');
    const close = document.getElementById('menuClose');
    if (!menu || !open) return;
    const show = function () { menu.classList.add('open'); document.body.style.overflow = 'hidden'; };
    const hide = function () { menu.classList.remove('open'); document.body.style.overflow = ''; };
    open.addEventListener('click', show);
    if (close) close.addEventListener('click', hide);
    menu.addEventListener('click', function (e) { if (e.target === menu) hide(); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', hide); });
  };

  /* ---------- Scroll reveal ---------- */
  CM.initReveal = function () {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  };

  /* ---------- Animated progress bars ---------- */
  CM.initProgress = function () {
    const bars = document.querySelectorAll('.progress > span[data-fill]');
    if (!('IntersectionObserver' in window)) {
      bars.forEach(function (b) { b.style.width = b.getAttribute('data-fill') + '%'; });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          const b = en.target; b.style.width = b.getAttribute('data-fill') + '%'; io.unobserve(b);
        }
      });
    }, { threshold: 0.4 });
    bars.forEach(function (b) { io.observe(b); });
  };

  /* ---------- Toast ---------- */
  let toastWrap;
  CM.toast = function (msg, opts) {
    opts = opts || {};
    if (!toastWrap) { toastWrap = document.createElement('div'); toastWrap.className = 'toast-wrap'; document.body.appendChild(toastWrap); }
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = '<span class="spark">' + CM.icon.check + '</span><span>' + msg + '</span>';
    toastWrap.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 260); }, opts.duration || 2600);
  };

  /* ---------- Newsletter (demo) ---------- */
  CM.initNewsletter = function () {
    document.querySelectorAll('form[data-newsletter]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        if (input && input.value) { CM.toast('Merci ! Tu es bien abonné·e à la newsletter.'); input.value = ''; }
      });
    });
  };

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    CM.renderHeader(document.body.getAttribute('data-page') || '');
    CM.renderFooter();
    CM.initReveal();
    CM.initProgress();
    CM.initNewsletter();
    if (window.Cart) window.Cart.init();
    document.documentElement.classList.add('cm-ready');
  });
})();
