// Caractéristiques des créatures (cahier des charges §8). Vitesses en blocs/s, tailles en blocs.
//
// Champs :
//   hp, width, height, eye      points de vie, boîte, hauteur des yeux
//   category                    plafond d'apparition : 'passive', 'hostile', 'water' (poissons, calmars),
//                               'ambient' (chauves-souris), 'villager'
//   hostile                     attaque le joueur à vue
//   neutral                     n'attaque que provoquée (loup, ours polaire)
//   dayNeutral                  hostile dans le noir seulement (araignée)
//   speed, runSpeed             marche / course
//   melee, attackInterval       dégâts au contact, secondes entre deux coups
//   food                        objet qui l'attire, la fait se reproduire et fait grandir ses petits
//   grazes                      broute l'herbe (la laine du mouton repousse)
//   swims                       vit dans l'eau, s'asphyxie à l'air ; amphibious : à l'aise dans l'eau comme à terre
//   flies                       vole en permanence (chauve-souris) ; flutters : par moments (perroquet)
//   climbs                      grimpe aux murs (araignée)
//   hops                        avance par bonds (lapin, slime)
//   shy                         distance à laquelle elle s'écarte du joueur qui approche sans s'accroupir
//   safeFall                    hauteur de chute sans dégâts (3 par défaut)
//   babyChance                  part des individus qui apparaissent petits
//   flutterChance               chance par tick de s'envoler (perroquet : 0,004 ; papillon : bien plus)
//   silent                      ne pousse jamais de cri spontané (papillon)
//
// Créatures de la Fournaise (cahier des charges §8, lexique : Piglin → Groinard, Wither → Flétri) :
//   nether                      n'apparaît que dans la Fournaise (et les créatures de surface jamais là-bas)
//   fireImmune                  insensible au feu et à la lave
//   piglin                      groinard : hostile au joueur qui ne porte aucune pièce d'armure en or, troc
//   charges                     sanglier ardent : charge et projette sa cible en l'air
//   hovers                      flambeur : vole en restant à quelques blocs du sol, tire des rafales de boules de feu
//   ghast                       spectre : grande créature flottante, boules de feu explosives
//   withers                     squelette flétri : secondes de flétrissement infligées par coup
//   magma                       cube de magma : slime ignifugé qui saute haut
//   lavaWalker                  arpenteur : marche à la surface de la lave, frissonne hors de la lave
//   blockLightMax               n'apparaît pas si la lumière de bloc dépasse cette valeur
//   avoids                      clé du bloc qu'elle fuit (sanglier : champylium biscornu)
//   followRange                 portée de repérage propre à l'espèce (spectre : 48 blocs)
//   zombifiesTo                 hors de la Fournaise, se change au bout de 15 s en cette espèce zombifiée
//   undead                      mort-vivant (chevaux, dromadaire momie…) : ni nourriture ni reproduction
//   curable                     villageois zombie : espèce rendue par la guérison (faiblesse + pomme dorée)
//   weakens                     squelette des sables : secondes de faiblesse infligées par flèche
//   young                       hostile qui peut être petit (sanglier zombifié né d'un petit sanglier ardent)
//   conjures / vex              conjureur (crocs, tourmentins) / tourmentin (charges en vol, vie limitée : lifespan)
//   roars / tramples            saccageur : rugissement qui repousse, piétine feuillages et cultures
//   laser / laserRange          veilleurs : dégâts et portée du rayon ; anchored : ne nage guère ; curses : fatigue
//   tameFirst / givesAir        nautiles : à apprivoiser avant la selle ; le cavalier respire sous l'eau
//   swarms                      lépisme : blessé, il réveille les lépismes cachés dans la roche infestée voisine
//
// Créatures d'Ελίζ (dimension du droit : ville moderne, palais de justice, cour internationale) :
//   elise                       n'apparaît que dans Ελίζ (et ni les créatures de surface ni celles de la Fournaise là-bas)
//   counsel                     avocat : clic droit avec un papier, il rédige puis donne un texte juridique
//   carries                     greffier : porte une pile de dossiers (bras tendus en avant)
//   guard                       gendarme, agent : attaque les hostiles proches et qui frappe une créature paisible d'Ελίζ ;
//                               valeur = portée de surveillance (blocs)
//   patrols                     agent : patrouille en binôme (le second suit le premier)
//   paper                       vice de procédure : feuille volante qui tire des boulettes de papier
//   shoves                      pile de dossiers : charge et repousse sa cible (recul surtout horizontal)
//   judge                       juge : délivre des mandats d'arrêt (dossier) et récompense les pièces à conviction
//   fugitive                    prévenu en fuite : détale devant le joueur, s'essouffle, les gardes le poursuivent
//   boss                        Grand Contentieux : invoqué à la barre du tribunal, appelle des vices de procédure,
//                               lance des volées de boulettes ; barre de vie à l'écran
//   persists                    ne disparaît pas quand le joueur s'éloigne (prévenu, boss)
//   model / modelScale          modèle d'une autre espèce, agrandi (boss)
//   knockbackResist             part du recul ignorée (0 à 1)
//
// Dragons (réservés à une dimension à venir : aucune apparition naturelle pour l'instant, seulement l'œuf
// d'apparition du Créatif) :
//   dragon                      dragon : jamais tiré par les tables d'apparition de la surface, de la
//                               Fournaise ni d'Ελίζ
export const SPECIES = {
  // --- Passives -------------------------------------------------------------------------------
  vache: { hp: 10, width: 0.9, height: 1.4, speed: 1.3, runSpeed: 3.0, eye: 1.25, grazes: true, food: 'ble' },
  // Vache à champignons : vit dans les champs de champignons ; tondue, elle perd ses champignons.
  vache_champignon: { hp: 10, width: 0.9, height: 1.4, speed: 1.3, runSpeed: 3.0, eye: 1.25, grazes: true, food: 'ble' },
  cochon: { hp: 10, width: 0.9, height: 0.9, speed: 1.4, runSpeed: 3.2, eye: 0.7, food: 'carotte' },
  mouton: { hp: 8, width: 0.9, height: 1.25, speed: 1.3, runSpeed: 3.0, eye: 1.0, grazes: true, food: 'ble' },
  poulet: { hp: 4, width: 0.4, height: 0.7, speed: 1.2, runSpeed: 2.8, eye: 0.6, slowFall: true, food: 'graines_ble', laysEggs: true },
  lapin: { hp: 3, width: 0.4, height: 0.5, speed: 1.6, runSpeed: 4.2, eye: 0.4, hops: true, shy: 5, food: 'carotte' },
  chevre: { hp: 10, width: 0.8, height: 1.2, speed: 1.4, runSpeed: 3.4, eye: 1.05, food: 'ble', safeFall: 10 },
  renard: { hp: 10, width: 0.6, height: 0.7, speed: 1.7, runSpeed: 4.4, eye: 0.55, shy: 7 },
  perroquet: { hp: 6, width: 0.4, height: 0.7, speed: 1.1, runSpeed: 2.6, eye: 0.6, slowFall: true, flutters: true, flySpeed: 3.2 },
  tortue: { hp: 30, width: 0.9, height: 0.5, speed: 0.6, runSpeed: 1.1, eye: 0.35, amphibious: true, swimSpeed: 2.2 },
  villageois: { hp: 20, width: 0.6, height: 1.9, speed: 1.1, runSpeed: 3.0, eye: 1.65, category: 'villager' },
  // Marchand ambulant : vient de loin avec deux lamas en longe, vend des curiosités, repart au bout de 40 minutes.
  marchand_ambulant: { hp: 20, width: 0.6, height: 1.95, speed: 1.1, runSpeed: 3.2, eye: 1.65, category: 'villager', trader: true },
  lama_marchand: { hp: 20, width: 0.9, height: 1.9, speed: 1.3, runSpeed: 3.6, eye: 1.8, food: 'botte_foin', safeFall: 4 },
  // Faune des bois, des rives et des prés (contenu « nature »).
  cerf: { hp: 14, width: 0.8, height: 1.6, speed: 1.4, runSpeed: 5.0, eye: 1.45, shy: 9, food: 'baies_sauvages', safeFall: 5 },
  canard: {
    hp: 4, width: 0.45, height: 0.6, speed: 1.1, runSpeed: 2.6, eye: 0.5, amphibious: true, swimSpeed: 1.8,
    slowFall: true, food: 'graines_ble',
  },
  herisson: { hp: 6, width: 0.45, height: 0.35, speed: 0.9, runSpeed: 1.8, eye: 0.25, shy: 4, food: 'baies_sauvages' },
  papillon: {
    hp: 2, width: 0.3, height: 0.3, speed: 0.8, runSpeed: 2.2, eye: 0.15, flutters: true, flutterChance: 0.06,
    flySpeed: 2.2, slowFall: true, safeFall: Infinity, silent: true,
  },
  // Moussard (créature inventée) : petite souche moussue qui marche, aux yeux de luciole. Paisible ;
  // la poudre d'os la fait se reproduire. Elle lâche de la mousse.
  moussard: { hp: 12, width: 0.6, height: 0.85, speed: 0.8, runSpeed: 2.2, eye: 0.6, food: 'poudre_os', babyChance: 0.2 },
  // Faune réelle (chantier « créatures ») : animaux de ferme, de compagnie et sauvages.
  cheval: { hp: 22, width: 1.3, height: 1.6, speed: 1.8, runSpeed: 5.5, eye: 1.5, grazes: true, food: 'pomme', safeFall: 4 },
  ane: { hp: 18, width: 1.2, height: 1.4, speed: 1.5, runSpeed: 4.4, eye: 1.3, grazes: true, food: 'carotte' },
  // Mule : née d'un cheval et d'une ânesse (ou l'inverse), stérile ; se selle et se monte.
  mule: { hp: 20, width: 1.25, height: 1.5, speed: 1.6, runSpeed: 5.0, eye: 1.4, grazes: true, safeFall: 4, hybrid: true },
  chat: { hp: 10, width: 0.5, height: 0.6, speed: 1.4, runSpeed: 4.6, eye: 0.45, shy: 4, food: 'morue_crue', safeFall: 8 },
  // Ocelot : chat sauvage de la jungle, très farouche ; nourri de poisson cru, il finit par faire confiance.
  ocelot: { hp: 10, width: 0.5, height: 0.6, speed: 1.5, runSpeed: 5.2, eye: 0.45, shy: 10, food: 'morue_crue', safeFall: 8, trusts: ['morue_crue', 'saumon_cru'] },
  panda: { hp: 20, width: 1.2, height: 1.2, speed: 0.8, runSpeed: 2.2, eye: 0.9, food: 'canne_a_sucre', babyChance: 0.2 },
  tatou: { hp: 12, width: 0.6, height: 0.5, speed: 1.0, runSpeed: 2.6, eye: 0.3, shy: 6, food: 'oeil_araignee' },
  dromadaire: { hp: 32, width: 1.6, height: 2.3, speed: 1.3, runSpeed: 3.6, eye: 2.1, food: 'cactus', safeFall: 4 },
  lama: { hp: 20, width: 0.9, height: 1.9, speed: 1.3, runSpeed: 3.6, eye: 1.8, food: 'botte_foin', safeFall: 4 },
  grenouille: { hp: 8, width: 0.5, height: 0.4, speed: 0.9, runSpeed: 2.4, eye: 0.3, hops: true, amphibious: true, swimSpeed: 2.0, food: 'boule_slime', safeFall: 6 },
  // Têtard : larve de grenouille, ne vit que dans l'eau ; se métamorphose en grenouille au bout de 20 minutes.
  tetard: { hp: 6, width: 0.3, height: 0.25, speed: 0.9, runSpeed: 2.2, eye: 0.1, swims: true, category: 'water', metamorph: 'grenouille', grows: 'boule_slime' },
  abeille: {
    hp: 10, width: 0.4, height: 0.4, speed: 1.0, runSpeed: 2.6, eye: 0.25, flutters: true, flutterChance: 0.08,
    flySpeed: 2.4, slowFall: true, safeFall: Infinity, food: 'coquelicot',
  },
  // --- Aquatiques et ambiantes ----------------------------------------------------------------
  poisson: { hp: 3, width: 0.4, height: 0.3, speed: 1.2, runSpeed: 3.2, eye: 0.15, swims: true, category: 'water' },
  saumon: { hp: 3, width: 0.45, height: 0.35, speed: 1.4, runSpeed: 3.6, eye: 0.15, swims: true, category: 'water' },
  poisson_tropical: { hp: 3, width: 0.35, height: 0.32, speed: 1.1, runSpeed: 3.0, eye: 0.15, swims: true, category: 'water' },
  // Poisson-globe : se gonfle d'eau, hérissé d'épines, quand on l'approche ; son contact empoisonne.
  poisson_globe: { hp: 3, width: 0.45, height: 0.45, speed: 0.7, runSpeed: 1.6, eye: 0.2, swims: true, category: 'water', puffs: true, poisons: 6 },
  dauphin: { hp: 10, width: 0.9, height: 0.6, speed: 2.4, runSpeed: 5.0, eye: 0.4, swims: true, category: 'water' },
  axolotl: { hp: 14, width: 0.6, height: 0.4, speed: 1.0, runSpeed: 2.6, eye: 0.2, swims: true, category: 'water' },
  calmar: { hp: 10, width: 0.7, height: 0.7, speed: 0.8, runSpeed: 2.4, eye: 0.35, swims: true, category: 'water' },
  // Calmar luisant : ses taches brillent dans le noir des grottes inondées ; touché, il s'éteint un moment.
  calmar_luisant: { hp: 10, width: 0.7, height: 0.7, speed: 0.8, runSpeed: 2.4, eye: 0.35, swims: true, category: 'water', glows: true },
  // Faune marine : cétacés, poissons, invertébrés et animaux des rivages.
  beluga: { hp: 14, width: 1.0, height: 0.75, speed: 1.8, runSpeed: 4.0, eye: 0.45, swims: true, category: 'water' },
  orque: { hp: 30, width: 1.3, height: 1.0, speed: 2.0, runSpeed: 4.8, eye: 0.6, swims: true, category: 'water' },
  baleine: { hp: 80, width: 2.2, height: 1.6, speed: 1.2, runSpeed: 2.6, eye: 0.9, swims: true, category: 'water', knockbackResist: 0.8 },
  requin: {
    hp: 20, width: 1.0, height: 0.7, speed: 1.6, runSpeed: 4.4, eye: 0.4, swims: true, category: 'water',
    lurks: true, melee: 5, attackInterval: 1.2,
  },
  raie: { hp: 16, width: 1.4, height: 0.3, speed: 1.3, runSpeed: 3.4, eye: 0.2, swims: true, category: 'water' },
  // Méduse : elle dérive au gré du courant et pique (poison) le nageur qui la frôle.
  meduse: {
    hp: 4, width: 0.6, height: 0.8, speed: 0.4, runSpeed: 0.9, eye: 0.5, swims: true, category: 'water',
    stings: true, melee: 1, poisons: 4, attackInterval: 1.5,
  },
  pieuvre: { hp: 10, width: 0.7, height: 0.6, speed: 0.9, runSpeed: 2.8, eye: 0.45, swims: true, category: 'water' },
  hippocampe: { hp: 3, width: 0.3, height: 0.55, speed: 0.5, runSpeed: 1.4, eye: 0.45, swims: true, category: 'water' },
  crabe: { hp: 6, width: 0.6, height: 0.35, speed: 0.9, runSpeed: 2.4, eye: 0.3, amphibious: true, swimSpeed: 1.2, shy: 4, safeFall: 5 },
  phoque: {
    hp: 12, width: 0.9, height: 0.6, speed: 0.6, runSpeed: 1.6, eye: 0.45, amphibious: true, swimSpeed: 3.0,
    food: 'morue_crue', babyChance: 0.15,
  },
  chauve_souris: { hp: 6, width: 0.4, height: 0.5, speed: 2.2, runSpeed: 3.5, eye: 0.3, flies: true, flySpeed: 2.6, category: 'ambient' },
  // --- Neutres ---------------------------------------------------------------------------------
  loup: {
    hp: 8, tamedHp: 40, width: 0.6, height: 0.85, speed: 1.5, runSpeed: 4.6, eye: 0.7,
    neutral: true, melee: 4, attackInterval: 1.0, pack: true, tameFood: 'os',
  },
  ours_polaire: {
    hp: 30, width: 1.2, height: 1.4, speed: 1.2, runSpeed: 3.8, eye: 1.2,
    neutral: true, melee: 6, attackInterval: 1.2, guardsYoung: true, babyChance: 0.35,
  },
  // --- Hostiles --------------------------------------------------------------------------------
  zombie: {
    hp: 20, width: 0.6, height: 1.9, hostile: true, speed: 1.2, runSpeed: 3.5, eye: 1.65, burns: true,
    melee: 3, attackInterval: 1.0,
  },
  squelette: {
    hp: 20, width: 0.6, height: 1.9, hostile: true, speed: 1.2, runSpeed: 3.2, eye: 1.65, burns: true,
    ranged: true, attackInterval: 1.8,
  },
  araignee: {
    hp: 16, width: 1.2, height: 0.9, hostile: true, dayNeutral: true, speed: 1.6, runSpeed: 4.2, eye: 0.6,
    melee: 2, attackInterval: 1.0, climbs: true, leaps: true, safeFall: 12,
  },
  rampeur: {
    hp: 20, width: 0.6, height: 1.6, hostile: true, speed: 1.2, runSpeed: 3.2, eye: 1.3,
    explodes: true, fuse: 1.5, power: 3,
  },
  slime: {
    hp: 16, width: 2.0, height: 2.0, hostile: true, speed: 1.4, runSpeed: 2.6, eye: 1.2,
    hops: true, slime: true, melee: 4, attackInterval: 0.8, safeFall: Infinity,
  },
  // --- Créatures inventées (chantier « créatures ») -----------------------------------------------
  // Sentinelle de pierre : gardienne des villages, lente et lourde ; elle frappe les hostiles proches et
  // se défend si on la frappe. Bonhomme de givre : garde des terres enneigées qui lance des boules de neige.
  sentinelle: {
    hp: 60, width: 1.2, height: 2.6, speed: 0.9, runSpeed: 2.4, eye: 2.25, guard: 16, neutral: true,
    melee: 10, attackInterval: 1.4, safeFall: Infinity, knockbackResist: 0.8,
  },
  bonhomme_givre: {
    hp: 8, width: 0.6, height: 1.8, speed: 0.9, runSpeed: 2.0, eye: 1.5, guard: 12, ranged: true,
    projectile: 'boulette', attackInterval: 1.2,
  },
  // Rôdeur d'ombre : grande silhouette encapuchonnée de la nuit ; neutre, il se téléporte quand on le
  // blesse (ou quand il tombe à l'eau) et déplace parfois un bloc de terre ou de sable.
  rodeur: {
    hp: 40, width: 0.6, height: 2.9, speed: 1.3, runSpeed: 4.6, eye: 2.6, category: 'hostile', neutral: true,
    melee: 7, attackInterval: 1.0, teleports: true, movesBlocks: true,
  },
  // Engoulevent de nuit : oiseau nocturne qui tourne haut au-dessus du joueur puis pique sur lui.
  engoulevent: {
    hp: 20, width: 0.9, height: 0.5, hostile: true, speed: 1.4, runSpeed: 3.0, eye: 0.3, swoops: true,
    flySpeed: 6.5, melee: 4, attackInterval: 1.0, safeFall: Infinity,
  },
  // Herboriste : ermite des marais qui lance des fioles empoisonnées.
  herboriste: {
    hp: 26, width: 0.6, height: 1.95, hostile: true, speed: 1.1, runSpeed: 3.0, eye: 1.62, ranged: true,
    projectile: 'boulette', poisons: 5, attackInterval: 2.4,
  },
  // Baudroie des abysses : poisson-lanterne des fonds marins qui mord le nageur.
  baudroie: {
    hp: 24, width: 0.9, height: 0.7, speed: 1.0, runSpeed: 3.6, eye: 0.4, swims: true, category: 'water',
    lurks: true, melee: 4, attackInterval: 1.2,
  },
  // Variantes de biome des morts-vivants.
  momie: {
    hp: 20, width: 0.6, height: 1.9, hostile: true, speed: 1.2, runSpeed: 3.5, eye: 1.65,
    melee: 3, attackInterval: 1.0, hungers: 6,
  },
  noye: {
    hp: 20, width: 0.6, height: 1.9, hostile: true, speed: 1.2, runSpeed: 3.5, eye: 1.65, burns: true,
    melee: 3, attackInterval: 1.0, amphibious: true, swimSpeed: 2.4,
  },
  squelette_givre: {
    hp: 20, width: 0.6, height: 1.9, hostile: true, speed: 1.2, runSpeed: 3.2, eye: 1.65, burns: true,
    ranged: true, attackInterval: 1.8, chills: 4,
  },
  // --- Lot 6b : morts-vivants et variantes ------------------------------------------------------------
  // Chevaux morts-vivants : paisibles, ils sortent de terre la nuit dans les grandes étendues ; on peut les
  // seller et les monter (`undead` : le soleil ne les brûle pas, mais ils ne se nourrissent ni ne se reproduisent).
  cheval_zombie: {
    hp: 15, width: 1.3, height: 1.6, speed: 1.5, runSpeed: 4.6, eye: 1.5, category: 'hostile', undead: true, safeFall: 4,
  },
  cheval_squelette: {
    hp: 15, width: 1.3, height: 1.6, speed: 1.7, runSpeed: 5.2, eye: 1.5, category: 'hostile', undead: true, safeFall: 6,
    amphibious: true, swimSpeed: 3.2,
  },
  // Villageois zombie : garde son métier ; affaibli (potion de faiblesse) puis nourri d'une pomme dorée, il guérit.
  villageois_zombie: {
    hp: 20, width: 0.6, height: 1.9, hostile: true, speed: 1.1, runSpeed: 3.2, eye: 1.62, burns: true, undead: true,
    melee: 3, attackInterval: 1.0, curable: 'villageois',
  },
  // Araignée venimeuse : petite araignée bleu nuit des galeries de mines, sa morsure empoisonne.
  araignee_venimeuse: {
    hp: 12, width: 0.7, height: 0.5, hostile: true, dayNeutral: true, speed: 1.8, runSpeed: 4.6, eye: 0.35,
    melee: 2, attackInterval: 1.0, climbs: true, leaps: true, safeFall: 12, poisons: 7, modelScale: 0.62,
  },
  // Lépisme : insecte argenté qui se cache dans la roche infestée ; blessé, il réveille ses voisins.
  lepisme: {
    hp: 8, width: 0.4, height: 0.3, hostile: true, speed: 1.6, runSpeed: 4.0, eye: 0.15, melee: 1, attackInterval: 0.8,
    swarms: true,
  },
  // Squelettes de biome : celui des marais, couvert de mousse et de champignons, tire des flèches
  // empoisonnées ; celui des sables, blanchi et craquelé par le soleil, tire des flèches qui affaiblissent.
  squelette_marais: {
    hp: 16, width: 0.6, height: 1.9, hostile: true, speed: 1.2, runSpeed: 3.2, eye: 1.65, burns: true,
    ranged: true, attackInterval: 2.0, poisons: 4,
  },
  squelette_sables: {
    hp: 16, width: 0.6, height: 1.9, hostile: true, speed: 1.2, runSpeed: 3.2, eye: 1.65,
    ranged: true, attackInterval: 2.0, weakens: 8,
  },
  // Dromadaire momie : monture morte-vivante du désert, sortie des sables la nuit ; se selle et se monte.
  dromadaire_momie: {
    hp: 32, width: 1.6, height: 2.3, speed: 1.2, runSpeed: 3.4, eye: 2.1, category: 'hostile', undead: true, safeFall: 4,
  },
  // --- Lot 6c : bandes de pillards, esprits, monstres marins ----------------------------------------------
  // Pourfendeur : bandit à la hache, rapide et brutal. Conjureur : sorcier des forêts sombres, il fait
  // surgir des crocs du sol et invoque des tourmentins (petits esprits ailés qui s'éteignent au bout d'un
  // moment). Saccageur : énorme bête de guerre qui charge, rugit et piétine les feuillages et les cultures.
  pourfendeur: {
    hp: 24, width: 0.6, height: 1.95, hostile: true, speed: 1.3, runSpeed: 4.0, eye: 1.62, melee: 7, attackInterval: 1.0,
  },
  conjureur: {
    hp: 24, width: 0.6, height: 1.95, hostile: true, speed: 1.1, runSpeed: 3.2, eye: 1.62, conjures: true, followRange: 20,
  },
  tourmentin: {
    hp: 14, width: 0.4, height: 0.8, hostile: true, speed: 2, runSpeed: 5, eye: 0.6, flies: true, vex: true, flySpeed: 7,
    melee: 4, attackInterval: 1.0, safeFall: Infinity, lifespan: [600, 1200], silent: true,
  },
  saccageur: {
    hp: 100, width: 1.9, height: 2.2, hostile: true, speed: 1.2, runSpeed: 3.6, eye: 1.8, melee: 12, attackInterval: 2.0,
    charges: true, roars: true, tramples: true, knockbackResist: 0.75, safeFall: 6,
  },
  // Veilleurs des abysses : poissons-forteresses hérissés d'épines, un seul grand œil ; ils fixent le
  // nageur et le frappent d'un rayon. Le grand veilleur, très rare, maudit les mineurs (fatigue).
  veilleur: {
    hp: 30, width: 0.85, height: 0.85, hostile: true, speed: 1.2, runSpeed: 3.2, eye: 0.45, swims: true, category: 'water',
    laser: 6, laserRange: 15,
  },
  grand_veilleur: {
    hp: 80, width: 2.0, height: 2.0, hostile: true, speed: 0.6, runSpeed: 1.2, eye: 1.0, swims: true, category: 'water',
    laser: 8, laserRange: 16, anchored: true, curses: true, modelScale: 2.35, persists: true, knockbackResist: 1,
  },
  // Nautiles : coquillage spiralé des mers chaudes ; nourri de poisson il se laisse apprivoiser, puis seller,
  // et sert de monture sous l'eau (le cavalier y respire ; ruée en courant). Le nautile zombie vit au fond.
  nautile: {
    hp: 15, width: 0.9, height: 0.9, speed: 1.2, runSpeed: 3.4, eye: 0.45, swims: true, category: 'water', shy: 4,
    trusts: ['morue_crue', 'saumon_cru', 'poisson_globe'], tameFirst: true, givesAir: true,
  },
  nautile_zombie: {
    hp: 15, width: 0.9, height: 0.9, speed: 1.1, runSpeed: 3.2, eye: 0.45, swims: true, category: 'water', undead: true,
    trusts: ['chair_putrefiee'], tameFirst: true, givesAir: true,
  },
  // Lot 6d. Guetteur des abîmes : colosse aveugle des grandes profondeurs ; il ne voit rien mais sent les
  // vibrations (pas, coups de pioche, projectiles). Assez dérangé, il charge, frappe très fort et, de loin,
  // lance une onde sonore qui traverse les murs.
  guetteur: {
    hp: 500, width: 0.9, height: 2.9, neutral: true, blind: true, speed: 0.9, runSpeed: 3.4, eye: 2.5, melee: 30,
    attackInterval: 1.4, knockbackResist: 1, fireImmune: true, followRange: 24, persists: true, sonic: 10, safeFall: Infinity,
  },
  // Bourrasque : esprit du vent fait de tiges et de tourbillons ; il bondit d'un coin à l'autre et lance des
  // charges de vent qui renversent tout autour du point d'impact.
  bourrasque: {
    hp: 30, width: 0.6, height: 1.8, hostile: true, speed: 1.2, runSpeed: 3.0, eye: 1.4, gusts: true,
    attackInterval: 2.5, safeFall: Infinity, fireImmune: true,
  },
  // Souche errante : tronc de chêne pâle qui marche la nuit, lié à un cœur sylvestre. Elle se fige quand on la
  // regarde, ne craint aucun coup ; casser son cœur la fait tomber en miettes.
  souche_errante: {
    hp: 1, width: 0.9, height: 2.7, hostile: true, speed: 1.0, runSpeed: 3.8, eye: 2.3, melee: 3, attackInterval: 1.2,
    stump: true, invulnerable: true, knockbackResist: 1, safeFall: Infinity,
  },
  // Mite d'ombre : minuscule vermine violette que le rôdeur d'ombre laisse parfois derrière lui en se déplaçant.
  mite_ombre: {
    hp: 8, width: 0.4, height: 0.3, hostile: true, speed: 1.6, runSpeed: 4.2, eye: 0.15, melee: 2, attackInterval: 0.8,
    lifespan: [2400, 2400],
  },
  // Clapet : créature-coquillage des cimes, accrochée à la roche ; elle s'entrouvre pour tirer des
  // projectiles à tête chercheuse qui font léviter, et se referme (presque invulnérable) quand on la frappe.
  clapet: {
    hp: 30, width: 1.0, height: 1.0, hostile: true, speed: 0, runSpeed: 0, eye: 0.5, shellMob: true, anchoredLand: true,
    knockbackResist: 1, attackInterval: 3, followRange: 16, safeFall: Infinity,
  },
  // Lot 6e. Nuageonnet : petit nuage vivant né d'un spectre desséché réhydraté ; il suit qui le nourrit de
  // boules de neige et devient, en grandissant, un nuageon.
  nuageonnet: {
    hp: 20, width: 0.95, height: 0.95, speed: 1.0, runSpeed: 2.2, eye: 0.6, cloud: true, flySpeed: 2.4,
    tempts: 'boule_neige', safeFall: Infinity, silentSteps: true,
  },
  // Nuageon : grand nuage paisible et joyeux ; harnaché, il emmène son cavalier dans les airs.
  nuageon: {
    hp: 20, width: 3.6, height: 3.6, speed: 1.0, runSpeed: 2.0, eye: 2.2, cloud: true, flySpeed: 1.8,
    tempts: 'boule_neige', safeFall: Infinity, knockbackResist: 0.6,
  },
  // Golem de cuivre : petit automate qu'on bâtit (citrouille sculptée sur un bloc de cuivre). Il porte les
  // objets des coffres de cuivre vers les coffres qui en contiennent déjà, s'oxyde avec le temps et finit en
  // statue si on ne le cire pas ; la hache le décape.
  golem_cuivre: {
    hp: 12, width: 0.5, height: 1.0, speed: 1.4, runSpeed: 2.2, eye: 0.8, copperGolem: true, safeFall: 6,
  },
  // Gélisoufre : cube de gelée soufrée des grottes ; il avale le bloc qu'on lui tend et en prend les
  // propriétés (glace : glisse, bois : se frappe comme un ballon, pierre : lourd, slime : rebondit, laine : flotte).
  gelisoufre: {
    hp: 12, width: 0.95, height: 0.95, speed: 1.1, runSpeed: 2.0, eye: 0.5, sulfur: true, safeFall: 10,
  },
  // Flétrisseur : boss à trois crânes, invoqué avec trois crânes de flétri sur un T de sable ou de terre des
  // âmes. Il se charge en bleu puis explose, vole, tire des crânes explosifs qui flétrissent ; à mi-vie, son
  // armure renvoie les flèches, il appelle des squelettes flétris et fonce sur sa cible.
  fletrisseur: {
    hp: 300, width: 0.95, height: 3.4, hostile: true, speed: 1.2, runSpeed: 3.0, eye: 2.9, wither: true, boss: true,
    persists: true, fireImmune: true, undead: true, flySpeed: 4.5, knockbackResist: 0.9, safeFall: Infinity,
    followRange: 40, xp: 50, attackInterval: 1.6, withers: 10,
  },
  // Brigand : bandit des grands chemins, armé d'un arc.
  brigand: {
    hp: 24, width: 0.6, height: 1.9, hostile: true, speed: 1.3, runSpeed: 3.4, eye: 1.62, ranged: true,
    attackInterval: 1.6,
  },
  // Lucine : luciole géante et paisible ; elle rapporte au joueur les objets pareils à celui qu'il tient.
  lucine: {
    hp: 10, width: 0.4, height: 0.4, speed: 1.0, runSpeed: 2.6, eye: 0.2, collects: true, flySpeed: 3.6,
    slowFall: true, safeFall: Infinity, silent: true,
  },
  // Fouisseur : gros herbivore au long museau qui déterre des graines.
  fouisseur: {
    hp: 28, width: 1.4, height: 1.5, speed: 0.8, runSpeed: 2.0, eye: 1.2, food: 'graines_citrouille', digs: true,
    babyChance: 0.15,
  },
  // --- Fournaise -------------------------------------------------------------------------------
  groinard: {
    hp: 16, width: 0.6, height: 1.95, speed: 1.2, runSpeed: 3.6, eye: 1.7, nether: true, category: 'hostile',
    neutral: true, piglin: true, melee: 5, attackInterval: 1.0, pack: true, blockLightMax: 11, zombifiesTo: 'groinard_zombifie',
  },
  groinard_zombifie: {
    hp: 20, width: 0.6, height: 1.95, speed: 1.0, runSpeed: 3.4, eye: 1.7, nether: true, fireImmune: true,
    category: 'hostile', neutral: true, pack: true, melee: 5, attackInterval: 1.0, blockLightMax: 11,
  },
  sanglier_ardent: {
    hp: 40, width: 1.3, height: 1.4, hostile: true, speed: 1.2, runSpeed: 3.8, eye: 1.0, nether: true,
    melee: 6, attackInterval: 1.5, charges: true, food: 'champignon_carmin', babyChance: 0.2, avoids: 'champylium_biscornu',
    blockLightMax: 11, zombifiesTo: 'sanglier_zombifie',
  },
  flambeur: {
    hp: 20, width: 0.7, height: 1.8, hostile: true, speed: 1.0, runSpeed: 2.6, eye: 1.5, nether: true, fireImmune: true,
    hovers: true, flySpeed: 2.4, attackInterval: 3.5, safeFall: Infinity,
  },
  squelette_fletri: {
    hp: 20, width: 0.7, height: 2.4, hostile: true, speed: 1.3, runSpeed: 3.6, eye: 2.1, nether: true, fireImmune: true,
    melee: 8, attackInterval: 1.0, withers: 10, blockLightMax: 11,
  },
  cube_magma: {
    hp: 16, width: 2.0, height: 2.0, hostile: true, speed: 1.4, runSpeed: 2.8, eye: 1.2, nether: true, fireImmune: true,
    hops: true, slime: true, magma: true, melee: 6, attackInterval: 0.8, safeFall: Infinity,
  },
  spectre: {
    hp: 10, width: 3.6, height: 3.6, hostile: true, speed: 1.0, runSpeed: 2.0, eye: 2.0, nether: true, fireImmune: true,
    ghast: true, flySpeed: 1.6, attackInterval: 3.0, safeFall: Infinity, blockLightMax: 11, followRange: 48,
  },
  // Sanglier zombifié : sanglier ardent pourri hors de la Fournaise ; il charge tout ce qui bouge.
  sanglier_zombifie: {
    hp: 40, width: 1.3, height: 1.4, hostile: true, speed: 1.1, runSpeed: 3.6, eye: 1.0, fireImmune: true, undead: true,
    melee: 6, attackInterval: 1.5, charges: true, blockLightMax: 11, young: true,
  },
  // Groinard barbare : garde des bastions, en cuir noir et or, hache dorée ; il n'accepte aucun troc.
  groinard_barbare: {
    hp: 50, width: 0.6, height: 1.95, hostile: true, speed: 1.2, runSpeed: 3.8, eye: 1.7, nether: true,
    melee: 9, attackInterval: 1.2, blockLightMax: 11, knockbackResist: 0.3,
  },
  arpenteur: {
    hp: 20, width: 0.9, height: 1.7, speed: 1.3, runSpeed: 3.0, eye: 1.5, nether: true, fireImmune: true,
    lavaWalker: true, food: 'champignon_biscornu', babyChance: 0.15, safeFall: 6,
  },
  // --- Ελίζ -----------------------------------------------------------------------------------
  juge: {
    hp: 20, width: 0.6, height: 1.95, speed: 0.9, runSpeed: 3.0, eye: 1.62, elise: true,
    neutral: true, melee: 4, attackInterval: 1.2, judge: true,
  },
  avocat: { hp: 16, width: 0.6, height: 1.9, speed: 1.1, runSpeed: 3.2, eye: 1.6, elise: true, counsel: true },
  greffier: { hp: 14, width: 0.6, height: 1.85, speed: 1.0, runSpeed: 2.9, eye: 1.56, elise: true, carries: true },
  gendarme: {
    hp: 26, width: 0.6, height: 1.95, speed: 1.1, runSpeed: 3.8, eye: 1.62, elise: true,
    neutral: true, guard: 14, melee: 5, attackInterval: 1.0,
  },
  agent_antiterroriste: {
    hp: 40, width: 0.65, height: 1.95, speed: 1.2, runSpeed: 4.3, eye: 1.62, elise: true,
    neutral: true, guard: 20, patrols: true, melee: 8, attackInterval: 0.9,
  },
  citoyen: { hp: 16, width: 0.6, height: 1.85, speed: 1.0, runSpeed: 3.2, eye: 1.56, elise: true },
  vice_de_procedure: {
    hp: 8, width: 0.8, height: 1.0, hostile: true, speed: 1.0, runSpeed: 2.6, eye: 0.7, elise: true,
    paper: true, flySpeed: 2.8, attackInterval: 2.2, safeFall: Infinity,
  },
  pile_de_dossiers: {
    hp: 30, width: 0.9, height: 1.9, hostile: true, speed: 0.9, runSpeed: 3.0, eye: 1.55, elise: true,
    melee: 5, attackInterval: 1.4, charges: true, shoves: true,
  },
  // Défis d'Ελίζ : jamais d'apparition naturelle (mandat du juge, Recueil du droit à la barre du tribunal).
  prevenu_en_fuite: {
    hp: 24, width: 0.6, height: 1.85, speed: 1.2, runSpeed: 5.0, eye: 1.56, elise: true,
    fugitive: true, shy: 18, persists: true, xp: 12,
  },
  grand_contentieux: {
    hp: 260, width: 1.9, height: 4.1, hostile: true, speed: 1.0, runSpeed: 2.8, eye: 3.4, elise: true,
    boss: true, persists: true, model: 'pile_de_dossiers', modelScale: 2.15, knockbackResist: 0.85,
    melee: 9, attackInterval: 1.5, charges: true, shoves: true, followRange: 40, xp: 150, safeFall: 12,
  },
  // --- Ιωάννα -----------------------------------------------------------------------------------
  // Dimension des neuf biomes (src/world/IoannaGenerator.js) : chaque biome a ses créatures, gentilles
  // ou non, avec des références cachées à la chanteuse. `ioanna` : n'apparaissent que là-bas.
  //   exLover     ancien amour : clic droit, il remercie (« thank u, next ») et laisse un souvenir
  //   memory      Clémentine : clic droit, elle confie un fragment de souvenir
  //   nonna       la grand-mère : clic droit, elle nourrit le joueur (une fois par jour)
  //   bubble      bulle de Glinda : clic droit, elle éclate et fait flotter le joueur (Plume)
  //   erases      effaceur : chaque coup efface des souvenirs (points d'expérience)
  //   projectile  projectile tiré par un volant (paper) ou un tireur (ranged) : 'larme', 'note', 'petite'…
  //   diva        Grande Diva (boss) : note sifflée, volées de croches, renforts des neuf biomes
  toulouse: { hp: 10, width: 0.45, height: 0.6, speed: 1.2, runSpeed: 3.6, eye: 0.48, ioanna: true, food: 'os', babyChance: 0.2 },
  myron: { hp: 10, width: 0.45, height: 0.55, speed: 1.1, runSpeed: 3.4, eye: 0.44, ioanna: true, food: 'os', babyChance: 0.2 },
  cochonnet_smallz: { hp: 8, width: 0.5, height: 0.45, speed: 0.9, runSpeed: 2.8, eye: 0.33, ioanna: true, food: 'carotte', babyChance: 0.3 },
  chat_velours: { hp: 10, width: 0.4, height: 0.55, speed: 1.1, runSpeed: 3.8, eye: 0.44, ioanna: true, food: 'morue_crue', shy: 5 },
  lapin_bunny_hop: { hp: 4, width: 0.4, height: 0.5, speed: 1.4, runSpeed: 3.8, eye: 0.38, ioanna: true, hops: true, food: 'carotte' },
  phalene_rose: {
    hp: 2, width: 0.4, height: 0.3, speed: 1.0, runSpeed: 2.0, eye: 0.15, ioanna: true, flutters: true,
    flutterChance: 0.05, silent: true, safeFall: Infinity,
  },
  bulle_glinda: { hp: 6, width: 0.9, height: 0.9, speed: 0.7, runSpeed: 1.4, eye: 0.45, ioanna: true, flies: true, safeFall: Infinity, bubble: true },
  ancien_amour: { hp: 20, width: 0.6, height: 1.9, speed: 1.0, runSpeed: 3.0, eye: 1.6, ioanna: true, exLover: true },
  clementine: { hp: 20, width: 0.6, height: 1.85, speed: 1.0, runSpeed: 3.0, eye: 1.56, ioanna: true, memory: true },
  nonna: { hp: 16, width: 0.6, height: 1.72, speed: 0.7, runSpeed: 2.0, eye: 1.45, ioanna: true, nonna: true },
  garde_du_cabinet: {
    hp: 30, width: 0.6, height: 1.95, speed: 1.1, runSpeed: 4.0, eye: 1.62, ioanna: true,
    neutral: true, guard: 16, melee: 6, attackInterval: 1.0,
  },
  lapin_masque: {
    hp: 22, width: 0.6, height: 2.1, speed: 1.3, runSpeed: 4.6, eye: 1.62, ioanna: true, hostile: true,
    melee: 4, attackInterval: 0.9, xp: 8,
  },
  livre_rancunier: {
    hp: 10, width: 0.8, height: 0.7, speed: 1.0, runSpeed: 2.6, eye: 0.4, ioanna: true, hostile: true,
    paper: true, projectile: 'boulette', flySpeed: 3.0, attackInterval: 2.0, safeFall: Infinity, xp: 6,
  },
  nuage_en_pleurs: {
    hp: 14, width: 1.2, height: 0.9, speed: 0.8, runSpeed: 2.0, eye: 0.5, ioanna: true, hostile: true,
    paper: true, projectile: 'larme', flySpeed: 2.2, attackInterval: 1.5, safeFall: Infinity, xp: 6,
  },
  disque_raye: {
    hp: 16, width: 0.9, height: 1.0, speed: 1.3, runSpeed: 5.0, eye: 0.6, ioanna: true, hostile: true,
    melee: 4, attackInterval: 1.1, xp: 6,
  },
  comete_errante: {
    hp: 12, width: 0.8, height: 0.8, speed: 1.2, runSpeed: 3.0, eye: 0.4, ioanna: true, hostile: true, fireImmune: true,
    paper: true, projectile: 'petite', flySpeed: 3.4, attackInterval: 2.4, safeFall: Infinity, xp: 7,
  },
  effaceur_lacuna: {
    hp: 24, width: 0.6, height: 1.95, speed: 1.0, runSpeed: 3.6, eye: 1.62, ioanna: true, hostile: true,
    melee: 3, attackInterval: 1.0, erases: 10, xp: 8,
  },
  singe_aile: {
    hp: 14, width: 0.7, height: 1.0, speed: 1.4, runSpeed: 3.0, eye: 0.8, ioanna: true, hostile: true,
    swoops: true, flySpeed: 6.5, melee: 4, attackInterval: 1.1, safeFall: Infinity, followRange: 40, xp: 7,
  },
  epine_froide: {
    hp: 28, width: 0.9, height: 0.85, speed: 0.7, runSpeed: 2.4, eye: 0.5, ioanna: true, hostile: true,
    melee: 5, attackInterval: 1.3, knockbackResist: 0.5, xp: 8,
  },
  // Grande Diva : jamais d'apparition naturelle (les neuf clés sur les socles de la Scène).
  grande_diva: {
    hp: 420, width: 1.3, height: 5.0, speed: 1.0, runSpeed: 2.8, eye: 4.4, ioanna: true, hostile: true,
    boss: true, diva: true, persists: true, modelScale: 2.55, knockbackResist: 0.9, melee: 8, attackInterval: 1.4,
    followRange: 48, xp: 260, safeFall: Infinity, fireImmune: true,
  },
  // --- Άβυσσος : les abysses (src/world/AbyssGenerator.js, IA dans ai-abysses.js) ------------------
  // `abysses` : n'apparaissent que là-bas. Toutes nagent (le monde est entièrement sous l'eau).
  // Traqueur : il suit le joueur dans le noir, toujours dans son dos ; regardé, il recule et s'efface.
  traqueur: {
    hp: 36, width: 1.1, height: 0.9, speed: 1.6, runSpeed: 7.0, eye: 0.5, swims: true, category: 'water', hostile: true,
    abysses: true, stalker: true, melee: 7, attackInterval: 1.6, followRange: 40, xp: 12,
  },
  // Méduse royale : immense cloche lumineuse qui dérive en pulsant ; ses filaments piquent et empoisonnent.
  meduse_royale: {
    hp: 14, width: 1.3, height: 1.9, speed: 0.35, runSpeed: 0.8, eye: 1.2, swims: true, category: 'water',
    abysses: true, royalJelly: true, melee: 2, poisons: 4, attackInterval: 1.5,
  },
  // Colosse : monstre gigantesque endormi au fond ; on le réveille en l'approchant de trop près ou en le frappant.
  colosse: {
    hp: 220, width: 3.6, height: 2.6, speed: 0.9, runSpeed: 3.2, eye: 1.6, swims: true, category: 'water', hostile: true,
    abysses: true, colossus: true, melee: 14, attackInterval: 2.2, knockbackResist: 0.95, persists: true, xp: 60, modelScale: 2,
  },
  // Sirène déchue : son chant attire le nageur vers les ruines piégées, puis elle montre son vrai visage.
  sirene_dechue: {
    hp: 26, width: 0.7, height: 1.9, speed: 1.4, runSpeed: 3.6, eye: 1.6, swims: true, category: 'water', hostile: true,
    abysses: true, siren: true, melee: 5, attackInterval: 1.2, xp: 16,
  },
  // Le Léviathan : jamais d'apparition naturelle (Conque du Léviathan sur l'autel de la Fosse).
  leviathan: {
    hp: 640, width: 3.2, height: 2.6, speed: 3.0, runSpeed: 9.0, eye: 1.4, swims: true, category: 'water', hostile: true,
    abysses: true, boss: true, leviathan: true, persists: true, knockbackResist: 1, melee: 12, attackInterval: 1.4,
    followRange: 96, xp: 400, modelScale: 2.4,
  },
  // --- Dragons (dimension à venir) ---------------------------------------------------------------
  // Dragon de braise : il plane à quelques blocs du sol et crache des rafales de boules de feu.
  dragon_braise: {
    hp: 60, width: 1.4, height: 1.5, hostile: true, speed: 1.2, runSpeed: 3.0, eye: 1.3, dragon: true, fireImmune: true,
    hovers: true, flySpeed: 3.0, attackInterval: 3.0, safeFall: Infinity, followRange: 40,
  },
  // Dragon de givre : lourd marcheur des glaces ; ses morsures glacées ralentissent (effet Lenteur).
  dragon_givre: {
    hp: 70, width: 1.6, height: 1.8, hostile: true, speed: 1.1, runSpeed: 3.4, eye: 1.6, dragon: true,
    melee: 7, attackInterval: 1.3, chills: 6, knockbackResist: 0.5, safeFall: 8,
  },
  // Dragon des tempêtes : wyverne qui tourne haut dans le ciel puis pique sur sa proie.
  dragon_tempete: {
    hp: 50, width: 1.2, height: 1.0, hostile: true, speed: 1.4, runSpeed: 3.6, eye: 0.85, dragon: true,
    swoops: true, flySpeed: 7.5, melee: 6, attackInterval: 1.0, safeFall: Infinity, followRange: 48,
  },
  // Dragon d'obsidienne : colosse lent, ignifugé, qui charge tête baissée ; presque impossible à repousser.
  dragon_obsidienne: {
    hp: 120, width: 2.2, height: 2.4, hostile: true, speed: 0.9, runSpeed: 2.8, eye: 2.1, dragon: true, fireImmune: true,
    melee: 12, attackInterval: 1.8, charges: true, knockbackResist: 0.9, safeFall: Infinity,
  },
  // Dragon de jade : petit dragon vif qui bondit sur sa proie ; sa morsure empoisonne.
  dragon_jade: {
    hp: 34, width: 1.0, height: 1.0, hostile: true, speed: 1.6, runSpeed: 4.6, eye: 0.85, dragon: true,
    melee: 4, attackInterval: 0.9, poisons: 5, leaps: true, safeFall: 10,
  },
};

