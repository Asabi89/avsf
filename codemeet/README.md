# CodeMeet Bénin — Site vitrine & billetterie (démo)

Site web premium de découverte d'événements et de réservation de billets pour la
communauté tech du Bénin. **Where Tech Meets Life.**

Reproduction fidèle des maquettes fournies, en HTML / CSS / Tailwind (CDN) /
JavaScript vanilla — **aucun build, aucun framework**.

---

## 🚀 Lancer le projet

Aucune installation n'est nécessaire.

**Option 1 — ouvrir directement**
Ouvre `index.html` dans un navigateur moderne.

**Option 2 — serveur local (recommandé)**
Certaines fonctions (impression du billet, chargement cohérent des modules) sont
plus fiables derrière un petit serveur :

```bash
cd codemeet
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

> Une connexion internet est requise au premier chargement pour les ressources
> CDN (Tailwind, polices Satoshi & Baloo 2, librairie QR code).

---

## 📁 Structure

```
codemeet/
├── index.html            # Accueil + achat de billet
├── evenements.html       # Liste des éditions (filtres + tri fonctionnels)
├── communaute.html       # La communauté
├── faq.html              # FAQ (accordéons)
├── compte.html           # Compte + billets (localStorage, démo)
├── legal/                # Pages légales (hors navigation principale)
│   ├── mentions-legales.html
│   ├── conditions-generales.html
│   ├── confidentialite.html
│   ├── remboursements.html
│   ├── cookies.html
│   └── admission-securite.html
├── assets/
│   ├── logo.svg
│   ├── illustrations/    # hero-couple.png (fournie), ticket-banner.png
│   └── events/           # (placeholders générés en SVG — voir plus bas)
├── css/
│   └── styles.css        # Design system + composants + animations
└── js/
    ├── data.js           # 🔑 SOURCE UNIQUE des données (événements, FAQ…)
    ├── main.js           # Header/footer, menu mobile, reveal, toasts
    ├── events.js         # Cartes événements, filtres, tri, favoris
    ├── cart.js           # Panier (localStorage) + tiroir
    ├── checkout.js       # Tunnel d'achat 6 étapes + billet QR
    └── account.js        # Connexion/inscription + billets (localStorage)
```

---

## ✏️ Où remplacer le contenu de démonstration

| À modifier | Fichier |
|---|---|
| Événements (villes, dates, prix, places, ventes) | `js/data.js` → `CODEMEET.events` |
| Prix par défaut | `js/data.js` → `CODEMEET.prices` |
| Témoignages | `js/data.js` → `CODEMEET.testimonials` |
| Questions FAQ | `js/data.js` → `CODEMEET.faq` |
| Coordonnées (email, tél, adresse) | `js/data.js` → `CODEMEET.brand` |
| Identité légale (RCCM/IFU, adresse, hébergeur) | `legal/*.html` — marqués ⚠️ *placeholder* |

**Un seul endroit pour les données** : toutes les pages lisent `CODEMEET`.
Ne duplique pas les détails d'un événement ailleurs.

---

## 🎨 Design system

- **Couleurs** : Forest `#06452E`, Deep `#003D29`, Lime `#C4FF00`, Light lime `#E8FFB8`.
- **Typographies** : *Satoshi* (texte/UI) + *Baloo 2* (titres arrondis « bubble »).
- Cartes et boutons arrondis, ombres douces, bordures fines neutres.

---

## 🧩 Fonctionnalités

- **Achat de billet** : sélection édition → catégorie (Standard/VIP) → quantité →
  infos participant → récapitulatif → paiement (démo) → **billet + QR code**.
- **Panier** persistant (localStorage), ouvert depuis l'icône du header.
- **Filtres & tri** réels sur la page Événements (ville, date, prix).
- **FAQ** avec accordéons.
- **Compte** : connexion / inscription, infos, mes billets, historique, QR,
  impression — le tout en localStorage (démo).
- **Animations** : reveal au scroll (IntersectionObserver), barres de progression,
  hover, transitions — respecte `prefers-reduced-motion`.
- **Responsive** desktop / tablette / mobile avec menu repliable.

---

## 🖼️ Assets à remplacer

- `assets/illustrations/hero-couple.png` — illustration fournie (réutilisée sur
  plusieurs pages).
- `assets/events/` — **les visuels des cartes d'événements sont des placeholders
  SVG générés** (dégradé + nom de ville) via `CM.eventVisual()` dans `js/main.js`.
  Remplace-les par de vraies photos/illustrations par ville si besoin.
- Les vignettes de galerie (accueil/communauté) sont également des placeholders.

---

## ⚠️ Avertissements importants (démonstration)

- **Paiement** : l'interface de paiement est une **démonstration**. Aucun paiement
  réel n'est traité tant qu'une passerelle (MTN MoMo, Moov Money, carte) n'est pas
  connectée côté serveur. Ne jamais présenter cette démo comme un système de
  paiement en production.
- **Billetterie** : un système réel exige un **backend sécurisé** et une
  **vérification serveur** des paiements et des billets.
- **Compte & billets** : stockés en `localStorage`. Ce n'est **pas** une
  authentification sécurisée et cela ne prouve **pas** la possession d'un billet.
- **QR code** : contient uniquement un **identifiant unique**, jamais de données
  personnelles. Si la librairie CDN n'est pas disponible, un visuel de
  remplacement (non scannable) est affiché.
- **Mentions légales** : toutes les identités, numéros et adresses sont des
  **placeholders** à remplacer avant mise en ligne.

---

© 2027 CodeMeet — Démonstration. 18+. L'abus d'alcool est dangereux pour la santé.
