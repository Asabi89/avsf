/* ============================================================
   CodeMeet Benin — Shared data (single source of truth)
   Update events here; every page reads from CODEMEET.
   These are DEMONSTRATION values, not confirmed commercial data.
   ============================================================ */

const CODEMEET = {
  brand: {
    name: 'CodeMeet',
    tagline: 'Where Tech Meets Life.',
    taglineFr: 'Connecte-toi. Collabore. Fête avec la communauté tech.',
    email: 'contact@codemeet.bj',
    phone: '+229 01 23 45 67 89',
    location: 'Parakou, Bénin',
  },

  // Standard demo prices (FCFA). Per-event overrides allowed below.
  prices: { standard: 5000, vip: 10000 },

  // City accent colors for placeholder visuals
  cityColors: {
    Parakou:      ['#06452E', '#0C6B45'],
    Cotonou:      ['#003D29', '#0A5A3C'],
    'Porto-Novo': ['#0C6B45', '#06452E'],
    Bohicon:      ['#063B28', '#0E7A4F'],
    'Kétou':      ['#05432D', '#118A58'],
  },

  events: [
    {
      id: 'parakou-2027-01-15',
      city: 'Parakou',
      name: 'CodeMeet — Édition Parakou',
      date: '2027-01-15',
      dayNum: '15', monthShort: 'JAN', year: '2027',
      weekday: 'Vendredi',
      dateLabel: 'Vendredi 15 janvier 2027',
      shortDate: 'Ven. 15 jan. 2027',
      time: '23 h – 4 h',
      capacity: 300,
      sold: 142,
      standard: 5000,
      vip: 10000,
      venue: 'Parakou',
      featured: true,
    },
    {
      id: 'cotonou-2027-01-30',
      city: 'Cotonou',
      name: 'CodeMeet — Édition Cotonou',
      date: '2027-01-30',
      dayNum: '30', monthShort: 'JAN', year: '2027',
      weekday: 'Samedi',
      dateLabel: 'Samedi 30 janvier 2027',
      shortDate: 'Sam. 30 jan. 2027',
      time: '22 h – 4 h',
      capacity: 450,
      sold: 268,
      standard: 5000,
      vip: 10000,
      venue: 'Cotonou',
    },
    {
      id: 'porto-novo-2027-02-13',
      city: 'Porto-Novo',
      name: 'CodeMeet — Édition Porto-Novo',
      date: '2027-02-13',
      dayNum: '13', monthShort: 'FÉV', year: '2027',
      weekday: 'Samedi',
      dateLabel: 'Samedi 13 février 2027',
      shortDate: 'Sam. 13 fév. 2027',
      time: '22 h – 3 h',
      capacity: 350,
      sold: 97,
      standard: 5000,
      vip: 10000,
      venue: 'Porto-Novo',
    },
    {
      id: 'bohicon-2027-02-27',
      city: 'Bohicon',
      name: 'CodeMeet — Édition Bohicon',
      date: '2027-02-27',
      dayNum: '27', monthShort: 'FÉV', year: '2027',
      weekday: 'Vendredi',
      dateLabel: 'Vendredi 27 février 2027',
      shortDate: 'Ven. 27 fév. 2027',
      time: '23 h – 4 h',
      capacity: 300,
      sold: 54,
      standard: 5000,
      vip: 10000,
      venue: 'Bohicon',
    },
    {
      id: 'ketou-2027-03-06',
      city: 'Kétou',
      name: 'CodeMeet — Édition Kétou',
      date: '2027-03-06',
      dayNum: '06', monthShort: 'MAR', year: '2027',
      weekday: 'Samedi',
      dateLabel: 'Samedi 6 mars 2027',
      shortDate: 'Sam. 6 mars 2027',
      time: '22 h – 3 h',
      capacity: 250,
      sold: 31,
      standard: 5000,
      vip: 10000,
      venue: 'Kétou',
    },
  ],

  testimonials: [
    { name: 'Arnaud S.', role: 'Développeur Full-Stack', stars: 5,
      text: "Une super ambiance, des rencontres inspirantes et des opportunités concrètes. J'y serai encore !" },
    { name: 'Grâce D.', role: 'UI/UX Designer', stars: 5,
      text: "J'ai rencontré des gens incroyables et rejoint un projet collaboratif juste après la soirée. Merci CodeMeet !" },
    { name: 'Romaric T.', role: 'Étudiant en informatique', stars: 5,
      text: "Un mix parfait entre networking, détente et passion tech. La meilleure soirée tech du Bénin !" },
  ],

  faq: [
    {
      category: 'À propos de CodeMeet',
      items: [
        { q: "Qu'est-ce que CodeMeet ?", a: "CodeMeet est une soirée récurrente de networking et de détente dédiée à la communauté tech du Bénin : développeurs, designers, fondateurs de startups, étudiants et passionnés de technologie s'y rencontrent pour échanger, collaborer et faire la fête." },
        { q: "Où se déroulent les éditions ?", a: "Les éditions tournent dans cinq villes : Parakou, Cotonou, Porto-Novo, Bohicon et Kétou. Chaque édition a sa propre date et son propre lieu, annoncés sur la page Événements." },
        { q: "À quelle fréquence ont lieu les soirées ?", a: "Une nouvelle édition est organisée environ toutes les deux semaines, en rotation entre les villes. Abonne-toi à la newsletter pour ne manquer aucune date." },
      ],
    },
    {
      category: 'Billets & paiements',
      items: [
        { q: "Comment acheter un billet ?", a: "Choisis une édition sur la page d'accueil ou la page Événements, sélectionne la catégorie (Standard ou VIP) et la quantité, renseigne tes informations puis règle via Mobile Money ou carte. Un billet avec QR code t'est généré immédiatement (démonstration)." },
        { q: "Quels sont les moyens de paiement ?", a: "Nous préparons le paiement via MTN Mobile Money, Moov Money et carte bancaire. Il s'agit pour l'instant d'une interface de démonstration : aucun paiement réel n'est traité tant qu'une passerelle n'est pas connectée." },
        { q: "Quelle est la différence entre Standard et VIP ?", a: "Le billet Standard (5 000 FCFA) donne accès à la soirée. Le billet VIP (10 000 FCFA) ajoute un accès prioritaire, un espace dédié et des avantages networking supplémentaires." },
      ],
    },
    {
      category: 'Événements & lieux',
      items: [
        { q: "À quelle heure commencent les soirées ?", a: "La plupart des éditions se déroulent de 22 h / 23 h jusqu'à 3 h / 4 h du matin. L'horaire exact est indiqué sur chaque carte d'événement." },
        { q: "Y a-t-il un âge minimum ?", a: "Oui. Les soirées CodeMeet sont réservées aux personnes de 18 ans et plus. Une pièce d'identité peut être demandée à l'entrée." },
        { q: "Puis-je proposer ma ville ou mon lieu ?", a: "Bien sûr. Utilise le bouton « Proposer un événement » sur la page Événements pour collaborer avec CodeMeet et faire rayonner ta communauté tech locale." },
      ],
    },
    {
      category: 'Remboursements & annulations',
      items: [
        { q: "Puis-je me faire rembourser ?", a: "Les demandes de remboursement sont étudiées selon notre politique de remboursement. Consulte la page dédiée accessible depuis le pied de page pour les conditions et les délais." },
        { q: "Que se passe-t-il si une édition est annulée ?", a: "En cas d'annulation par CodeMeet, les billets sont intégralement remboursés ou reportés sur une édition suivante, au choix du participant." },
      ],
    },
    {
      category: 'Communauté & adhésion',
      items: [
        { q: "Comment rejoindre la communauté ?", a: "Crée un compte sur la page Mon compte, assiste aux soirées et rejoins nos canaux communautaires. L'adhésion de base est gratuite." },
        { q: "Quels avantages pour les membres ?", a: "Accès anticipé aux billets, tarifs préférentiels, mise en relation avec des projets et des recruteurs, et invitations à des rencontres exclusives." },
      ],
    },
    {
      category: 'Sécurité & admission',
      items: [
        { q: "Quelles sont les règles d'admission ?", a: "L'accès est réservé aux 18 ans et plus, muni d'un billet valide (QR code). Nous appliquons une politique de tolérance zéro envers tout comportement irrespectueux. Voir la politique d'admission et de sécurité en pied de page." },
        { q: "Mes données personnelles sont-elles protégées ?", a: "Le QR code de ton billet contient uniquement un identifiant unique, jamais tes données personnelles. Consulte notre politique de confidentialité pour en savoir plus." },
      ],
    },
  ],
};

/* ---- Derived helpers ---- */
CODEMEET.getEvent = function (id) {
  return CODEMEET.events.find(function (e) { return e.id === id; });
};
CODEMEET.fmtFCFA = function (n) {
  return new Intl.NumberFormat('fr-FR').format(n) + ' FCFA';
};

// Make available to modules / inline scripts
window.CODEMEET = CODEMEET;