for (const [type, s] of Object.entries(SPECIES)) {
  s.type = type;
  s.hostile = !!s.hostile;
  s.category ??= s.hostile ? 'hostile' : 'passive';
}

/** Tailles du slime : 4 (gros), 2 (moyen), 1 (petit). PV 16 / 4 / 1 (§8.3), dégâts 4 / 2 / 0. */
export const SLIME_SIZES = {
  4: { hp: 16, width: 2.0, height: 2.0, eye: 1.2, melee: 4 },
  2: { hp: 4, width: 1.0, height: 1.0, eye: 0.6, melee: 2 },
  1: { hp: 1, width: 0.5, height: 0.5, eye: 0.3, melee: 0 },
};

/** Tailles du cube de magma : mêmes boîtes que le slime, plus coriace et plus dangereux. */
export const MAGMA_SIZES = {
  4: { hp: 16, width: 2.0, height: 2.0, eye: 1.2, melee: 6 },
  2: { hp: 4, width: 1.0, height: 1.0, eye: 0.6, melee: 4 },
  1: { hp: 1, width: 0.5, height: 0.5, eye: 0.3, melee: 3 },
};

/** Table des tailles d'une espèce qui se divise (slime, cube de magma), ou null. */
export function sizesOf(type) {
  return type === 'cube_magma' ? MAGMA_SIZES : SPECIES[type]?.slime ? SLIME_SIZES : null;
}

