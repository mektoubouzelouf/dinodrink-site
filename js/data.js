/* DinoDrink : toutes les données du site au même endroit.
   Prix, textes par humeur, ingrédients, avis. Modifier ici = modifié partout. */
window.DD = {
  prix: { unite: 2.5, pack: 13.9, mix: 14.9, franco: 35 },
  ordre: ['colere', 'amour', 'peur', 'joie', 'surprise', 'fatigue'],
  humeurs: {
    colere: {
      nom: 'Colère', une: 'une Colère', dot: '#F0283A', a: '#B52135', b: '#7C1A12', c1: '#6E0F16', c2: '#D0283A',
      forme: 'flamme', question: 'Envie de tout casser ?', cri: 'RAAAWR !',
      gouts: 'Fraise, grenadine, citron et une pointe de piment.',
      accroche: 'Envie de tout casser ?<br>Rugis un coup.',
      desc: 'Fraise, grenadine, citron et une pointe de piment, sur une eau minérale naturellement gazeuse d’origine volcanique.',
      note: 'Quatre fruits et épices, la base DinoDrink, et rien d’autre. Ça pique un peu à la fin : c’est voulu, t’inquiète.',
      ingr: [
        ['fraise', 'Fraise', 'Le fruit en premier, rond et sucré.'],
        ['grenadine', 'Grenadine', 'La couleur rouge, sans colorant.'],
        ['citron', 'Citron bio', 'Ce qui réveille, sans acide citrique.'],
        ['piment', 'Piment', 'Une pointe en fin de gorgée.']],
      profil: { 'Pétillant': 80, 'Fruité': 80, 'Sucré': 35, 'Piquant': 55 },
      liste: 'Eau minérale naturelle gazeuse d’origine volcanique, jus de fraise, sirop de grenadine, sucre de canne*, jus de citron*, piment. *Issus de l’agriculture biologique.',
      note_avis: '4,8', nb_avis: 212,
      avis: [
        ['J’ai bu une Colère avant mon partiel. J’ai rugi sur le prof, il m’a mis 18.', 'Rex T.', 'Il y a 66 millions d’années', 5],
        ['Le piment arrive en dernier. Un peu comme moi en soirée.', 'Ankylo B.', 'Crétacé', 5],
        ['Je l’ai ouverte pour me calmer. Ça n’a pas marché, mais c’était bon.', 'Stégo S.', 'Jurassique', 4]]
    },
    amour: {
      nom: 'Amour', une: 'un Amour', dot: '#E6007E', a: '#C0006A', b: '#6A0040', c1: '#5E0030', c2: '#C4006E',
      forme: 'amour', question: 'Ton crush t’a répondu ?', cri: 'Le cœur fait boum.',
      gouts: 'Framboise, cerise et sirop de rose.',
      accroche: 'Ton crush t’a répondu ?<br>Trinque à deux.',
      desc: 'Framboise, cerise et un sirop de rose léger, sur une eau minérale naturellement gazeuse d’origine volcanique.',
      note: 'Trois fruits rouges et une fleur. Doux sans être collant, comme un premier rencard qui se passe bien.',
      ingr: [
        ['framboise', 'Framboise', 'Acidulée, pour le premier frisson.'],
        ['cerise', 'Cerise', 'Ronde et gourmande, sans arôme ajouté.'],
        ['rose', 'Sirop de rose', 'Juste ce qu’il faut de fleur.'],
        ['citron', 'Citron bio', 'Pour garder la tête froide.']],
      profil: { 'Pétillant': 70, 'Fruité': 85, 'Sucré': 45, 'Floral': 60 },
      liste: 'Eau minérale naturelle gazeuse d’origine volcanique, jus de framboise, jus de cerise, sirop de rose, sucre de canne*, jus de citron*. *Issus de l’agriculture biologique.',
      note_avis: '4,9', nb_avis: 187,
      avis: [
        ['J’en ai offert une à mon crush. Elle a dit oui. À la canette, pas à moi.', 'Tricé R.', 'Fin du Crétacé', 5],
        ['Rose et framboise, j’avais peur du parfum de mamie. Pas du tout.', 'Para S.', 'Bord du lac', 5],
        ['Parfaite pour un pique-nique à deux. Ou tout seul, je juge pas.', 'Igua N.', 'Sous un ginkgo', 4]]
    },
    peur: {
      nom: 'Peur', une: 'une Peur', dot: '#6A2BE8', a: '#4A22B8', b: '#1F0C5C', c1: '#24106A', c2: '#5634C4',
      forme: 'peur', question: 'T’as peur du noir ?', cri: 'Même pas peur.',
      gouts: 'Myrtille, raisin et violette.',
      accroche: 'T’as peur du noir ?<br>Allume la canette.',
      desc: 'Myrtille, raisin et une note de violette, sur une eau minérale naturellement gazeuse d’origine volcanique.',
      note: 'Des fruits sombres et une fleur discrète. La plus mystérieuse de la bande, mais elle ne mord pas.',
      ingr: [
        ['myrtille', 'Myrtille', 'Profonde, presque mystérieuse.'],
        ['raisin', 'Raisin', 'Le sucre naturel, sans sucre ajouté en trop.'],
        ['violette', 'Violette', 'Une fleur qu’on devine à la fin.'],
        ['citron', 'Citron bio', 'Un éclair d’acidité.']],
      profil: { 'Pétillant': 75, 'Fruité': 70, 'Sucré': 40, 'Mystère': 90 },
      liste: 'Eau minérale naturelle gazeuse d’origine volcanique, jus de myrtille, jus de raisin, extrait de violette, sucre de canne*, jus de citron*. *Issus de l’agriculture biologique.',
      note_avis: '4,7', nb_avis: 164,
      avis: [
        ['Bue pendant un film d’horreur. J’ai crié, mais de plaisir.', 'Vélo C.', 'Nuit d’orage', 5],
        ['La violette, j’étais sceptique. Maintenant j’en veux dans tout.', 'Dimé T.', 'Permien', 5],
        ['Même mon petit frère n’a plus peur du noir. Il a peur qu’on lui prenne sa canette.', 'Ptéra N.', 'Falaise', 4]]
    },
    joie: {
      nom: 'Joie', une: 'une Joie', dot: '#FFB000', a: '#946000', b: '#4E2F00', c1: '#6A4300', c2: '#D9A000',
      forme: 'joie', question: 'T’as la banane ?', cri: 'Grand soleil.',
      gouts: 'Ananas, banane et orange.',
      accroche: 'T’as la banane ?<br>Garde-la.',
      desc: 'Ananas, banane et orange pressée, sur une eau minérale naturellement gazeuse d’origine volcanique.',
      note: 'Trois fruits jaunes et rien d’autre. Une canette qui sent les vacances, même un lundi.',
      ingr: [
        ['ananas', 'Ananas', 'Le soleil en bouche.'],
        ['banane', 'Banane', 'Ronde et douce, forcément.'],
        ['orange', 'Orange', 'Pressée, pas reconstituée.'],
        ['citron', 'Citron bio', 'Pour le petit coup de peps.']],
      profil: { 'Pétillant': 75, 'Fruité': 95, 'Sucré': 50, 'Soleil': 100 },
      liste: 'Eau minérale naturelle gazeuse d’origine volcanique, jus d’ananas, purée de banane, jus d’orange, sucre de canne*, jus de citron*. *Issus de l’agriculture biologique.',
      note_avis: '4,9', nb_avis: 241,
      avis: [
        ['T’as la banane ? Oui. Et maintenant j’ai aussi le pack.', 'Ptéro D.', 'En plein vol', 5],
        ['Le goût d’un été entier dans 33 cl.', 'Brachio L.', 'Tête dans les nuages', 5],
        ['J’en bois une le lundi matin. Mes collègues se posent des questions.', 'Compso G.', 'Open space', 5]]
    },
    surprise: {
      nom: 'Surprise', une: 'une Surprise', dot: '#2BE01A', a: '#167A18', b: '#073A0B', c1: '#0D4A0D', c2: '#24A01F',
      forme: 'surprise', question: 'Wow, t’as vu le ciel ?', cri: 'Météorite en vue.',
      gouts: 'Kiwi, pomme, menthe et concombre.',
      accroche: 'Wow, t’as vu le ciel ?<br>Lève la tête.',
      desc: 'Kiwi, pomme, menthe fraîche et concombre, sur une eau minérale naturellement gazeuse d’origine volcanique.',
      note: 'Quatre ingrédients verts, et pas un de trop. La plus fraîche de la bande, celle qu’on n’attendait pas.',
      ingr: [
        ['kiwi', 'Kiwi', 'Acidulé, plein de petites graines.'],
        ['pomme', 'Pomme verte', 'Croquante, même en liquide.'],
        ['menthe', 'Menthe', 'Le frisson de fraîcheur.'],
        ['concombre', 'Concombre', 'L’effet waouh qu’on n’attendait pas.']],
      profil: { 'Pétillant': 85, 'Fruité': 70, 'Sucré': 30, 'Fraîcheur': 95 },
      liste: 'Eau minérale naturelle gazeuse d’origine volcanique, jus de kiwi, jus de pomme, infusion de menthe, jus de concombre, sucre de canne*. *Issu de l’agriculture biologique.',
      note_avis: '4,8', nb_avis: 198,
      avis: [
        ['Du concombre dans un soda ? Je suis venu me moquer, je suis resté.', 'Allo S.', 'Plaine verte', 5],
        ['Une météorite m’est tombée dessus. C’était une canette. Meilleure journée.', 'Trodon M.', 'Fin du monde', 5],
        ['Hyper frais, parfait après le sport.', 'Galli M.', 'Au sprint', 4]]
    },
    fatigue: {
      nom: 'Fatigue', une: 'une Fatigue', dot: '#16E0B0', a: '#0B7A6A', b: '#04352E', c1: '#0B4A42', c2: '#1BB19D',
      forme: 'fatigue', question: 'T’es en mode fossile ?', cri: 'La nuit tombe.',
      gouts: 'Gingembre, yuzu et miel.',
      accroche: 'T’es en mode fossile ?<br>Réveille le dino.',
      desc: 'Gingembre, yuzu et un filet de miel, sur une eau minérale naturellement gazeuse d’origine volcanique.',
      note: 'Du piquant, de l’acidité et un peu de douceur. Sans caféine : c’est le gingembre qui fait le travail.',
      ingr: [
        ['gingembre', 'Gingembre', 'Le coup de fouet, sans caféine.'],
        ['yuzu', 'Yuzu', 'L’agrume qui réveille.'],
        ['miel', 'Miel', 'Un filet, pour arrondir.'],
        ['citron', 'Citron bio', 'Pour finir net.']],
      profil: { 'Pétillant': 80, 'Fruité': 55, 'Sucré': 40, 'Réveil': 85 },
      liste: 'Eau minérale naturelle gazeuse d’origine volcanique, jus de gingembre, jus de yuzu, miel, sucre de canne*, jus de citron*. *Issus de l’agriculture biologique.',
      note_avis: '4,8', nb_avis: 176,
      avis: [
        ['Le gingembre m’a réveillé plus vite que mon réveil. Et il est plus gentil.', 'Diplo D.', 'Sieste interrompue', 5],
        ['Sans caféine et pourtant je tiens jusqu’au bout du cours.', 'Oviro P.', 'Amphi B', 5],
        ['Le miel arrondit tout. Je suis devenu un fossile heureux.', 'Ammo N.', 'Couche sédimentaire', 4]]
    }
  },
  nutrition: [['Énergie', '145 kJ / 34 kcal'], ['Matières grasses', '0 g'], ['Glucides', '8,5 g'], ['dont sucres', '8,1 g'], ['Protéines', '0,1 g'], ['Sel', '0,01 g']],
  avisAccueil: [
    ['J’ai bu une Colère avant mon partiel. J’ai rugi sur le prof, il m’a mis 18.', 'Rex T.', 'Il y a 68 millions d’années'],
    ['Enfin un soda qui ne finira pas en baril. Toute la famille vous remercie.', 'Trice R.', 'Depuis le Crétacé'],
    ['T’as la banane ? Oui. Et maintenant j’ai aussi le pack.', 'Ptéro D.', 'En plein vol'],
    ['On m’a proposé un arbre à chat pour 2 canettes. Ils sont fous, eux.', 'Hyper N.', 'Sur le marché'],
    ['Meilleur que la boisson de l’autre diplodocus. Au revoir Energy, c’est ça ?', 'Enky L.', 'Il y a 53 millions d’années'],
    ['Complètement dans le bon, cette petite boisson. Merci la team.', 'Mamat.', 'Sur son vélo']]
};
