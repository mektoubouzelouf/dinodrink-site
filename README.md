# DinoDrink — la boisson sans (énergie) fossile

Site vitrine de DinoDrink, marque fictive de soda éco-responsable aux six humeurs.
Projet de groupe EFET Reims, Mastère Direction Artistique (module DA et management de projet) :
Alyssia, Emma, Guillaume et Clément.

## Pages
- `index.html` : accueil (hero 3D, humeurs, concept, boutique, avis, la bande, FAQ, newsletter)
- `produit.html#<humeur>-<format>` : fiche produit, ex. `produit.html#peur-pack`, `produit.html#joie-unite`, `produit.html#colere-mix`

## Modifier le contenu
Tous les textes par humeur, les ingrédients, les avis et **tous les prix** sont dans `js/data.js`.
Changer un chiffre là le change partout sur le site (accueil, boutique, fiche produit, panier, seuil de livraison).

## Technique
- HTML, CSS et JavaScript sans framework ni étape de build.
- Canettes en 3D avec Three.js r170 (fourni dans `js/vendor/three`), modèle Blender exporté en GLB compressé (`assets/3d/canette.glb.js`) et une texture d'étiquette par humeur.
- Polices auto-hébergées : Mochiy Pop One (titres), Schoolbell (textes manuscrits), Bricolage Grotesque (texte courant).
- Animations coupées si l'utilisateur demande moins d'animations (`prefers-reduced-motion`).

## Tester en local
Le site doit être servi par un serveur (les modules JS ne marchent pas en `file://`) :

```
python3 -m http.server 8000
```
puis ouvrir http://localhost:8000

## Mise en ligne
Netlify, branché sur ce dépôt : chaque push sur `main` redéploie le site. Aucun réglage de build à renseigner, `netlify.toml` s'en charge.