/** Robes tirées à l'apparition. Mouton : surtout blanc, parfois gris / noir / marron, rose très rare. */
export const SHEEP_COLORS = [
  ['blanche', 0.8], ['gris_clair', 0.05], ['grise', 0.05], ['noire', 0.05], ['marron', 0.04], ['rose', 0.01],
];
/** Robes de climat (vache, cochon, poule) : tirées d'après le biome, jamais au hasard. */
const CLIMATE = [['tempere', 1], ['froid', 0], ['chaud', 0]];
export const CLIMATE_TYPES = ['vache', 'cochon', 'poulet'];
const COLD_BIOMES = /gele|enneig|taiga|pics|montagnes|alpine|neige/;
const WARM_BIOMES = /desert|savane|badlands|jungle/;
/** Climat d'un biome : 'froid', 'chaud' ou 'tempere'. */
export const climateOf = (biome = '') => (COLD_BIOMES.test(biome) ? 'froid' : WARM_BIOMES.test(biome) ? 'chaud' : 'tempere');

export const VARIANTS = {
  vache: CLIMATE, cochon: CLIMATE, poulet: CLIMATE,
  vache_champignon: [['rouge', 0.92], ['brune', 0.08]],
  // Huit poissons des récifs, chacun avec ses vraies couleurs.
  poisson_tropical: [['clown', 0.16], ['chirurgien', 0.14], ['papillon', 0.13], ['demoiselle', 0.14], ['mandarin', 0.08],
    ['ange', 0.12], ['idole', 0.1], ['perroquet', 0.13]],
  mouton: SHEEP_COLORS,
  lapin: [['brun', 0.4], ['creme', 0.15], ['gris', 0.2], ['noir', 0.1], ['pie', 0.1], ['blanc', 0.05]],
  perroquet: [['rouge', 0.3], ['bleu', 0.25], ['vert', 0.25], ['jaune', 0.2]],
  canard: [['colvert', 0.45], ['cane', 0.45], ['blanc', 0.1]],
  papillon: [['monarque', 0.3], ['azur', 0.25], ['citron', 0.25], ['nacre', 0.2]],
  // Slimes en brioches vapeur kawaii : cinq pâtes pastel et une rare arc-en-ciel.
  slime: [['menthe', 0.19], ['ciel', 0.19], ['lilas', 0.19], ['rose', 0.19], ['fraise', 0.19], ['arc_en_ciel', 0.05]],
  cheval: [['bai', 0.3], ['alezan', 0.25], ['gris', 0.2], ['noir', 0.15], ['blanc', 0.1]],
  chat: [['tigre', 0.4], ['roux', 0.25], ['noir', 0.2], ['siamois', 0.15]],
  lama: [['creme', 0.35], ['brun', 0.3], ['blanc', 0.2], ['gris', 0.15]],
  lama_marchand: [['creme', 0.35], ['brun', 0.3], ['blanc', 0.2], ['gris', 0.15]],
  marchand_ambulant: [['marchand', 1]],
  villageois_zombie: [['fermier', 0.2], ['forgeron', 0.07], ['erudit', 0.07], ['armurier', 0.07], ['boucher', 0.07], ['cartographe', 0.06],
    ['pretre', 0.06], ['pecheur', 0.08], ['flechier', 0.07], ['tanneur', 0.07], ['macon', 0.06], ['berger', 0.06], ['outilleur', 0.06]],
  grenouille: [['vert', 0.5], ['brun', 0.3], ['gris', 0.2]],
  hippocampe: [['jaune', 0.4], ['orange', 0.35], ['corail', 0.25]],
  axolotl: [['rose', 0.4], ['sauvage', 0.3], ['or', 0.25], ['bleu', 0.05]],
  // Métiers des villageois (forgeron : armes ; érudit : bibliothécaire).
  villageois: [['fermier', 0.16], ['forgeron', 0.07], ['erudit', 0.07], ['armurier', 0.07], ['boucher', 0.07], ['cartographe', 0.06],
    ['pretre', 0.06], ['pecheur', 0.08], ['flechier', 0.07], ['tanneur', 0.07], ['macon', 0.07], ['berger', 0.08], ['outilleur', 0.07]],
  // Foule d'Ελίζ : huit tenues (et autant d'allures).
  citoyen: [
    ['promeneuse', 0.14], ['etudiant', 0.14], ['joggeuse', 0.12], ['touriste', 0.12],
    ['cadre', 0.14], ['artiste', 0.1], ['retraite', 0.12], ['cycliste', 0.12],
  ],
};

