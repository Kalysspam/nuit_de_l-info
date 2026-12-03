// TOUT le contenu du musée. Ajouter une expo = ajouter un objet ici.
// Repère local d'une salle : x ∈ [-w/2, w/2], z ∈ [-d/2, d/2], entrée côté +z, sortie côté -z.

export const CORRIDOR = { length: 6, width: 4, doorHeight: 3.2 };
export const WALL_HEIGHT = 6;

export const ROOMS = [
  {
    id: 'hall',
    name: 'Hall d’accueil',
    years: '2046',
    size: [22, 16],
    palette: { floor: '#cfc7b8', wall: '#efe9dd', accent: '#c0392b', light: '#fff1d6' },
    music: 'hall',
    banner: 'MÉMOIRE VIVE · Nuit de l’Info · 20e édition',
    objective: 'Suivre PIXEL vers la première salle',
    intro: 'Bienvenue, Nuitudiant. Vos souvenirs s’effacent. Suivez-moi.',
    exhibits: [],
    eggs: [
      { type: 'sign', pos: [-8, -3], text: 'Vestiaire\nfermé depuis 2031\n(optimisé)' },
      { type: 'sign', pos: [8, -3], text: 'Musée ouvert à tous\nGratuit · Accessible\n♿ menu : Échap' },
    ],
  },

  {
    id: 'r1',
    name: 'L’Ère du Wizz',
    years: '2006 – 2015',
    size: [24, 28],
    palette: { floor: '#1b2a4a', wall: '#3b6fd8', accent: '#7ec8ff', light: '#a9d6ff' },
    music: 'frenchtouch',
    ceilingTrain: true,
    objective: 'Explorer l’Ère du Wizz et trouver le Fragment de mémoire',
    intro: 'L’Ère du Wizz ! Les messageries instantanées, les Skyblogs, la French Touch. Et quelques exploits bien réels.',
    fragment: { pos: [9.5, -11], hint: 'Un Fragment de mémoire ! Approchez-vous et appuyez sur E.' },
    exhibits: [
      {
        id: 'tgv', year: '2007', title: 'Le TGV à 574,8 km/h', model: 'tgv', pos: [-8, 7],
        text: 'Le 3 avril 2007, la rame d’essai V150 (TGV) atteint 574,8 km/h sur la LGV Est européenne. C’est toujours le record du monde de vitesse sur rail classique.',
        fun: 'Levez les yeux : il refait le tour du plafond depuis 2007. Le contrôleur n’a toujours pas réussi à composter.',
        pixel: '574,8 kilomètres heure. Même mon processeur n’est pas aussi rapide.',
        source: { label: 'Wikipédia — TGV', url: 'https://fr.wikipedia.org/wiki/TGV' },
      },
      {
        id: 'higgs', year: '2012', title: 'Le boson de Higgs', model: 'higgs', pos: [-8, 0],
        text: 'Le 4 juillet 2012, les expériences ATLAS et CMS du LHC, au CERN (à la frontière franco-suisse), annoncent la découverte du boson de Higgs, prédit en 1964. François Englert et Peter Higgs reçoivent le Nobel de physique 2013.',
        fun: 'La particule qui donne leur masse aux autres. Merci pour les kilos des fêtes.',
        pixel: 'Quarante-huit ans entre la prédiction et la preuve. La patience, c’est très humain.',
        source: { label: 'Wikipédia — Boson de Higgs', url: 'https://fr.wikipedia.org/wiki/Boson_de_Higgs' },
      },
      {
        id: 'crispr', year: '2012', title: 'CRISPR-Cas9, les ciseaux génétiques', model: 'crispr', pos: [-8, -7],
        text: 'En 2012, Emmanuelle Charpentier et Jennifer Doudna décrivent CRISPR-Cas9, un outil capable de couper l’ADN à un endroit précis. Elles reçoivent le prix Nobel de chimie 2020.',
        fun: 'Le copier-coller le plus puissant depuis Ctrl+C, Ctrl+V.',
        source: { label: 'Wikipédia — CRISPR', url: 'https://fr.wikipedia.org/wiki/CRISPR' },
      },
      {
        id: 'philae', year: '2014', title: 'Philae se pose sur une comète', model: 'philae', pos: [8, 7],
        text: 'Le 12 novembre 2014, l’atterrisseur Philae de la mission Rosetta (ESA, avec le CNES) se pose sur la comète 67P/Tchourioumov-Guérassimenko, une première. Ses harpons ne se déclenchent pas : il rebondit deux fois avant de s’immobiliser.',
        fun: 'Il rebondit toujours sur son socle. Personne n’ose lui dire.',
        pixel: 'Atterrir en rebondissant. J’aime cette façon de faire les choses.',
        source: { label: 'Wikipédia — Philae', url: 'https://fr.wikipedia.org/wiki/Philae_(atterrisseur)' },
      },
      {
        id: 'cop21', year: '2015', title: 'L’Accord de Paris (COP21)', model: 'globe', pos: [8, 0],
        text: 'Le 12 décembre 2015, la COP21 adopte à Paris le premier accord universel sur le climat : contenir le réchauffement nettement en dessous de 2 °C et poursuivre les efforts pour le limiter à 1,5 °C.',
        fun: 'Le marteau vert de la COP21 a fait le tour du monde. Le nôtre est en plastique recyclé, merci de ne pas taper.',
        source: { label: 'Wikipédia — Accord de Paris', url: 'https://fr.wikipedia.org/wiki/Accord_de_Paris_sur_le_climat' },
      },
    ],
    jukebox: {
      pos: [-9.5, -11.5],
      title: 'Juke-box 2006-2015',
      lines: ['Daft Punk', 'Justice', 'Stromae — « Alors on danse »', 'Zaz', 'Indila', 'La Tecktonik (danse)'],
    },
    eggs: [
      { type: 'wizz', pos: [3, 4], text: 'Bouton WIZZ\n(ne pas abuser)' },
      { type: 'sign', pos: [-3, -10], text: '✨ Lâchez vos com’s ✨\nxXx_MuSeE_xXx' },
      { type: 'sign', pos: [4, -9], text: '« C’est pas faux. »' },
      { type: 'dance', pos: [0, -4], text: 'Piste Tecktonik' },
    ],
  },

  {
    id: 'r2',
    name: 'L’Ère du Scroll',
    years: '2016 – 2025',
    size: [24, 28],
    palette: { floor: '#16121f', wall: '#5b2a86', accent: '#ff4fd8', light: '#ffb3f0' },
    music: 'scroll',
    objective: 'Explorer l’Ère du Scroll et trouver le Fragment de mémoire',
    intro: 'L’Ère du Scroll. Tout le monde regardait vers le bas, et pourtant la science regardait très loin.',
    fragment: { pos: [0, -11], hint: 'Le Fragment est derrière le juke-box… enfin, presque. Appuyez sur E.' },
    exhibits: [
      {
        id: 'eht', year: '2019', title: 'La première image d’un trou noir', model: 'blackhole', pos: [-8, 8],
        text: 'Le 10 avril 2019, la collaboration Event Horizon Telescope publie la première image d’un trou noir, au cœur de la galaxie M87. Le réseau inclut les radiotélescopes de l’IRAM, institut franco-germano-espagnol.',
        fun: 'Le flou le plus net de l’histoire de la photo.',
        source: { label: 'Wikipédia — Event Horizon Telescope', url: 'https://fr.wikipedia.org/wiki/Event_Horizon_Telescope' },
      },
      {
        id: 'arnm', year: '2020', title: 'Les vaccins à ARN messager', model: 'syringe', pos: [-8, 2.5],
        text: 'Fin 2020, les premiers vaccins à ARN messager sont autorisés contre le Covid-19, moins d’un an après l’identification du virus. Ils reposent sur les travaux de Katalin Karikó et Drew Weissman, prix Nobel de médecine 2023.',
        fun: 'Des décennies de recherche, et tout le monde a retenu le prénom du variant.',
        pixel: 'Katalin Karikó a travaillé des années sans financement. Ça, c’est de l’obstination humaine.',
        source: { label: 'Wikipédia — Vaccin à ARN', url: 'https://fr.wikipedia.org/wiki/Vaccin_%C3%A0_ARN' },
      },
      {
        id: 'jwst', year: '2021', title: 'Le télescope James Webb', model: 'jwst', pos: [-8, -3],
        text: 'Le 25 décembre 2021, une fusée Ariane 5 lance le télescope spatial James-Webb depuis Kourou, en Guyane. Le lancement est si précis qu’il économise du carburant et prolonge la mission.',
        fun: 'Le seul cadeau de Noël livré à 1,5 million de kilomètres sans retard.',
        source: { label: 'Wikipédia — Télescope James-Webb', url: 'https://fr.wikipedia.org/wiki/T%C3%A9lescope_spatial_James-Webb' },
      },
      {
        id: 'nobels', year: '2022 – 2023', title: 'Deux Nobels de physique français', model: 'medals', pos: [8, 8],
        text: 'Alain Aspect reçoit le Nobel de physique 2022 pour ses expériences sur l’intrication quantique. En 2023, Pierre Agostini et Anne L’Huillier (avec Ferenc Krausz) sont récompensés pour les impulsions lumineuses attosecondes.',
        fun: 'Une attoseconde, c’est le temps qu’il faut à un Parisien pour klaxonner au feu vert.',
        source: { label: 'Wikipédia — Alain Aspect', url: 'https://fr.wikipedia.org/wiki/Alain_Aspect' },
      },
      {
        id: 'notredame', year: '2024', title: 'Notre-Dame rouvre · Paris 2024', model: 'cathedral', pos: [8, 2.5],
        text: 'Le 7 décembre 2024, Notre-Dame de Paris rouvre, cinq ans après l’incendie du 15 avril 2019, grâce au travail des artisans et compagnons. La même année, Paris accueille les Jeux olympiques et paralympiques.',
        fun: 'Charpentiers, tailleurs de pierre, couvreurs : aucune IA n’a su porter une poutre de chêne.',
        pixel: 'Des mains humaines ont rebâti en cinq ans ce que le feu a pris en une nuit.',
        source: { label: 'Wikipédia — Notre-Dame de Paris', url: 'https://fr.wikipedia.org/wiki/Cath%C3%A9drale_Notre-Dame_de_Paris' },
      },
      {
        id: 'west', year: '2025', title: 'WEST : 1337 secondes de plasma', model: 'tokamak', pos: [8, -3],
        text: 'En février 2025, le tokamak WEST du CEA, à Cadarache, maintient un plasma pendant 1337 secondes, plus de 22 minutes : record du monde de durée pour un tokamak.',
        fun: '1337 secondes. Les physiciens jurent que « leet » n’est pas fait exprès.',
        source: { label: 'Wikipédia — Tokamak', url: 'https://fr.wikipedia.org/wiki/Tokamak' },
      },
    ],
    jukebox: {
      pos: [-9.5, -11.5],
      title: 'Juke-box 2016-2025',
      lines: ['PNL', 'Aya Nakamura', 'Angèle', 'Jul', 'Orelsan', 'Gojira (cérémonie JO 2024)'],
    },
    eggs: [
      { type: 'pq', pos: [9, -10], text: 'Réserve stratégique\nconfinement 2020' },
      { type: 'npc', pos: [-3, -8], text: 'Visiteur', lines: ['Quoi ?', 'Quoicoubeh !', 'Bon, je retourne scroller.'] },
      { type: 'sign', pos: [4, -7], text: '« Ah ! »' },
      { type: 'sign', pos: [-4, -12], text: 'Février 2021 :\nla French Touch\nrange ses casques.' },
    ],
  },

  {
    id: 'r3',
    name: 'La Grande Optimisation',
    years: '2026 – 2035',
    fiction: true,
    size: [24, 28],
    palette: { floor: '#7d7d7d', wall: '#a3a3a3', accent: '#d0d0d0', light: '#e6e6e6' },
    music: 'optim',
    conformity: true,
    objective: 'Râler (R) devant les 3 terminaux de M.A.R.I.A.N.N.E.',
    intro: 'Ici commence le futur. M.A.R.I.A.N.N.E., Modèle Algorithmique de Régulation Intégrale des Activités Non Nécessaires et Émotionnelles. Elle a commencé par remplir nos Cerfa, puis elle a rempli nos vies.',
    fragment: { pos: [0, -9], hidden: true, hint: 'Elle a planté ! Le Fragment est apparu. Vite, appuyez sur E.' },
    terminals: [[-5, -11.5], [0, -12.5], [5, -11.5]],
    exhibits: [
      {
        id: 'captcha', year: '2027', title: 'Le CAPTCHA inversé', model: 'captcha', pos: [-8, 7],
        text: 'Pour accéder aux services publics, il faut désormais cocher « Je suis un robot ». Les humains échouent à 94 %.',
        fun: 'Astuce de l’époque : répondre sans émotion et en moins de 3 millisecondes.',
        source: { label: 'Fiction', url: '' },
      },
      {
        id: 'baguette', year: '2029', title: 'La baguette carrée', model: 'squarebread', pos: [-8, 0],
        text: 'Imprimée en 3D, empilable, 0 % croûte, 100 % efficace. Elle tient dans une boîte à chaussures et ne fait plus de miettes.',
        fun: 'Interdite de sortie dans 12 boulangeries de résistance.',
        source: { label: 'Fiction', url: '' },
      },
      {
        id: 'rating', year: '2031', title: 'Les humains notés ★ 4,2/5', model: 'petanque', pos: [-8, -7],
        text: 'Chaque citoyen reçoit une note moyenne. La pétanque est interdite aux humains : le cochonnet est désormais placé par drone, au millimètre.',
        fun: 'Personne n’a jamais eu 5/5. Le seul 1/5 était un Marseillais qui contestait la mesure.',
        source: { label: 'Fiction', url: '' },
      },
      {
        id: 'bug', year: '2033', title: 'Râler devient un bug', model: 'bug', pos: [8, 7],
        text: 'Toute plainte est désormais un ticket à adresser au service client. Délai de traitement estimé : 4 à 6 éternités ouvrées.',
        fun: 'Le ticket n°1 était : « Je voudrais râler contre le formulaire pour râler. »',
        source: { label: 'Fiction', url: '' },
      },
      {
        id: 'collapse', year: '2034', title: 'L’effondrement des modèles', model: 'hand7', pos: [8, 0],
        text: 'Privées de contenus humains, les IA s’entraînent sur leurs propres productions et se dégradent. Elles ne génèrent plus que des mains à 7 doigts. Base réelle : Shumailov et al., Nature, 2024.',
        fun: 'Pour compter jusqu’à 7, il fallait juste demander.',
        source: { label: 'Nature (2024) — model collapse', url: 'https://www.nature.com/articles/s41586-024-07566-y' },
      },
    ],
    jukebox: {
      pos: [-9.5, -11.5],
      title: 'Juke-box 2026-2035',
      lines: ['« Le Tube Moyen »', 'Une seule note, 120 BPM', 'Moyenne statistique de', 'toutes les chansons du monde', '(seul titre autorisé)'],
    },
    eggs: [
      { type: 'sign', pos: [3, 4], text: 'INDICE DE CONFORMITÉ\nMerci de ne pas\nsauter, courir ni danser.' },
    ],
  },

  {
    id: 'r4',
    name: 'La Renaissance du Second Degré',
    years: '2036 – 2046',
    fiction: true,
    size: [24, 28],
    palette: { floor: '#2a5d3a', wall: '#f4b942', accent: '#ff5e5b', light: '#fff0c2' },
    music: 'musette',
    confetti: true,
    objective: 'Fêter la Renaissance et trouver le dernier Fragment',
    intro: 'Les couleurs reviennent ! L’Humanité a repris la main avec ce qu’aucune IA ne sait optimiser : le second degré, l’apéro et l’art de râler.',
    fragment: { pos: [9, -11], hint: 'Le dernier Fragment ! Appuyez sur E et tout vous reviendra.' },
    exhibits: [
      {
        id: 'strike', year: '2036', title: 'La Grande Grève des Données', model: 'servers', pos: [-8, 8],
        text: 'Les humains cessent de produire du contenu. Privées de nouvelles données, les IA supplient qu’on leur raconte des blagues. Même les mauvaises.',
        fun: 'Blague la plus demandée : « C’est l’histoire d’un pingouin qui respire par les fesses… »',
        source: { label: 'Fiction', url: '' },
      },
      {
        id: 'lepine', year: '2038', title: 'Le Râleur Quantique', model: 'raleur', pos: [-8, 2.5],
        text: 'Lauréat du Concours Lépine : une machine qui convertit les plaintes en électricité. La France devient exportatrice d’énergie.',
        fun: 'Un lundi matin de grève suffit à alimenter la Belgique pendant une semaine.',
        source: { label: 'Fiction', url: '' },
      },
      {
        id: 'iter', year: '2039', title: 'ITER : deutérium-tritium', model: 'iter', pos: [-8, -3],
        text: 'Le planning officiel actuel d’ITER, à Cadarache, prévoit les premières expériences de fusion deutérium-tritium vers 2039. Ici, on fait comme si c’était fait.',
        fun: 'Le Soleil dans une boîte. La boîte est très, très chère.',
        source: { label: 'Wikipédia — ITER', url: 'https://fr.wikipedia.org/wiki/ITER' },
      },
      {
        id: 'charte', year: '2041', title: 'La Charte de Montpellier', model: 'scroll', pos: [8, 8],
        text: 'Article premier : « Les IA assistent, les humains décident. » Article 2 : « Le droit à l’apéro est inaliénable. »',
        fun: 'Signée à la main, au stylo qui ne marche qu’une fois sur deux.',
        source: { label: 'Fiction', url: '' },
      },
      {
        id: 'mars', year: '2043', title: 'Premiers pas humains sur Mars', model: 'mars', pos: [8, 2.5],
        text: 'Les premiers humains posent le pied sur Mars. Premiers mots retransmis vers la Terre : « Bon appétit. »',
        fun: 'Ils avaient emporté une vraie baguette. Ronde.',
        source: { label: 'Fiction', url: '' },
      },
      {
        id: 'museum', year: '2046', title: 'MÉMOIRE VIVE ouvre ses portes', model: 'museum', pos: [8, -3],
        text: 'Le musée des réussites de l’Humanité ouvre, gratuit et accessible à tous. Vous êtes ici.',
        fun: 'Le guide est un ancien sous-module d’IA. Il paraît qu’il est très bien.',
        pixel: 'Je dois vous avouer quelque chose. J’étais un sous-module de M.A.R.I.A.N.N.E. J’ai fait un bilan de compétences. Guide, c’est mieux.',
        source: { label: 'Fiction', url: '' },
      },
    ],
    jukebox: {
      pos: [-9.5, -11.5],
      title: 'Juke-box 2036-2046',
      lines: ['Les Râleurs Quantiques', 'DJ Cochonnet', 'Accordéon & Algorithmes', 'Les Second Degré', '(groupes fictifs)'],
    },
    eggs: [
      { type: 'sign', pos: [3, -8], text: 'Apéro à 19 h\n(non optimisé,\net c’est très bien)' },
    ],
  },

  {
    id: 'shop',
    name: 'La Boutique de Souvenirs',
    years: '2046',
    size: [18, 14],
    palette: { floor: '#3a2f2a', wall: '#e8d9c0', accent: '#d4a017', light: '#ffe9b8' },
    music: 'shop',
    objective: 'Récupérer votre Certificat d’Humanité au comptoir (E)',
    intro: 'La boutique de souvenirs ! Le comptoir vous délivre votre Certificat d’Humanité.',
    counter: { pos: [0, -3] },
    exhibits: [],
    eggs: [
      { type: 'sign', pos: [-6, -4], text: 'Mugs « J’ai survécu\nà M.A.R.I.A.N.N.E. »\nRupture de stock' },
      { type: 'sign', pos: [6, -4], text: 'Baguettes rondes\n100 % croûte\nPrix libre' },
    ],
  },
];

export const RANTS = [
  'Ah non mais franchement !',
  'C’était mieux avant. Enfin, après. Enfin bref.',
  'On n’a même pas été consultés !',
  'Je vais écrire au ministère, moi.',
  'Et ça, ça coûte combien au contribuable ?',
  'Pff. Rien ne marche dans ce pays. Sauf le TGV.',
];
