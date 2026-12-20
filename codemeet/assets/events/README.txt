Visuels des cartes d'événements
================================

Les visuels affichés sur les cartes d'événements (page Événements et accueil)
sont des PLACEHOLDERS générés dynamiquement en SVG par la fonction
`CM.eventVisual(event)` dans `js/main.js` (dégradé vert par ville + nom de ville
+ motif </>).

Pour utiliser de vraies images, ajoute ici un fichier par ville, par exemple :
  parakou.jpg, cotonou.jpg, porto-novo.jpg, bohicon.jpg, ketou.jpg

puis remplace le rendu `.evt-visual` dans `js/events.js` (fonction `fullCard`)
par une balise <img> pointant vers `assets/events/<ville>.jpg`.