/** Tire une robe pour l'espèce (ou null si elle n'en a qu'une). `biome` : lieu d'apparition. */
export function pickVariant(type, rng = Math.random, biome = '') {
  if (CLIMATE_TYPES.includes(type)) return climateOf(biome);
  if (type === 'lapin' && /enneig|gele|neige/.test(biome)) return 'blanc';
  if (type === 'lapin' && /desert|badlands/.test(biome)) return 'creme';
  const list = VARIANTS[type];
  if (!list) return null;
  let r = rng();
  for (const [name, w] of list) { if ((r -= w) < 0) return name; }
  return list[0][0];
}

/** Croisements entre espèces voisines : cheval × âne → mule (stérile). */
const HYBRIDS = { 'ane+cheval': 'mule' };
const pairKey = (a, b) => (a < b ? `${a}+${b}` : `${b}+${a}`);
/** Petit né de deux espèces différentes, ou null si elles ne se croisent pas. */
export const hybridOf = (a, b) => HYBRIDS[pairKey(a, b)] ?? null;
/** Deux créatures peuvent-elles s'accoupler ? Même espèce (sauf hybride stérile) ou croisement connu. */
export const canMate = (a, b) => (a === b ? !SPECIES[a]?.hybrid : !!hybridOf(a, b));

/** La robe est-elle connue pour cette espèce ? (sauvegardes) */
export function validVariant(type, variant) {
  return !!VARIANTS[type]?.some(([name]) => name === variant);
}

