/* ============================================================
   CodeMeet Benin — cart.js
   Shopping cart persisted in localStorage. Renders the cart
   drawer opened from the header cart icon.
   Cart line item: { eventId, category:'standard'|'vip', qty }
   ============================================================ */

(function () {
  'use strict';

  const D = window.CODEMEET;
  const KEY = 'codemeet.cart.v1';
  const Cart = (window.Cart = {});

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch (e) { return []; }
  }
  function save(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
  }

  Cart.items = load();

  Cart.count = function () {
    return Cart.items.reduce(function (n, it) { return n + it.qty; }, 0);
  };
  Cart.total = function () {
    return Cart.items.reduce(function (sum, it) {
      const ev = D.getEvent(it.eventId); if (!ev) return sum;
      return sum + ev[it.category] * it.qty;
    }, 0);
  };

  Cart.add = function (eventId, category, qty) {
    qty = qty || 1;
    const existing = Cart.items.find(function (it) { return it.eventId === eventId && it.category === category; });
    if (existing) existing.qty += qty; else Cart.items.push({ eventId: eventId, category: category, qty: qty });
    save(Cart.items); Cart.updateBadge(); Cart.renderDrawer();
  };
  Cart.setQty = function (eventId, category, qty) {
    const it = Cart.items.find(function (x) { return x.eventId === eventId && x.category === category; });
    if (!it) return;
    it.qty = Math.max(1, qty);
    save(Cart.items); Cart.updateBadge(); Cart.renderDrawer();
  };
  Cart.remove = function (eventId, category) {
    Cart.items = Cart.items.filter(function (it) { return !(it.eventId === eventId && it.category === category); });
    save(Cart.items); Cart.updateBadge(); Cart.renderDrawer();
  };
  Cart.clear = function () { Cart.items = []; save(Cart.items); Cart.updateBadge(); Cart.renderDrawer(); };

  Cart.updateBadge = function () {
    const el = document.getElementById('cartCount');
    if (!el) return;
    const n = Cart.count();
    el.textContent = n; el.setAttribute('data-count', n);
  };

  /* ---------- Drawer ---------- */
  function ensureDrawer() {
    let overlay = document.getElementById('cartOverlay');
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.id = 'cartOverlay';
    overlay.innerHTML =
      '<aside class="cart-drawer" role="dialog" aria-label="Panier">' +
        '<div class="flex items-center justify-between p-5" style="border-bottom:1px solid var(--border)">' +
          '<h3 class="text-xl">Mon panier</h3>' +
          '<button class="cart-btn" id="cartClose" aria-label="Fermer">' + window.CM.icon.close + '</button>' +
        '</div>' +
        '<div class="flex-1 overflow-auto p-5" id="cartBody"></div>' +
        '<div class="p-5" id="cartFoot" style="border-top:1px solid var(--border)"></div>' +
      '</aside>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) Cart.close(); });
    overlay.querySelector('#cartClose').addEventListener('click', Cart.close);
    return overlay;
  }

  Cart.renderDrawer = function () {
    const overlay = document.getElementById('cartOverlay');
    if (!overlay) return;
    const body = overlay.querySelector('#cartBody');
    const foot = overlay.querySelector('#cartFoot');

    if (!Cart.items.length) {
      body.innerHTML =
        '<div class="text-center" style="padding:48px 10px;color:var(--text-secondary)">' +
          '<div style="font-size:42px" class="mb-3">🎟️</div>' +
          '<p class="font-semibold text-base" style="color:var(--text-main)">Ton panier est vide</p>' +
          '<p class="text-sm mt-1">Choisis une édition et ajoute un billet.</p>' +
          '<a href="' + (window.CM.pathPrefix || '') + 'evenements.html" class="btn btn-outline mt-5">Voir les événements</a>' +
        '</div>';
      foot.innerHTML = '';
      return;
    }

    body.innerHTML = Cart.items.map(function (it) {
      const ev = D.getEvent(it.eventId); if (!ev) return '';
      const unit = ev[it.category];
      const label = it.category === 'vip' ? 'VIP' : 'Standard';
      return (
        '<div class="card p-4 mb-3" style="box-shadow:none">' +
          '<div class="flex items-start justify-between gap-3">' +
            '<div>' +
              '<p class="font-bold">' + ev.city + '</p>' +
              '<p class="text-sm text-muted">' + ev.shortDate + ' · ' + label + '</p>' +
              '<p class="text-sm font-semibold mt-1">' + D.fmtFCFA(unit) + '</p>' +
            '</div>' +
            '<button class="text-sm font-semibold" style="color:#c0392b" data-remove="' + it.eventId + '|' + it.category + '">Retirer</button>' +
          '</div>' +
          '<div class="flex items-center justify-between mt-3">' +
            '<div class="stepper">' +
              '<button data-dec="' + it.eventId + '|' + it.category + '" aria-label="Diminuer">−</button>' +
              '<input type="text" inputmode="numeric" value="' + it.qty + '" data-qty="' + it.eventId + '|' + it.category + '" aria-label="Quantité">' +
              '<button data-inc="' + it.eventId + '|' + it.category + '" aria-label="Augmenter">+</button>' +
            '</div>' +
            '<span class="font-bold">' + D.fmtFCFA(unit * it.qty) + '</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    foot.innerHTML =
      '<div class="flex items-center justify-between mb-4">' +
        '<span class="text-muted">Total (' + Cart.count() + ' billet' + (Cart.count() > 1 ? 's' : '') + ')</span>' +
        '<span class="text-2xl font-display font-extrabold">' + D.fmtFCFA(Cart.total()) + '</span>' +
      '</div>' +
      '<a href="' + (window.CM.pathPrefix || '') + 'index.html#billets" class="btn btn-outline btn-block mb-2" id="cartContinue">Continuer mes achats</a>' +
      '<button class="btn btn-primary btn-block" id="cartCheckout">Passer au paiement</button>';

    // wire controls
    body.querySelectorAll('[data-remove]').forEach(function (b) {
      b.addEventListener('click', function () { const p = b.getAttribute('data-remove').split('|'); Cart.remove(p[0], p[1]); window.CM.toast('Billet retiré du panier.'); });
    });
    body.querySelectorAll('[data-inc]').forEach(function (b) {
      b.addEventListener('click', function () { const p = b.getAttribute('data-inc').split('|'); const it = find(p); Cart.setQty(p[0], p[1], it.qty + 1); });
    });
    body.querySelectorAll('[data-dec]').forEach(function (b) {
      b.addEventListener('click', function () { const p = b.getAttribute('data-dec').split('|'); const it = find(p); Cart.setQty(p[0], p[1], it.qty - 1); });
    });
    body.querySelectorAll('[data-qty]').forEach(function (inp) {
      inp.addEventListener('change', function () { const p = inp.getAttribute('data-qty').split('|'); const v = parseInt(inp.value, 10) || 1; Cart.setQty(p[0], p[1], v); });
    });
    const co = foot.querySelector('#cartCheckout');
    if (co) co.addEventListener('click', function () { Cart.close(); window.Checkout && window.Checkout.openFromCart(); });
    const cont = foot.querySelector('#cartContinue');
    if (cont) cont.addEventListener('click', Cart.close);
  };

  function find(p) { return Cart.items.find(function (x) { return x.eventId === p[0] && x.category === p[1]; }) || { qty: 1 }; }

  Cart.open = function () { ensureDrawer(); Cart.renderDrawer(); const o = document.getElementById('cartOverlay'); o.classList.add('open'); document.body.style.overflow = 'hidden'; };
  Cart.close = function () { const o = document.getElementById('cartOverlay'); if (o) o.classList.remove('open'); document.body.style.overflow = ''; };

  Cart.init = function () {
    Cart.items = load();
    Cart.updateBadge();
    const openBtn = document.getElementById('cartOpen');
    if (openBtn) openBtn.addEventListener('click', Cart.open);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') Cart.close(); });
  };
})();
