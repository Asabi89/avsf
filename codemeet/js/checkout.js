/* ============================================================
   CodeMeet Benin — checkout.js
   Multi-step ticket purchase flow (demonstration only).
   Steps: category → quantity → attendee info → order summary →
          payment interface → confirmation (QR ticket).
   No real payment is processed. Tickets are stored locally via
   the Account module for demo purposes.
   ============================================================ */

(function () {
  'use strict';

  const D = window.CODEMEET;
  const Checkout = (window.Checkout = {});

  const CITY_CODE = { Parakou: 'PA', Cotonou: 'CO', 'Porto-Novo': 'PN', Bohicon: 'BO', 'Kétou': 'KE' };

  let state = null; // { mode, lines:[{eventId,category,qty}], attendee:{}, payment:'' , step }

  function base() { return window.CM.pathPrefix || ''; }

  function ensureModal() {
    let o = document.getElementById('checkoutOverlay');
    if (o) return o;
    o = document.createElement('div');
    o.className = 'overlay';
    o.id = 'checkoutOverlay';
    o.innerHTML = '<div class="modal-box" role="dialog" aria-label="Achat de billet" id="checkoutBox"></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function (e) { if (e.target === o) Checkout.close(); });
    return o;
  }

  Checkout.close = function () {
    const o = document.getElementById('checkoutOverlay');
    if (o) o.classList.remove('open');
    document.body.style.overflow = '';
  };
  function show() {
    const o = ensureModal();
    o.classList.add('open');
    document.body.style.overflow = 'hidden';
    render();
  }

  /* ---- entry points ---- */
  Checkout.open = function (eventId, category) {
    const ev = D.getEvent(eventId);
    if (!ev) return;
    state = { mode: 'single', lines: [{ eventId: eventId, category: category || 'standard', qty: 1 }], attendee: {}, payment: '', step: 1 };
    show();
  };
  Checkout.openFromCart = function () {
    if (!window.Cart || !window.Cart.items.length) { window.CM.toast('Ton panier est vide.'); return; }
    state = { mode: 'cart', lines: window.Cart.items.map(function (i) { return { eventId: i.eventId, category: i.category, qty: i.qty }; }), attendee: {}, payment: '', step: 3 };
    show();
  };

  /* ---- totals ---- */
  function lineTotal(l) { const ev = D.getEvent(l.eventId); return ev[l.category] * l.qty; }
  function grandTotal() { return state.lines.reduce(function (s, l) { return s + lineTotal(l); }, 0); }
  function totalQty() { return state.lines.reduce(function (s, l) { return s + l.qty; }, 0); }

  /* ---- step chrome ---- */
  function header(title, stepLabel) {
    return (
      '<div class="flex items-center justify-between p-5" style="border-bottom:1px solid var(--border)">' +
        '<div><p class="text-xs font-semibold text-muted uppercase tracking-wide">' + stepLabel + '</p>' +
        '<h3 class="text-2xl mt-0.5">' + title + '</h3></div>' +
        '<button class="cart-btn" id="coClose" aria-label="Fermer">' + window.CM.icon.close + '</button>' +
      '</div>'
    );
  }

  function render() {
    const box = document.getElementById('checkoutBox');
    const s = state.step;
    if (s === 1) box.innerHTML = stepCategory();
    else if (s === 2) box.innerHTML = stepQuantity();
    else if (s === 3) box.innerHTML = stepInfo();
    else if (s === 4) box.innerHTML = stepSummary();
    else if (s === 5) box.innerHTML = stepPayment();
    else if (s === 6) box.innerHTML = stepConfirm();
    wire();
  }

  /* ---------- Step 1: category (single mode) ---------- */
  function stepCategory() {
    const l = state.lines[0];
    const ev = D.getEvent(l.eventId);
    function opt(cat, name, perk) {
      const sel = l.category === cat ? 'selected' : '';
      return (
        '<div class="tkt-option ' + sel + '" data-cat="' + cat + '">' +
          '<div class="flex items-center gap-3">' +
            '<span class="radio-dot"></span>' +
            '<div><p class="font-bold">' + name + '</p><p class="text-sm text-muted">' + perk + '</p></div>' +
          '</div>' +
          '<span class="font-display font-extrabold text-lg">' + D.fmtFCFA(ev[cat]) + '</span>' +
        '</div>'
      );
    }
    return header(ev.city, 'Étape 1 / 6 · Catégorie') +
      '<div class="p-5">' +
        '<p class="text-muted mb-4 text-sm">' + ev.dateLabel + ' · ' + ev.time + '</p>' +
        '<div class="space-y-3">' +
          opt('standard', 'Billet Standard', 'Accès à la soirée') +
          opt('vip', 'Billet VIP', 'Accès prioritaire + espace VIP') +
        '</div>' +
        '<button class="btn btn-primary btn-block btn-lg mt-6" id="coNext">Continuer</button>' +
      '</div>';
  }

  /* ---------- Step 2: quantity ---------- */
  function stepQuantity() {
    const l = state.lines[0];
    const ev = D.getEvent(l.eventId);
    return header(ev.city, 'Étape 2 / 6 · Quantité') +
      '<div class="p-5">' +
        '<div class="tkt-option selected mb-5" style="cursor:default">' +
          '<div><p class="font-bold">' + (l.category === 'vip' ? 'Billet VIP' : 'Billet Standard') + '</p>' +
          '<p class="text-sm text-muted">' + ev.dateLabel + '</p></div>' +
          '<span class="font-display font-extrabold text-lg">' + D.fmtFCFA(ev[l.category]) + '</span>' +
        '</div>' +
        '<div class="flex items-center justify-between">' +
          '<span class="font-semibold">Nombre de billets</span>' +
          '<div class="stepper"><button id="qDec">−</button>' +
          '<input type="text" inputmode="numeric" id="qVal" value="' + l.qty + '"><button id="qInc">+</button></div>' +
        '</div>' +
        '<div class="flex items-center justify-between mt-6 pt-5" style="border-top:1px solid var(--border)">' +
          '<span class="text-muted">Sous-total</span>' +
          '<span class="text-2xl font-display font-extrabold" id="qTotal">' + D.fmtFCFA(lineTotal(l)) + '</span>' +
        '</div>' +
        '<div class="flex gap-3 mt-6">' +
          '<button class="btn btn-outline" id="coBack">Retour</button>' +
          '<button class="btn btn-primary flex-1" id="coNext">Continuer</button>' +
        '</div>' +
      '</div>';
  }

  /* ---------- Step 3: attendee info ---------- */
  function stepInfo() {
    const a = state.attendee;
    const cities = D.events.map(function (e) { return e.city; });
    const cityOpts = ['<option value="">Choisis ta ville</option>'].concat(
      cities.filter(function (c, i) { return cities.indexOf(c) === i; })
        .map(function (c) { return '<option ' + (a.city === c ? 'selected' : '') + '>' + c + '</option>'; })
    ).join('');
    const backStep = state.mode === 'cart' ? null : 2;
    return header('Tes informations', 'Étape 3 / 6 · Participant') +
      '<div class="p-5">' +
        '<div class="field"><label for="fName">Nom complet</label><input class="input" id="fName" value="' + (a.name || '') + '" placeholder="Ex. Awa Dossou"></div>' +
        '<div class="field"><label for="fEmail">Email</label><input class="input" id="fEmail" type="email" value="' + (a.email || '') + '" placeholder="toi@email.com"></div>' +
        '<div class="grid grid-cols-2 gap-3">' +
          '<div class="field"><label for="fPhone">Téléphone</label><input class="input" id="fPhone" value="' + (a.phone || '') + '" placeholder="+229 ..."></div>' +
          '<div class="field"><label for="fCity">Ville</label><select class="input" id="fCity">' + cityOpts + '</select></div>' +
        '</div>' +
        '<p class="text-xs text-muted mt-1">Le QR de ton billet ne contiendra qu\'un identifiant unique, jamais tes données personnelles.</p>' +
        '<div class="flex gap-3 mt-5">' +
          (backStep ? '<button class="btn btn-outline" id="coBack">Retour</button>' : '') +
          '<button class="btn btn-primary flex-1" id="coNext">Voir le récapitulatif</button>' +
        '</div>' +
      '</div>';
  }

  /* ---------- Step 4: order summary ---------- */
  function stepSummary() {
    const rows = state.lines.map(function (l) {
      const ev = D.getEvent(l.eventId);
      return (
        '<div class="flex items-start justify-between py-3" style="border-bottom:1px dashed var(--border)">' +
          '<div><p class="font-bold">' + ev.city + ' · ' + (l.category === 'vip' ? 'VIP' : 'Standard') + '</p>' +
          '<p class="text-sm text-muted">' + ev.dateLabel + ' · ' + ev.time + '</p>' +
          '<p class="text-sm text-muted">' + D.fmtFCFA(ev[l.category]) + ' × ' + l.qty + '</p></div>' +
          '<span class="font-bold whitespace-nowrap">' + D.fmtFCFA(lineTotal(l)) + '</span>' +
        '</div>'
      );
    }).join('');
    return header('Récapitulatif', 'Étape 4 / 6 · Commande') +
      '<div class="p-5">' +
        '<div class="card p-4 mb-4" style="box-shadow:none;background:var(--off-white)">' +
          '<p class="text-sm"><span class="text-muted">Participant :</span> <b>' + (state.attendee.name || '—') + '</b></p>' +
          '<p class="text-sm"><span class="text-muted">Email :</span> ' + (state.attendee.email || '—') + '</p>' +
        '</div>' +
        rows +
        '<div class="flex items-center justify-between mt-4">' +
          '<span class="text-muted">Total (' + totalQty() + ' billet' + (totalQty() > 1 ? 's' : '') + ')</span>' +
          '<span class="text-2xl font-display font-extrabold">' + D.fmtFCFA(grandTotal()) + '</span>' +
        '</div>' +
        '<div class="flex gap-3 mt-6">' +
          '<button class="btn btn-outline" id="coBack">Retour</button>' +
          '<button class="btn btn-primary flex-1" id="coNext">Procéder au paiement</button>' +
        '</div>' +
      '</div>';
  }

  /* ---------- Step 5: payment (demo) ---------- */
  function stepPayment() {
    const methods = [
      { id: 'mtn', name: 'MTN Mobile Money', bg: '#FFCC00', fg: '#000', abbr: 'MTN' },
      { id: 'moov', name: 'Moov Money', bg: '#0066B3', fg: '#fff', abbr: 'Moov' },
      { id: 'card', name: 'Carte bancaire', bg: '#06452E', fg: '#C4FF00', abbr: 'CB' },
    ];
    const tiles = methods.map(function (m) {
      const sel = state.payment === m.id ? 'selected' : '';
      return (
        '<label class="pay-tile ' + sel + '" data-pay="' + m.id + '">' +
          '<span class="pay-logo" style="background:' + m.bg + ';color:' + m.fg + '">' + m.abbr + '</span>' +
          '<span class="flex-1">' + m.name + '</span>' +
          '<span class="radio-dot"></span>' +
        '</label>'
      );
    }).join('');
    return header('Paiement', 'Étape 5 / 6 · Paiement') +
      '<div class="p-5">' +
        '<div class="badge" style="background:#FFF4D6;color:#8A6D00;margin-bottom:14px">⚠️ Démonstration — aucun paiement réel n\'est effectué</div>' +
        '<div class="space-y-3">' + tiles + '</div>' +
        '<div id="payDetails" class="mt-4"></div>' +
        '<div class="flex items-center justify-between mt-5 pt-4" style="border-top:1px solid var(--border)">' +
          '<span class="text-muted">Montant</span><span class="text-xl font-display font-extrabold">' + D.fmtFCFA(grandTotal()) + '</span>' +
        '</div>' +
        '<div class="flex gap-3 mt-5">' +
          '<button class="btn btn-outline" id="coBack">Retour</button>' +
          '<button class="btn btn-primary flex-1" id="coPay">Payer ' + D.fmtFCFA(grandTotal()) + ' (démo)</button>' +
        '</div>' +
      '</div>';
  }

  function payDetails(id) {
    if (id === 'card') {
      return '<div class="card p-4" style="box-shadow:none">' +
        '<div class="field"><label>Numéro de carte</label><input class="input" placeholder="4242 4242 4242 4242" inputmode="numeric"></div>' +
        '<div class="grid grid-cols-2 gap-3"><div class="field"><label>Expiration</label><input class="input" placeholder="MM/AA"></div>' +
        '<div class="field"><label>CVC</label><input class="input" placeholder="123" inputmode="numeric"></div></div></div>';
    }
    const name = id === 'mtn' ? 'MTN Mobile Money' : 'Moov Money';
    return '<div class="card p-4" style="box-shadow:none">' +
      '<div class="field"><label>Numéro ' + name + '</label><input class="input" placeholder="+229 01 ..." inputmode="tel"></div>' +
      '<p class="text-xs text-muted">Tu recevras une demande de confirmation sur ton téléphone (simulation).</p></div>';
  }

  /* ---------- Step 6: confirmation + QR ticket(s) ---------- */
  function newRef(ev) {
    const n = Math.floor(100000 + Math.random() * 899999);
    return 'CM-' + (CITY_CODE[ev.city] || 'XX') + '-' + String(n).padStart(6, '0');
  }
  function newId() {
    return 'TCK-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  }

  function buildTickets() {
    const tickets = [];
    state.lines.forEach(function (l) {
      const ev = D.getEvent(l.eventId);
      for (let i = 0; i < l.qty; i++) {
        tickets.push({
          id: newId(), ref: newRef(ev),
          eventId: ev.id, city: ev.city, eventName: ev.name,
          dateLabel: ev.dateLabel, time: ev.time,
          category: l.category, price: ev[l.category],
          attendee: state.attendee.name || 'Invité·e',
          email: state.attendee.email || '',
          purchasedAt: new Date().toISOString(),
        });
      }
    });
    return tickets;
  }

  function stepConfirm() {
    const tickets = state._tickets;
    const first = tickets[0];
    const more = tickets.length > 1 ? '<p class="text-center text-sm text-muted mt-2">+ ' + (tickets.length - 1) + ' autre billet' + (tickets.length - 1 > 1 ? 's' : '') + ' enregistré' + (tickets.length - 1 > 1 ? 's' : '') + ' dans « Mon compte ».</p>' : '';
    return (
      '<div class="p-5 text-center">' +
        '<div class="mx-auto mb-3" style="width:64px;height:64px;border-radius:50%;background:var(--light-lime);color:var(--forest-green);display:flex;align-items:center;justify-content:center">' +
          '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' +
        '</div>' +
        '<h3 class="text-2xl">Billet confirmé 🎉</h3>' +
        '<p class="text-muted text-sm mt-1 mb-5">Voici ton billet (démonstration). Présente le QR code à l\'entrée.</p>' +
        ticketStub(first) + more +
        '<div class="badge mt-5" style="background:#FFF4D6;color:#8A6D00">Démo — un système de billetterie réel exige une vérification serveur sécurisée</div>' +
        '<div class="flex gap-3 mt-5">' +
          '<button class="btn btn-outline flex-1" id="coPrint">Imprimer / télécharger</button>' +
          '<a class="btn btn-dark flex-1" href="' + base() + 'compte.html#billets">Voir mes billets</a>' +
        '</div>' +
        '<button class="btn btn-ghost-light mt-3" id="coDone" style="color:var(--text-secondary);background:transparent;border-color:var(--border)">Fermer</button>' +
      '</div>'
    );
  }

  function ticketStub(t) {
    return (
      '<div class="ticket-stub text-left" id="printableTicket">' +
        '<div style="padding:22px">' +
          '<div class="flex items-center gap-2 mb-3"><img src="' + base() + 'assets/logo.svg" width="30" height="30" alt=""><span class="logo-word" style="color:#fff;font-size:1.15rem">Code<span class="accent">Meet</span></span></div>' +
          '<p style="color:var(--primary-lime);font-weight:800;font-size:.72rem;letter-spacing:1.5px">' + (t.category === 'vip' ? 'BILLET VIP' : 'BILLET STANDARD') + '</p>' +
          '<p class="font-display font-extrabold" style="font-size:1.4rem;margin-top:4px">' + t.city + '</p>' +
          '<div style="color:rgba(255,255,255,.85);font-size:.85rem;margin-top:10px;line-height:1.7">' +
            '<div>' + t.attendee + '</div>' +
            '<div>' + t.dateLabel + '</div>' +
            '<div>' + t.time + ' · ' + t.city + '</div>' +
          '</div>' +
          '<p style="color:rgba(255,255,255,.6);font-size:.7rem;margin-top:12px">N° ' + t.ref + ' &nbsp;|&nbsp; 18+</p>' +
        '</div>' +
        '<div class="stub-right">' +
          '<span style="color:#fff;font-weight:800;font-size:.72rem;letter-spacing:1px">ENTRÉE</span>' +
          '<div class="ticket-qr" data-qr="' + t.id + '" aria-label="QR code ' + t.ref + '"></div>' +
          '<span style="color:rgba(255,255,255,.7);font-size:.65rem;text-align:center">' + t.ref + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  /* ---- QR rendering (vendored qrcode-generator; placeholder if missing) ---- */
  CM_renderQR();
  function CM_renderQR() {
    window.CMqr = function (el, text, size) {
      size = size || 128;
      el.innerHTML = '';
      if (typeof window.qrcode === 'function') {
        try {
          var qr = window.qrcode(0, 'M');   // type 0 = auto-size
          qr.addData(String(text));
          qr.make();
          var count = qr.getModuleCount();
          var cell = Math.max(2, Math.floor(size / count));
          el.innerHTML = qr.createSvgTag({ cellSize: cell, margin: 0 });
          var svg = el.querySelector('svg');
          if (svg) { svg.setAttribute('width', size); svg.setAttribute('height', size); svg.style.display = 'block'; }
          return;
        } catch (e) {}
      }
      // Deterministic placeholder matrix (NOT a scannable code)
      el.appendChild(placeholderQR(text, size));
    };
  }
  function placeholderQR(text, size) {
    let h = 0; for (let i = 0; i < text.length; i++) { h = (h * 31 + text.charCodeAt(i)) >>> 0; }
    const n = 21, cell = size / n;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', size); svg.setAttribute('height', size); svg.setAttribute('viewBox', '0 0 ' + size + ' ' + size);
    const bg = document.createElementNS(svgNS, 'rect'); bg.setAttribute('width', size); bg.setAttribute('height', size); bg.setAttribute('fill', '#fff'); svg.appendChild(bg);
    function finder(x, y) {
      [[0, 0, 7, '#06452E'], [1, 1, 5, '#fff'], [2, 2, 3, '#06452E']].forEach(function (f) {
        const r = document.createElementNS(svgNS, 'rect');
        r.setAttribute('x', (x + f[0]) * cell); r.setAttribute('y', (y + f[1]) * cell);
        r.setAttribute('width', f[2] * cell); r.setAttribute('height', f[2] * cell); r.setAttribute('fill', f[3]); svg.appendChild(r);
      });
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue;
      h = (h * 1103515245 + 12345) >>> 0;
      if ((h >> 16) & 1) {
        const r = document.createElementNS(svgNS, 'rect');
        r.setAttribute('x', x * cell); r.setAttribute('y', y * cell); r.setAttribute('width', cell); r.setAttribute('height', cell); r.setAttribute('fill', '#06452E'); svg.appendChild(r);
      }
    }
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
    return svg;
  }

  /* ---------- wiring ---------- */
  function wire() {
    const box = document.getElementById('checkoutBox');
    const close = box.querySelector('#coClose'); if (close) close.addEventListener('click', Checkout.close);
    const back = box.querySelector('#coBack'); if (back) back.addEventListener('click', function () { goBack(); });
    const next = box.querySelector('#coNext'); if (next) next.addEventListener('click', function () { goNext(); });

    if (state.step === 1) {
      box.querySelectorAll('[data-cat]').forEach(function (o) {
        o.addEventListener('click', function () { state.lines[0].category = o.getAttribute('data-cat'); render(); });
      });
    }
    if (state.step === 2) {
      const l = state.lines[0];
      const val = box.querySelector('#qVal'), tot = box.querySelector('#qTotal');
      function sync() { l.qty = Math.max(1, parseInt(val.value, 10) || 1); val.value = l.qty; tot.textContent = D.fmtFCFA(lineTotal(l)); }
      box.querySelector('#qInc').addEventListener('click', function () { val.value = l.qty + 1; sync(); });
      box.querySelector('#qDec').addEventListener('click', function () { val.value = l.qty - 1; sync(); });
      val.addEventListener('change', sync);
    }
    if (state.step === 5) {
      const details = box.querySelector('#payDetails');
      if (state.payment) details.innerHTML = payDetails(state.payment);
      box.querySelectorAll('[data-pay]').forEach(function (t) {
        t.addEventListener('click', function () {
          state.payment = t.getAttribute('data-pay');
          box.querySelectorAll('.pay-tile').forEach(function (x) { x.classList.remove('selected'); });
          t.classList.add('selected');
          details.innerHTML = payDetails(state.payment);
        });
      });
      box.querySelector('#coPay').addEventListener('click', function () {
        if (!state.payment) { window.CM.toast('Choisis un moyen de paiement.'); return; }
        completePurchase();
      });
    }
    if (state.step === 6) {
      // render QR codes
      box.querySelectorAll('[data-qr]').forEach(function (el) { window.CMqr(el, el.getAttribute('data-qr'), 118); });
      const print = box.querySelector('#coPrint'); if (print) print.addEventListener('click', printTicket);
      const done = box.querySelector('#coDone'); if (done) done.addEventListener('click', function () { Checkout.close(); });
    }
  }

  function goNext() {
    const s = state.step;
    if (s === 1) { state.step = 2; return render(); }
    if (s === 2) { state.step = 3; return render(); }
    if (s === 3) {
      const box = document.getElementById('checkoutBox');
      const name = box.querySelector('#fName').value.trim();
      const email = box.querySelector('#fEmail').value.trim();
      const phone = box.querySelector('#fPhone').value.trim();
      const city = box.querySelector('#fCity').value;
      if (!name || !email) { window.CM.toast('Renseigne au moins ton nom et ton email.'); return; }
      state.attendee = { name: name, email: email, phone: phone, city: city };
      state.step = 4; return render();
    }
    if (s === 4) { state.step = 5; return render(); }
  }
  function goBack() {
    if (state.step === 3 && state.mode === 'cart') return; // no back past info in cart mode
    state.step = Math.max(1, state.step - 1);
    render();
  }

  function completePurchase() {
    const tickets = buildTickets();
    state._tickets = tickets;
    if (window.Account) window.Account.addTickets(tickets);
    if (state.mode === 'cart' && window.Cart) window.Cart.clear();
    state.step = 6;
    render();
    window.CM.toast('Billet(s) généré(s) — démonstration.');
  }

  function printTicket() {
    const node = document.getElementById('printableTicket');
    if (!node) return;
    const w = window.open('', '_blank', 'width=720,height=560');
    if (!w) { window.print(); return; }
    var origin = location.origin + base();
    w.document.write('<html><head><title>Billet CodeMeet</title>' +
      '<link rel="stylesheet" href="' + origin + 'css/tailwind.css">' +
      '<link rel="stylesheet" href="' + origin + 'css/fonts.css">' +
      '<link rel="stylesheet" href="' + origin + 'css/styles.css">' +
      '<style>body{padding:28px;background:#fff}</style></head><body>' +
      node.outerHTML + '<scr' + 'ipt>window.onload=function(){setTimeout(function(){window.print()},300)}</scr' + 'ipt></body></html>');
    w.document.close();
  }
})();