/** Clé de l'objet « laine » d'une couleur de mouton. */
export const woolItem = (color) => `laine_${color ?? 'blanche'}`;

export const GROW_TICKS = 20 * 60 * 20;      // un petit grandit en 20 minutes (§8.6)
export const BREED_COOLDOWN = 5 * 60 * 20;   // 5 minutes avant un nouvel accouplement
export const LOVE_TICKS = 30 * 20;           // durée de l'envie de se reproduire après avoir été nourrie

export const PASSIVE_TYPES = Object.keys(SPECIES).filter((t) => SPECIES[t].category === 'passive' && !SPECIES[t].neutral);
export const NEUTRAL_TYPES = Object.keys(SPECIES).filter((t) => SPECIES[t].neutral);
export const HOSTILE_TYPES = Object.keys(SPECIES).filter((t) => SPECIES[t].hostile);
export const ALL_TYPES = Object.keys(SPECIES);
/** Créatures de la Fournaise, d'Ελίζ, les dragons (dimension à venir), et celles de la surface. */
export const NETHER_TYPES = ALL_TYPES.filter((t) => SPECIES[t].nether);
export const ELISE_TYPES = ALL_TYPES.filter((t) => SPECIES[t].elise);
export const DRAGON_TYPES = ALL_TYPES.filter((t) => SPECIES[t].dragon);
export const IOANNA_TYPES = ALL_TYPES.filter((t) => SPECIES[t].ioanna);
export const ABYSS_TYPES = ALL_TYPES.filter((t) => SPECIES[t].abysses);
export const SURFACE_TYPES = ALL_TYPES.filter((t) => !SPECIES[t].nether && !SPECIES[t].elise && !SPECIES[t].dragon && !SPECIES[t].ioanna && !SPECIES[t].abysses);
/** Pièces d'armure en or : le groinard laisse en paix qui en porte au moins une. */
export const GOLD_ARMOR = new Set(['casque_or', 'plastron_or', 'jambieres_or', 'bottes_or']);

/** Le joueur porte-t-il au moins une pièce d'armure en or ? (`player.armor` : Inventory de 4 cases) */
export function wearsGold(player) {
  const armor = player?.armor;
  if (!armor) return false;
  const slots = armor.slots ?? (typeof armor.get === 'function' ? [0, 1, 2, 3].map((i) => armor.get(i)) : armor);
  if (!slots || typeof slots[Symbol.iterator] !== 'function') return false;
  for (const st of slots) if (st && GOLD_ARMOR.has(st.id)) return true;
  return false;
}
export const FOLLOW_RANGE = 35; // portée de suivi des hostiles (§8.6)
