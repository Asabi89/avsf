/* ============================================================
   CodeMeet Benin — account.js
   DEMO account + tickets using localStorage.
   IMPORTANT: localStorage is NOT secure authentication and does
   NOT prove ticket ownership. This is a front-end demonstration
   only; a production system needs a secure backend.
   ============================================================ */

(function () {
  'use strict';

  const D = window.CODEMEET;
  const Account = (window.Account = {});
  const UKEY = 'codemeet.user.v1';
  const TKEY = 'codemeet.tickets.v1';

  function readJSON(k, fb) { try { return JSON.parse(localStorage.getItem(k)) || fb; } catch (e) { return fb; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  Account.current = function () { return readJSON(UKEY, null); };
  Account.tickets = function () { return readJSON(TKEY, []); };

  Account.register = function (user) {
    const u = { name: user.name, email: user.email, phone: user.phone || '', city: user.city || '', createdAt: new Date().toISOString() };
    writeJSON(UKEY, u);
    return u;
  };
  Account.login = function (email) {
    // demo: "logs in" by remembering an email; no password verification
    let u = Account.current();
    if (!u || u.email !== email) u = { name: email.split('@')[0], email: email, phone: '', city: '', createdAt: new Date().toISOString() };
    writeJSON(UKEY, u);
    return u;
  };
  Account.update = function (patch) {
    const u = Object.assign({}, Account.current() || {}, patch);
    writeJSON(UKEY, u); return u;
  };
  Account.logout = function () { try { localStorage.removeItem(UKEY); } catch (e) {} };

  Account.addTickets = function (tickets) {
    const all = Account.tickets().concat(tickets);
    writeJSON(TKEY, all);
  };

  /* ---------- Page rendering (compte.html) ---------- */
  Account.mountPage = function () {
    const root = document.getElementById('accountRoot');
    if (!root) return;
    const user = Account.current();
    if (!user) renderAuth(root); else renderDashboard(root, user);
  };

  function renderAuth(root) {
    root.innerHTML =
      '<div class="grid gap-8 lg:grid-cols-2 items-start">' +
        // Login
        '<div class="card p-7">' +
          '<h2 class="text-2xl mb-1">Se connecter</h2>' +
          '<p class="text-muted text-sm mb-5">Accède à tes billets et à ton historique.</p>' +
          '<form id="loginForm">' +
            '<div class="field"><label for="liEmail">Email</label><input class="input" id="liEmail" type="email" required placeholder="toi@email.com"></div>' +
            '<div class="field"><label for="liPass">Mot de passe</label><input class="input" id="liPass" type="password" placeholder="••••••••"></div>' +
            '<button class="btn btn-primary btn-block btn-lg mt-2">Connexion</button>' +
          '</form>' +
          '<p class="text-xs text-muted mt-4">Démonstration : la connexion n\'est pas sécurisée et ne vérifie pas de mot de passe.</p>' +
        '</div>' +
        // Register
        '<div class="card p-7" style="background:var(--off-white)">' +
          '<h2 class="text-2xl mb-1">Créer un compte</h2>' +
          '<p class="text-muted text-sm mb-5">Rejoins la communauté CodeMeet.</p>' +
          '<form id="registerForm">' +
            '<div class="field"><label for="rName">Nom complet</label><input class="input" id="rName" required placeholder="Ex. Awa Dossou"></div>' +
            '<div class="field"><label for="rEmail">Email</label><input class="input" id="rEmail" type="email" required placeholder="toi@email.com"></div>' +
            '<div class="grid grid-cols-2 gap-3">' +
              '<div class="field"><label for="rPhone">Téléphone</label><input class="input" id="rPhone" placeholder="+229 ..."></div>' +
              '<div class="field"><label for="rCity">Ville</label><select class="input" id="rCity">' + cityOptions() + '</select></div>' +
            '</div>' +
            '<button class="btn btn-dark btn-block btn-lg mt-2">Créer mon compte</button>' +
          '</form>' +
        '</div>' +
      '</div>';

    root.querySelector('#loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const email = root.querySelector('#liEmail').value.trim();
      if (!email) return;
      Account.login(email); window.CM.toast('Connecté·e (démo).'); Account.mountPage();
    });
    root.querySelector('#registerForm').addEventListener('submit', function (e) {
      e.preventDefault();
      Account.register({
        name: root.querySelector('#rName').value.trim(),
        email: root.querySelector('#rEmail').value.trim(),
        phone: root.querySelector('#rPhone').value.trim(),
        city: root.querySelector('#rCity').value,
      });
      window.CM.toast('Compte créé (démo).'); Account.mountPage();
    });
  }

  function cityOptions() {
    const cities = D.events.map(function (e) { return e.city; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
    return ['<option value="">Ville</option>'].concat(cities.map(function (c) { return '<option>' + c + '</option>'; })).join('');
  }

  function renderDashboard(root, user) {
    const tickets = Account.tickets();
    const upcoming = tickets.filter(function (t) { const ev = D.getEvent(t.eventId); return ev && new Date(ev.date) >= startOfToday(); });
    const history = tickets.filter(function (t) { const ev = D.getEvent(t.eventId); return !ev || new Date(ev.date) < startOfToday(); });

    root.innerHTML =
      '<div class="grid gap-7 lg:grid-cols-[320px_1fr] items-start">' +
        // sidebar
        '<aside class="card p-6">' +
          '<div class="flex items-center gap-3 mb-5">' +
            '<div class="avatar flex items-center justify-center font-display font-extrabold text-forest" style="font-size:1.1rem">' + initials(user.name) + '</div>' +
            '<div><p class="font-bold leading-tight">' + escapeHtml(user.name || 'Membre') + '</p><p class="text-sm text-muted">' + escapeHtml(user.email) + '</p></div>' +
          '</div>' +
          '<nav class="space-y-1 text-sm">' +
            '<a class="nav-link active" href="#billets">Mes billets</a>' +
            '<a class="nav-link" href="#infos">Informations personnelles</a>' +
            '<a class="nav-link" href="#historique">Historique</a>' +
          '</nav>' +
          '<button class="btn btn-outline btn-block mt-5" id="logoutBtn">Se déconnecter</button>' +
        '</aside>' +
        // main
        '<div class="space-y-8">' +
          // tickets
          '<section id="billets">' +
            '<div class="flex items-center justify-between mb-4"><h2 class="text-2xl">Mes billets</h2>' +
            '<span class="badge">' + upcoming.length + ' à venir</span></div>' +
            (upcoming.length ? '<div class="grid gap-4 md:grid-cols-2" id="ticketGrid">' + upcoming.map(ticketCard).join('') + '</div>'
              : emptyTickets()) +
          '</section>' +
          // personal info
          '<section id="infos" class="card p-7">' +
            '<h2 class="text-2xl mb-4">Informations personnelles</h2>' +
            '<form id="infoForm" class="grid gap-3 md:grid-cols-2">' +
              '<div class="field"><label>Nom complet</label><input class="input" id="piName" value="' + escapeAttr(user.name || '') + '"></div>' +
              '<div class="field"><label>Email</label><input class="input" id="piEmail" value="' + escapeAttr(user.email || '') + '"></div>' +
              '<div class="field"><label>Téléphone</label><input class="input" id="piPhone" value="' + escapeAttr(user.phone || '') + '"></div>' +
              '<div class="field"><label>Ville</label><select class="input" id="piCity">' + cityOptions() + '</select></div>' +
              '<div class="md:col-span-2"><button class="btn btn-primary">Enregistrer</button></div>' +
            '</form>' +
          '</section>' +
          // history
          '<section id="historique">' +
            '<h2 class="text-2xl mb-4">Historique des billets</h2>' +
            (history.length ? '<div class="space-y-3">' + history.map(historyRow).join('') + '</div>'
              : '<p class="text-muted text-sm card p-5" style="box-shadow:none">Aucun billet passé pour le moment.</p>') +
          '</section>' +
        '</div>' +
      '</div>';

    // preselect city
    const citySel = root.querySelector('#piCity');
    if (citySel && user.city) citySel.value = user.city;

    root.querySelector('#logoutBtn').addEventListener('click', function () { Account.logout(); window.CM.toast('Déconnecté·e.'); Account.mountPage(); });
    root.querySelector('#infoForm').addEventListener('submit', function (e) {
      e.preventDefault();
      Account.update({
        name: root.querySelector('#piName').value.trim(),
        email: root.querySelector('#piEmail').value.trim(),
        phone: root.querySelector('#piPhone').value.trim(),
        city: root.querySelector('#piCity').value,
      });
      window.CM.toast('Informations enregistrées.'); Account.mountPage();
    });

    // render QR for each ticket + wire detail buttons
    root.querySelectorAll('[data-qr]').forEach(function (el) { window.CMqr(el, el.getAttribute('data-qr'), 92); });
    root.querySelectorAll('[data-view]').forEach(function (b) {
      b.addEventListener('click', function () { showTicketModal(b.getAttribute('data-view')); });
    });
  }

  function ticketCard(t) {
    return (
      '<div class="card card-hover p-5">' +
        '<div class="flex items-start justify-between gap-3">' +
          '<div>' +
            '<span class="badge ' + (t.category === 'vip' ? 'badge-dark' : '') + '">' + (t.category === 'vip' ? 'VIP' : 'Standard') + '</span>' +
            '<p class="font-display font-extrabold text-xl mt-2">' + t.city + '</p>' +
            '<p class="text-sm text-muted">' + t.dateLabel + '</p>' +
            '<p class="text-sm text-muted">' + t.time + '</p>' +
            '<p class="text-xs text-muted mt-2">N° ' + t.ref + '</p>' +
          '</div>' +
          '<div class="ticket-qr" style="padding:6px;background:#fff;border:1px solid var(--border)" data-qr="' + t.id + '"></div>' +
        '</div>' +
        '<button class="btn btn-outline btn-block mt-4" data-view="' + t.id + '">Voir le billet</button>' +
      '</div>'
    );
  }

  function historyRow(t) {
    return '<div class="card p-4 flex items-center justify-between" style="box-shadow:none">' +
      '<div><p class="font-bold">' + t.city + ' · ' + (t.category === 'vip' ? 'VIP' : 'Standard') + '</p>' +
      '<p class="text-sm text-muted">' + t.dateLabel + ' · N° ' + t.ref + '</p></div>' +
      '<span class="badge" style="background:var(--border);color:var(--text-secondary)">Passé</span></div>';
  }

  function emptyTickets() {
    return '<div class="card p-8 text-center" style="box-shadow:none">' +
      '<div style="font-size:40px" class="mb-2">🎟️</div>' +
      '<p class="font-semibold">Tu n\'as pas encore de billet</p>' +
      '<p class="text-sm text-muted mt-1 mb-4">Réserve ta place pour une prochaine édition.</p>' +
      '<a class="btn btn-primary" href="' + (window.CM.pathPrefix || '') + 'evenements.html">Voir les événements</a></div>';
  }

  function showTicketModal(id) {
    const t = Account.tickets().find(function (x) { return x.id === id; });
    if (!t) return;
    let o = document.getElementById('ticketModal');
    if (!o) { o = document.createElement('div'); o.className = 'overlay'; o.id = 'ticketModal';
      o.innerHTML = '<div class="modal-box" style="max-width:520px"></div>'; document.body.appendChild(o);
      o.addEventListener('click', function (e) { if (e.target === o) { o.classList.remove('open'); document.body.style.overflow = ''; } }); }
    o.querySelector('.modal-box').innerHTML =
      '<div class="p-5">' +
        '<div class="flex justify-between items-center mb-4"><h3 class="text-xl">Ton billet</h3>' +
        '<button class="cart-btn" id="tmClose">' + window.CM.icon.close + '</button></div>' +
        stubFull(t) +
        '<button class="btn btn-primary btn-block mt-4" id="tmPrint">Imprimer / télécharger</button>' +
      '</div>';
    o.classList.add('open'); document.body.style.overflow = 'hidden';
    o.querySelector('[data-qr]') && window.CMqr(o.querySelector('[data-qr]'), t.id, 120);
    o.querySelector('#tmClose').addEventListener('click', function () { o.classList.remove('open'); document.body.style.overflow = ''; });
    o.querySelector('#tmPrint').addEventListener('click', function () { printNode(o.querySelector('#printableTicket')); });
  }

  function stubFull(t) {
    const base = window.CM.pathPrefix || '';
    return '<div class="ticket-stub text-left" id="printableTicket">' +
      '<div style="padding:22px">' +
        '<div class="flex items-center gap-2 mb-3"><img src="' + base + 'assets/logo.svg" width="30" height="30" alt=""><span class="logo-word" style="color:#fff;font-size:1.15rem">Code<span class="accent">Meet</span></span></div>' +
        '<p style="color:var(--primary-lime);font-weight:800;font-size:.72rem;letter-spacing:1.5px">' + (t.category === 'vip' ? 'BILLET VIP' : 'BILLET STANDARD') + '</p>' +
        '<p class="font-display font-extrabold" style="font-size:1.4rem;margin-top:4px">' + t.city + '</p>' +
        '<div style="color:rgba(255,255,255,.85);font-size:.85rem;margin-top:10px;line-height:1.7"><div>' + escapeHtml(t.attendee) + '</div><div>' + t.dateLabel + '</div><div>' + t.time + ' · ' + t.city + '</div></div>' +
        '<p style="color:rgba(255,255,255,.6);font-size:.7rem;margin-top:12px">N° ' + t.ref + ' &nbsp;|&nbsp; 18+</p>' +
      '</div>' +
      '<div class="stub-right"><span style="color:#fff;font-weight:800;font-size:.72rem;letter-spacing:1px">ENTRÉE</span>' +
        '<div class="ticket-qr" data-qr="' + t.id + '"></div>' +
        '<span style="color:rgba(255,255,255,.7);font-size:.65rem">' + t.ref + '</span></div>' +
    '</div>';
  }

  function printNode(node) {
    if (!node) return;
    const base = window.CM.pathPrefix || '';
    const w = window.open('', '_blank', 'width=720,height=560');
    if (!w) { window.print(); return; }
    var origin = location.origin + base;
    w.document.write('<html><head><title>Billet CodeMeet</title>' +
      '<link rel="stylesheet" href="' + origin + 'css/tailwind.css">' +
      '<link rel="stylesheet" href="' + origin + 'css/fonts.css">' +
      '<link rel="stylesheet" href="' + origin + 'css/styles.css">' +
      '<style>body{padding:28px}</style></head><body>' + node.outerHTML + '</body></html>');
    w.document.close(); setTimeout(function () { w.print(); }, 350);
  }

  /* ---------- utils ---------- */
  function initials(name) { if (!name) return 'CM'; const p = name.trim().split(/\s+/); return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase(); }
  function startOfToday() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function escapeHtml(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function escapeAttr(s) { return escapeHtml(s).replace(/'/g, '&#39;'); }

  document.addEventListener('DOMContentLoaded', Account.mountPage);
})();
