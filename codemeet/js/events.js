/* ============================================================
   CodeMeet Benin — events.js
   Renders event cards and powers the Events page filters + sort.
   Also renders the "Prochaines éditions" strip on the homepage.
   ============================================================ */

(function () {
  'use strict';

  const D = window.CODEMEET;
  const Events = (window.Events = {});
  const FAVKEY = 'codemeet.favs.v1';

  function favs() { try { return JSON.parse(localStorage.getItem(FAVKEY)) || []; } catch (e) { return []; } }
  function toggleFav(id) {
    const f = favs(); const i = f.indexOf(id);
    if (i >= 0) f.splice(i, 1); else f.push(id);
    try { localStorage.setItem(FAVKEY, JSON.stringify(f)); } catch (e) {}
    return i < 0;
  }

  const base = function () { return window.CM.pathPrefix || ''; };

  /* ---------- Homepage: upcoming-editions cards (first highlighted) ---------- */
  Events.renderUpcomingStrip = function (mountId) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    mount.innerHTML = D.events.map(function (ev, i) {
      const on = i === 0;
      return (
        '<a class="edition-card' + (on ? ' active' : '') + '" href="' + base() + 'evenements.html#' + ev.id + '">' +
          '<div>' +
            '<span class="flex items-center gap-1.5 font-bold" style="color:var(--forest-green)">' + window.CM.icon.pin + ev.city + '</span>' +
            '<span class="flex items-center gap-1.5 text-sm text-muted mt-1.5">' + window.CM.icon.calendar + ev.shortDate + '</span>' +
          '</div>' +
          '<span class="edition-arrow">' + window.CM.icon.chevronR + '</span>' +
        '</a>'
      );
    }).join('');
  };

  /* ---------- Full event card (Events page) ---------- */
  Events.fullCard = function (ev) {
    const pct = Math.round((ev.sold / ev.capacity) * 100);
    const isFav = favs().indexOf(ev.id) >= 0;
    return (
      '<article class="card card-hover reveal" id="' + ev.id + '" data-city="' + ev.city + '" data-date="' + ev.date + '" data-price="' + ev.standard + '" style="overflow:hidden;display:flex;flex-direction:column">' +
        '<div class="p-3 pb-0">' +
          '<div class="evt-visual">' + window.CM.eventVisual(ev) +
            '<button class="evt-fav ' + (isFav ? 'active' : '') + '" data-fav="' + ev.id + '" aria-label="Ajouter aux favoris">' + window.CM.icon.heart + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="p-4 flex flex-col flex-1">' +
          '<div class="flex items-center gap-2 mb-1"><span class="badge">' + window.CM.icon.pin + ev.city + '</span></div>' +
          '<h3 class="text-lg mt-1">' + ev.weekday + ' ' + ev.dayNum + ' ' + monthLong(ev.monthShort) + '</h3>' +
          '<ul class="text-sm text-muted mt-2 space-y-1">' +
            '<li class="flex items-center gap-2">' + window.CM.icon.clock + ev.time + '</li>' +
            '<li class="flex items-center gap-2">' + window.CM.icon.users + ev.capacity + ' places</li>' +
          '</ul>' +
          '<div class="mt-3">' +
            '<div class="flex justify-between text-xs text-muted mb-1"><span>' + ev.sold + ' billets vendus</span><span>' + pct + '%</span></div>' +
            '<div class="progress"><span data-fill="' + pct + '"></span></div>' +
          '</div>' +
          '<div class="flex items-center justify-between mt-4 pt-3" style="border-top:1px solid var(--border)">' +
            '<div><p class="text-xs text-muted">Standard</p><p class="font-display font-extrabold">' + D.fmtFCFA(ev.standard) + '</p></div>' +
            '<div class="text-right"><p class="text-xs text-muted">VIP</p><p class="font-display font-extrabold">' + D.fmtFCFA(ev.vip) + '</p></div>' +
          '</div>' +
          '<button class="btn btn-primary btn-block mt-4" data-buy="' + ev.id + '">Acheter un billet</button>' +
        '</div>' +
      '</article>'
    );
  };

  function monthLong(m) {
    return { JAN: 'janvier', 'FÉV': 'février', MAR: 'mars', AVR: 'avril', MAI: 'mai', JUIN: 'juin', JUIL: 'juillet', AOÛT: 'août', SEP: 'septembre', OCT: 'octobre', NOV: 'novembre', 'DÉC': 'décembre' }[m] || m;
  }

  /* ---------- Events page init: filters + sort ---------- */
  Events.initListing = function () {
    const grid = document.getElementById('eventsGrid');
    if (!grid) return;

    let activeCity = 'all';
    let activeDate = '';
    let sort = 'date-asc';

    function apply() {
      let list = D.events.slice();
      if (activeCity !== 'all') list = list.filter(function (e) { return e.city === activeCity; });
      if (activeDate) list = list.filter(function (e) { return e.date === activeDate; });
      list.sort(function (a, b) {
        if (sort === 'date-asc') return a.date < b.date ? -1 : 1;
        if (sort === 'date-desc') return a.date > b.date ? -1 : 1;
        if (sort === 'price-asc') return a.standard - b.standard;
        if (sort === 'price-desc') return b.standard - a.standard;
        return 0;
      });
      grid.innerHTML = list.length
        ? list.map(Events.fullCard).join('')
        : '<p class="text-muted col-span-full text-center py-10">Aucun événement ne correspond à ta recherche.</p>';
      // reveal immediately (already in view after filtering) + progress + wire buttons
      grid.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
      grid.querySelectorAll('.progress > span[data-fill]').forEach(function (b) { b.style.width = b.getAttribute('data-fill') + '%'; });
      wireCards(grid);
      document.getElementById('eventsCount') && (document.getElementById('eventsCount').textContent = list.length);
    }

    // City filter chips
    document.querySelectorAll('[data-filter-city]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        document.querySelectorAll('[data-filter-city]').forEach(function (c) { c.classList.remove('active'); });
        chip.classList.add('active');
        activeCity = chip.getAttribute('data-filter-city');
        apply();
      });
    });
    // Date filter
    const dateInput = document.getElementById('dateFilter');
    if (dateInput) dateInput.addEventListener('change', function () { activeDate = dateInput.value; apply(); });
    const dateClear = document.getElementById('dateClear');
    if (dateClear) dateClear.addEventListener('click', function () { if (dateInput) dateInput.value = ''; activeDate = ''; apply(); });
    // Sort
    const sortSel = document.getElementById('sortSelect');
    if (sortSel) sortSel.addEventListener('change', function () { sort = sortSel.value; apply(); });

    apply();

    // Deep-link to a specific event (#id)
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) setTimeout(function () { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 200);
    }
  };

  function wireCards(scope) {
    scope.querySelectorAll('[data-buy]').forEach(function (b) {
      b.addEventListener('click', function () { window.Checkout && window.Checkout.open(b.getAttribute('data-buy')); });
    });
    scope.querySelectorAll('[data-fav]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        const on = toggleFav(b.getAttribute('data-fav'));
        b.classList.toggle('active', on);
        window.CM.toast(on ? 'Ajouté à tes favoris ♥' : 'Retiré des favoris');
      });
    });
  }
  Events.wireCards = wireCards;
})();
