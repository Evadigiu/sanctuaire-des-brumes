/* =====================================================================
   CONTENU DU JEU « Où est passée l'eau ? » · Waterair · 16/12/2026
   Tous les textes sont ici. Les lignes marquées  ⚠ PROVISOIRE  sont
   à remplacer par le contenu définitif.
   ===================================================================== */
window.C = {

  evenement: {
    client: "Waterair",
    date: "16.12",
    titreFr: "Où est passée l'eau ?",
    titreEn: "Where did the water go?",
    wifiReseau: "⚠ PROVISOIRE nom du réseau",
    wifiCode: "⚠ PROVISOIRE code wifi",
    dureeMancheMin: 15
  },

  /* Composition des équipes affichée à l'écran à 14h15 (5 prénoms par équipe,
     le capitaine bilingue en premier). ⚠ PROVISOIRE : vide = on affiche
     les prénoms saisis par les équipes elles-mêmes. */
  equipesPrevues: [
    [], [], [], [], [], [], []
  ],

  /* ----------------------------- LES 7 TABLES ----------------------------- */
  epreuves: {

    1: {
      type: "mimes",
      fr: "Les mimes de l'eau", en: "Water charades",
      consFr: "Le téléphone appelle chaque joueur à son tour. Touchez la carte : votre mot s'affiche 10 secondes, puis disparaît. Mimez-le sans parler ! Les autres devinent et écrivent la réponse. 3 essais par mime.",
      consEn: "The phone calls each player in turn. Tap the card: your word shows for 10 seconds, then disappears. Act it out without speaking! The others guess and type the answer. 3 tries per mime.",
      bareme: [2, 4], max: 5,
      baremeFr: "1 goutte : jeu commencé · 2 gouttes : 2 bonnes réponses · 3 gouttes : 4 bonnes réponses",
      baremeEn: "1 drop: game started · 2 drops: 2 right answers · 3 drops: 4 right answers",
      engagementFr: "Soutenir l'accès à l'eau potable : depuis 2017, Waterair finance le fonds de dotation « Terre d'Eau en Partage » pour les populations les plus pauvres.",
      engagementEn: "Supporting access to drinking water: since 2017, Waterair has funded the “Terre d'Eau en Partage” endowment fund for the poorest communities.",
      indice: { forme: "note", titreFr: "Constat au village", titreEn: "Seen in town",
        fr: "À Gérardmer, le robinet coule toujours. Seule la fontaine, alimentée par le trop-plein du lac, s'est arrêtée.",
        en: "In Gérardmer, the taps still run. Only the fountain, fed by the lake's overflow, has stopped." }
    },

    2: {
      type: "animateur", animateur: "Servan",
      fr: "Le juste litre", en: "The right litre",
      consFr: "Servan pose 20 questions sur l'eau. Soyez les plus rapides et les plus précis ! C'est lui qui saisit votre résultat.",
      consEn: "Servan asks 20 questions about water. Be the fastest and the most accurate! He enters your result.",
      saisie: "nombre", saisieFr: "Bonnes réponses sur 20", bareme: [10, 15], max: 20,
      baremeFr: "1 goutte : jeu commencé · 2 gouttes : 10/20 · 3 gouttes : 15/20",
      baremeEn: "1 drop: game started · 2 drops: 10/20 · 3 drops: 15/20",
      engagementFr: "Aider ses clients à préserver l'eau : des dossiers conseils en ligne depuis 2000 sur l'entretien de la piscine et la préservation de l'eau.",
      engagementEn: "Helping customers save water: online advice guides since 2000 on pool care and water conservation.",
      indice: { forme: "meteo", titreFr: "Bulletin météo · Gérardmer", titreEn: "Weather report · Gérardmer",
        fr: "Nuit du 2 décembre : −12 °C. La glace s'est formée jusque sur les berges du lac. C'est depuis cette nuit-là que le niveau baisse.",
        en: "Night of 2 December: −12 °C. Ice formed right up to the lake shore. The level has been dropping ever since that night." }
    },

    3: {
      type: "code",
      fr: "Le parcours de la goutte", en: "The journey of the drop",
      consFr: "Reconstituez le puzzle pour retrouver le chemin exact de l'eau. Chaque carte porte un chiffre : dans l'ordre, ils forment le code à saisir.",
      consEn: "Put the puzzle back together to find the exact path of the water. Each card has a number: in the right order, they make the code to enter.",
      code: "3142756", /* ⚠ PROVISOIRE : le code réel des cartes */
      essais: 3,
      baremeFr: "1 goutte : jeu commencé · 2 gouttes : une partie du code juste · 3 gouttes : code exact",
      baremeEn: "1 drop: game started · 2 drops: part of the code right · 3 drops: exact code",
      engagementFr: "Traiter l'eau avec justesse : promouvoir des produits de traitement adaptés et dosés au plus juste.",
      engagementEn: "Treating water wisely: promoting suitable treatment products, dosed as precisely as possible.",
      indice: { forme: "journal",
        titreFr: "L'Écho des Lacs", titreEn: "L'Écho des Lacs (local paper)",
        uneFr: "Le lac de Gérardmer baisse : la station de pompage montrée du doigt",
        uneEn: "Lake Gérardmer is dropping: the pumping station in the spotlight",
        fr: "Depuis une semaine, la station de pompage tourne deux fois plus. Pour beaucoup d'habitants, la surconsommation serait seule responsable de la baisse du lac.",
        en: "For a week, the pumping station has been running twice as hard. Many locals blame overconsumption alone for the falling lake.",
        brefFr: "En bref · Kichompré : les pêcheurs se plaignent, la Jamagne n'a jamais été aussi grosse. Le courant est devenu presque dangereux.",
        brefEn: "In brief · Kichompré: anglers complain the Jamagne has never been so high. The current has become almost dangerous." }
    },

    4: {
      type: "sonore",
      fr: "Le quiz sonore", en: "The sound quiz",
      consFr: "Écoutez 10 bruits d'eau. Montez le son du téléphone ! Pendant l'écoute et 10 secondes après, choisissez la bonne réponse parmi 4.",
      consEn: "Listen to 10 water sounds. Turn the phone volume up! While listening and for 10 seconds after, pick the right answer out of 4.",
      bareme: [5, 7], max: 10, voteSec: 10, sonSec: 30,
      baremeFr: "1 goutte : jeu commencé · 2 gouttes : 5/10 · 3 gouttes : 7/10",
      baremeEn: "1 drop: game started · 2 drops: 5/10 · 3 drops: 7/10",
      /* ⚠ PROVISOIRE : les 10 sons. Fichiers « 01.mp3 » à « 10.mp3 » (et « grondement.mp3 » pour l'indice)
         dans le dossier sons/. bonne = numéro de la bonne réponse (0 à 3), l'ordre affiché est mélangé. */
      pistes: [
        { fichier: "01", fr: ["La pluie sur un toit", "Une friteuse", "Un feu de cheminée", "Des applaudissements"], en: ["Rain on a roof", "A deep fryer", "A fireplace", "Applause"], bonne: 0, explFr: "La pluie : la seule eau qui remplit vraiment le lac.", explEn: "Rain: the only water that truly fills the lake." },
        { fichier: "02", fr: ["Une chasse d'eau", "Une cascade", "Un lave-linge", "Une douche"], en: ["A toilet flush", "A waterfall", "A washing machine", "A shower"], bonne: 0, explFr: "La chasse d'eau, l'un des postes d'eau les plus gros de la maison.", explEn: "The toilet flush, one of the biggest water uses at home." },
        { fichier: "03", fr: ["Des glaçons dans un verre", "Des billes", "Des clés", "De la vaisselle"], en: ["Ice in a glass", "Marbles", "Keys", "Dishes"], bonne: 0, explFr: "Des glaçons : l'eau sous sa forme solide.", explEn: "Ice cubes: water in solid form." },
        { fichier: "04", fr: ["Une bouilloire", "Un sèche-cheveux", "Une cocotte-minute", "Un aspirateur"], en: ["A kettle", "A hair dryer", "A pressure cooker", "A vacuum cleaner"], bonne: 0, explFr: "Une bouilloire : l'eau qui devient vapeur.", explEn: "A kettle: water turning into steam." },
        { fichier: "05", fr: ["Des vagues", "Une autoroute", "Le vent dans les arbres", "Une foule"], en: ["Waves", "A motorway", "Wind in the trees", "A crowd"], bonne: 0, explFr: "Des vagues sur un lac.", explEn: "Waves on a lake." },
        { fichier: "06", fr: ["Un plongeon", "Un ballon qui éclate", "Une porte qui claque", "Un bouchon de champagne"], en: ["A dive", "A balloon popping", "A door slamming", "A champagne cork"], bonne: 0, explFr: "Un plongeon dans une piscine.", explEn: "A dive into a pool." },
        { fichier: "07", fr: ["Un robinet qui goutte", "Une horloge", "Un métronome", "Des talons sur le parquet"], en: ["A dripping tap", "A clock", "A metronome", "Heels on a wooden floor"], bonne: 0, explFr: "Un robinet qui goutte peut perdre jusqu'à des centaines de litres par jour (ADEME).", explEn: "A dripping tap can waste up to hundreds of litres a day (ADEME)." },
        { fichier: "08", fr: ["Une cascade", "Un orage", "Un train", "Une machine à café"], en: ["A waterfall", "A thunderstorm", "A train", "A coffee machine"], bonne: 0, explFr: "Une cascade, comme le Saut des Cuves, tout près d'ici.", explEn: "A waterfall, like the Saut des Cuves, close to here." },
        { fichier: "09", fr: ["De la glace qui craque", "Du bois qui brûle", "Une branche qui casse", "Des pas dans la neige"], en: ["Ice cracking", "Wood burning", "A branch snapping", "Footsteps in snow"], bonne: 0, explFr: "De la glace qui craque sur un lac gelé.", explEn: "Ice cracking on a frozen lake." },
        { fichier: "10", fr: ["Un lave-vaisselle", "Un lave-linge", "Une douche", "Un bain qui se remplit"], en: ["A dishwasher", "A washing machine", "A shower", "A bath filling"], bonne: 0, explFr: "Un lave-vaisselle : 10 à 20 litres par cycle (ADEME).", explEn: "A dishwasher: 10 to 20 litres per cycle (ADEME)." }
      ],
      engagementFr: "Chauffer l'eau sans énergie : création en 2016 de la couverture Solae, qui chauffe la piscine grâce à l'effet de serre.",
      engagementEn: "Heating water with no energy: in 2016 Waterair created the Solae cover, which warms the pool through the greenhouse effect.",
      indice: { forme: "son", fichier: "grondement",
        titreFr: "Enregistrement d'un pêcheur", titreEn: "An angler's recording",
        fr: "Capté la nuit du 3 décembre, au bout du lac : un grondement d'eau sourd et continu, comme une gorge qui avale.",
        en: "Recorded on the night of 3 December, at the far end of the lake: a deep, endless rumble of water, like a throat swallowing." }
    },

    5: {
      type: "animateur", animateur: "Eva",
      fr: "Rustines power", en: "Patch power",
      consFr: "Un tuyau fuit à 5 endroits ! Chacun à votre tour, les yeux bandés, posez une rustine sur le tableau. Vos coéquipiers n'ont que 5 mots pour vous guider. Un essai chacun.",
      consEn: "A pipe is leaking in 5 places! In turn, blindfolded, place a patch on the board. Your teammates only have 5 words to guide you. One try each.",
      saisie: "nombre", saisieFr: "Fuites réparées sur 5", bareme: [2, 3], max: 5,
      baremeFr: "1 goutte : jeu commencé · 2 gouttes : 2 fuites réparées · 3 gouttes : 3 ou plus",
      baremeEn: "1 drop: game started · 2 drops: 2 leaks fixed · 3 drops: 3 or more",
      engagementFr: "Une piscine zéro impact : une piscine autonome en énergie, labellisée Solar Impulse (2020).",
      engagementEn: "A zero-impact pool: an energy-autonomous pool, awarded the Solar Impulse label (2020).",
      indice: { forme: "rapport", titreFr: "Rapport des services techniques", titreEn: "Technical services report",
        fr: "Le réseau de canalisations a été entièrement rénové il y a un an. Contrôle de novembre : aucune fuite détectée.",
        en: "The pipe network was fully renovated a year ago. November inspection: no leaks found." }
    },

    6: {
      type: "aromes",
      fr: "L'eau aromatisée", en: "Flavoured water",
      consFr: "Goûtez les 5 cruches numérotées. Pour chacune, choisissez l'arôme parmi 4 propositions, puis validez.",
      consEn: "Taste the 5 numbered jugs. For each one, pick the flavour out of 4, then submit.",
      bareme: [2, 3], max: 5,
      baremeFr: "1 goutte : jeu commencé · 2 gouttes : 2/5 · 3 gouttes : 3/5",
      baremeEn: "1 drop: game started · 2 drops: 2/5 · 3 drops: 3/5",
      cruches: [
        { fr: ["Concombre", "Pastèque", "Melon", "Céleri"], en: ["Cucumber", "Watermelon", "Melon", "Celery"], bonne: 0 },
        { fr: ["Lavande", "Rose", "Fleur d'oranger", "Violette"], en: ["Lavender", "Rose", "Orange blossom", "Violet"], bonne: 1 },
        { fr: ["Basilic", "Verveine", "Menthe", "Mélisse"], en: ["Basil", "Verbena", "Mint", "Lemon balm"], bonne: 2 },
        { fr: ["Citron", "Citronnelle", "Poivre", "Gingembre"], en: ["Lemon", "Lemongrass", "Pepper", "Ginger"], bonne: 3 },
        { fr: ["Romarin", "Thym", "Sauge", "Laurier"], en: ["Rosemary", "Thyme", "Sage", "Bay leaf"], bonne: 0 }
      ],
      engagementFr: "Bilan carbone de la piscine en 2023 et trajectoire alignée sur les Accords de Paris : 187,7 kg de CO₂ par an pour une piscine basse consommation.",
      engagementEn: "Pool carbon footprint assessed in 2023, on a path aligned with the Paris Agreement: 187.7 kg of CO₂ a year for a low-consumption pool.",
      indice: { forme: "rapport", titreFr: "Relevé des gardes-pêche", titreEn: "Fishing wardens' log",
        fr: "Ruisseaux qui descendent vers le lac : débit normal. Pas de pluie depuis 3 semaines, mais les sources coulent comme d'habitude.",
        en: "Streams flowing into the lake: normal flow. No rain for 3 weeks, but the springs are running as usual." }
    },

    7: {
      type: "animateur", animateur: "Perrine",
      fr: "Le carnet de la sourcière", en: "The water witch's notebook",
      consFr: "Trouvez le code du cadenas pour ouvrir le carnet, écoutez la sourcière, puis montrez-lui sur la carte où dort la bête.",
      consEn: "Find the padlock code to open the notebook, listen to the water witch, then show her on the map where the beast sleeps.",
      saisie: "ouinon", saisieFr: "Jeton bien placé ?",
      baremeFr: "1 goutte : jeu commencé · 3 gouttes : jeton bien placé",
      baremeEn: "1 drop: game started · 3 drops: token in the right place",
      engagementFr: "Faire durer les bassins : éco-conception généralisée depuis 2006, structure en acier recyclé et nouveau panneau GP30 garanti 30 ans, 11 % moins émissif.",
      engagementEn: "Pools built to last: eco-design across the range since 2006, recycled steel structure and the new GP30 panel, guaranteed 30 years and 11% lower emissions.",
      indice: { forme: "croquis", titreFr: "Le croquis de la sourcière", titreEn: "The water witch's sketch",
        fr: "Gardez bien ce gribouillis bizarre : une roue prise dans la glace et les branches, dessinée une nuit de brume.",
        en: "Keep this strange scribble safe: a wheel caught in ice and branches, drawn on a misty night." }
    }
  },

  /* Mimes : 7 mots, chaque équipe en reçoit 5. ok = mots acceptés (FR et EN).
     Chiffres : ADEME, agirpourlatransition.ademe.fr. Les 2 derniers sont sans chiffre. */
  mimes: [
    { fr: "Prendre une douche", en: "Take a shower", ok: ["douche", "doucher", "shower"],
      infoFr: "Une douche de moins de 5 minutes : environ 35 litres. Un quart d'heure : près de 100 litres (ADEME).",
      infoEn: "A shower under 5 minutes: about 35 litres. A quarter of an hour: nearly 100 litres (ADEME)." },
    { fr: "Prendre un bain", en: "Take a bath", ok: ["bain", "baignoire", "bath", "bathtub", "tub"],
      infoFr: "Un bain : jusqu'à 200 litres, presque 6 fois une douche rapide (ADEME).",
      infoEn: "A bath: up to 200 litres, almost 6 times a quick shower (ADEME)." },
    { fr: "Lancer le lave-vaisselle", en: "Run the dishwasher", ok: ["vaisselle", "lave vaisselle", "dishwasher", "dishes", "dish"],
      infoFr: "Un lave-vaisselle utilise 10 à 20 litres par cycle (ADEME).",
      infoEn: "A dishwasher uses 10 to 20 litres per cycle (ADEME)." },
    { fr: "Faire une lessive", en: "Do the laundry", ok: ["lessive", "lave linge", "machine a laver", "linge", "laundry", "washing machine", "washing"],
      infoFr: "Un lave-linge : 40 à 80 litres par cycle. Le remplir à fond, c'est autant de cycles en moins (ADEME).",
      infoEn: "A washing machine: 40 to 80 litres per cycle. Running it full means fewer cycles (ADEME)." },
    { fr: "Réparer un robinet qui fuit", en: "Fix a leaking tap", ok: ["robinet", "fuite", "goutte", "plombier", "tap", "faucet", "leak", "drip", "plumber"],
      infoFr: "Un robinet qui goutte peut perdre jusqu'à des centaines de litres par jour (ADEME).",
      infoEn: "A dripping tap can waste up to hundreds of litres a day (ADEME)." },
    { fr: "Plonger dans la piscine", en: "Dive into the pool", ok: ["plonge", "plonger", "plongeon", "piscine", "nage", "nager", "dive", "diving", "pool", "swim"],
      infoFr: "⚠ PROVISOIRE : une phrase Waterair sur l'entretien de l'eau de la piscine.",
      infoEn: "⚠ PROVISOIRE: a Waterair line about looking after pool water." },
    { fr: "Se brosser les dents", en: "Brush your teeth", ok: ["dent", "dents", "brosse", "brosser", "teeth", "tooth", "toothbrush", "brush"],
      infoFr: "Fermer le robinet pendant le brossage : l'eau qui coule pour rien part directement à l'égout.",
      infoEn: "Turn the tap off while brushing: water running for nothing goes straight down the drain." }
  ],

  /* ------------------------- LES 3 QUESTIONS FINALES ------------------------- */
  finales: [
    { fr: "Par où part l'eau du lac ?", en: "Where is the lake's water going?",
      choixFr: ["Par la vanne de sortie, vers la Jamagne", "Par une fissure dans la moraine", "Par les canalisations de la ville", "Elle s'évapore"],
      choixEn: ["Through the outlet sluice, into the Jamagne", "Through a crack in the moraine", "Through the town's pipes", "It evaporates"], bonne: 0 },
    { fr: "Pourquoi ?", en: "Why?",
      choixFr: ["La sécheresse a tari les sources", "Une canalisation a cédé", "La vanne est bloquée ouverte par la glace et les branches", "La station de pompage est déréglée"],
      choixEn: ["The drought dried up the springs", "A pipe burst", "The sluice is stuck open with ice and branches", "The pumping station is out of order"], bonne: 2 },
    { fr: "Qu'est-ce qui aggrave la situation ?", en: "What makes it worse?",
      choixFr: ["Les touristes qui se baignent", "Notre surconsommation, qui oblige à pomper plus", "Les pêcheurs de Kichompré", "La neige qui ne tombe pas"],
      choixEn: ["Tourists swimming", "Our overconsumption, which means pumping more", "The anglers of Kichompré", "The lack of snow"], bonne: 1 }
  ],
  bonusFinale: 0, /* gouttes bonus par bonne réponse finale (0 = aucune) */

  /* ------------------------------ SOUS-TITRES ------------------------------
     Perrine parle anglais (en), l'écran affiche le français (fr).
     Un appui sur « Suivant » dans la régie = la ligne suivante. */
  scripts: {
    brief: { nom: "14h20 · Arrivée de la sourcière", lignes: [
      { en: "Hello, hello everyone!", fr: "Bonjour, bonjour la compagnie !" },
      { en: "I hope you are well. And above all: welcome to Gérardmer!", fr: "J'espère que vous allez bien. Et surtout, bienvenue à Gérardmer !" },
      { en: "Have you seen this beautiful lake? Let me tell you its story.", fr: "Vous avez vu ce magnifique lac ? Laissez-moi vous raconter son histoire." },
      { en: "About 15,000 years ago, a glacier melted away and left a hollow. Mountain water filled it. Yes, yes, that's how it was born!", fr: "Il y a environ 15 000 ans, en se retirant, un glacier a laissé une cuvette que l'eau des montagnes a remplie. Oui, oui, c'est comme ça qu'il est né !" },
      { en: "Today it is the biggest natural lake in the Vosges, fed by the springs and streams of the forests around.", fr: "Aujourd'hui, c'est le plus grand lac naturel des Vosges, alimenté par les sources et les ruisseaux des forêts alentour." },
      { en: "For centuries, people lived from wood, mountain farms and linen: they laid the sheets in the meadows by the water to bleach in the sun.", fr: "Pendant des siècles, on a vécu du bois, des fermes d'altitude et de la toile de lin : les prés au bord de l'eau servaient à blanchir les draps au soleil." },
      { en: "Then city people discovered the fresh air of the Vosges. In 1875, Gérardmer created the first tourist office in France!", fr: "Puis les citadins ont découvert l'air pur des Vosges. En 1875, Gérardmer crée le premier office de tourisme de France !" },
      { en: "Here, everything comes from the water: the lake, the springs, the life of Gérardmer. So when the fountain stopped…", fr: "Ici, tout vient de l'eau : le lac, les sources, la vie de Gérardmer. Alors quand la fontaine s'est arrêtée…" },
      { en: "I came because I heard you were here, and that you could help me.", fr: "Je suis venue parce que j'ai su que vous étiez là, et que vous pourriez m'aider." },
      { en: "I love Waterair. I love swimming pools! Actually, my brother-in-law is moving to Saint-Cloud, I need the number of a salesperson…", fr: "J'adore Waterair, j'adore les piscines ! D'ailleurs, il me faudrait le numéro d'un commercial pour mon beau-frère qui emménage à Saint-Cloud…" },
      { en: "Anyway. That's not why I'm here.", fr: "Enfin bref, ce n'est pas pour ça que je suis là." },
      { en: "I have a big problem. No: WE have a big problem. It's the lake.", fr: "J'ai un super gros problème. Enfin, on a un gros problème : c'est le lac." },
      { en: "It keeps going down. Every day, for two weeks now. As if… as if someone was doing it on purpose.", fr: "Il ne fait que descendre. Tous les jours, depuis deux semaines. Comme si… comme si c'était fait exprès." },
      { en: "It's a disaster! The village fountains are dry, and the lake keeps going down.", fr: "Et c'est la merde ! Les fontaines des villages sont toutes à sec, et le lac baisse." },
      { en: "Tourism, villages, farms… everything here depends on this lake!", fr: "Le tourisme, les villages, l'agriculture… tout dépend de ce lac !" },
      { en: "And I read on the internet that Waterair works to protect water. So I thought: they can help me untangle this mess!", fr: "Et comme j'ai lu sur internet que Waterair œuvre pour la préservation de l'eau, je me suis dit que vous pourriez m'aider à démêler ce sac de nœuds !" }
    ]},
    rumeur: { nom: "15h50 · La rumeur de la Boit-Tout", lignes: [
      { en: "My friends, I see, I hear: you are starting to connect the dots.", fr: "Les amis, je vois, j'entends que vous commencez à relier les points de cette mystérieuse enquête." },
      { en: "Let me tell you about a rumour…", fr: "Je voulais juste vous parler d'une rumeur qui circule…" },
      { en: "Listen to me, you who laugh at old stories. My grandmother said a horrible beast sleeps under the fir trees. It only wakes up on nights of very great cold.", fr: "Écoutez-moi bien, vous qui riez des vieilles histoires. Ma grand-mère disait qu'une bête horrible dormait sous les sapins, et qu'elle ne se réveillait que par les nuits de très grand froid." },
      { en: "On the night of 2 December, I heard it. A beast that rumbles and never stops, day and night, like a throat swallowing.", fr: "La nuit du 2 décembre, je l'ai entendue. Une bête qui gronde sans jamais s'arrêter, jour et nuit, comme une gorge qui avale." },
      { en: "It eats no fish, no duck: it drinks. It drinks the lake, gulp after gulp, and it is never full. In English, the beast is called the Drink-All.", fr: "Elle ne mange ni poisson ni canard : elle boit. Elle boit le lac, goulée après goulée, et on dirait qu'elle n'a jamais assez soif. On l'appelle la Boit-Tout." },
      { en: "I looked for it at the spring, under the mossy rocks. Nothing. The streams sing as usual, they bring it its water without knowing.", fr: "Je l'ai cherchée à la source, sous les rochers moussus. Rien. Les ruisseaux chantent comme d'habitude, ils lui apportent son eau sans se douter de rien." },
      { en: "But I found it at the end of the lake, where the water leaves.", fr: "Mais je l'ai trouvée au bout du lac, là où l'eau s'en va." },
      { en: "It has teeth of ice and claws of dead wood, and it keeps its mouth wide open.", fr: "Elle a des dents de glace et des griffes de bois mort, et elle garde la gueule grande ouverte." },
      { en: "What it drinks, it spits into the stream below, which has never been so big.", fr: "Ce qu'elle boit, elle le recrache dans le ruisseau en aval, qui n'a jamais été aussi gros." },
      { en: "No one ever beat it by force. My grandmother said: pull out its claws and close its mouth, and it will sleep again until the next great frost.", fr: "Personne ne l'a jamais vaincue par la force. Ma grand-mère disait qu'il faut lui arracher les griffes et lui fermer la gueule : alors elle se rendort jusqu'au prochain grand gel." },
      { en: "Here is what my grandmother gave me to fight the beast: flower seeds, to sow in spring. Take them!", fr: "Voici ce que ma grand-mère m'a donné pour lutter contre la bête : des graines de fleurs à semer au printemps. Prenez !" }
    ]},
    denouement: { nom: "16h50 · Dénouement", lignes: [
      { en: "Wow… WOW! My little drops, you are AMAZING! My rod has never shaken so much!", fr: "Wow… WOW ! Mes petites gouttes, vous êtes GÉNIAUX ! Ma baguette n'a jamais autant tremblé !" },
      { en: "(to her rod) Do you hear that? They found it!", fr: "(à sa baguette) Tu entends ? Ils l'ont trouvée !" },
      { en: "So that was the Drink-All… Not a beast. An old SLUICE GATE.", fr: "Alors c'était donc ça, la Boit-Tout… Pas une bête. Une vieille VANNE." },
      { en: "(…) Well. Yes. A sluice gate.", fr: "(…) Bon. Oui. Une vanne." },
      { en: "On the night of the great frost, someone opened it. Ice and branches jammed it wide open.", fr: "La nuit du grand gel, on l'a ouverte, et la glace et les branches l'ont bloquée grande ouverte." },
      { en: "The lake emptied into the Jamagne. That's why the stream was overflowing!", fr: "Le lac s'est vidé dans la Jamagne : voilà pourquoi elle débordait !" },
      { en: "And meanwhile, our little wastes kept the pumps running at full speed.", fr: "Et pendant ce temps, nos petits gaspillages faisaient tourner les pompes à fond." },
      { en: "Thanks to you, we pulled out its claws and closed its mouth. It's asleep.", fr: "Grâce à vous, on lui a arraché les griffes et fermé la gueule. Elle dort." },
      { en: "Until the next great frost…", fr: "Jusqu'au prochain grand gel…" }
    ]}
  }
};