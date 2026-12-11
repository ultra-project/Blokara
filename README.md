# Blokara

Jeu sandbox voxel (référence fonctionnelle : Minecraft Java 1.21, noms et contenus originaux) en JavaScript,
avec [Three.js](https://threejs.org/) et [Vite](https://vite.dev/). Le cahier des charges complet et la liste
des blocs sont la référence : ce dépôt avance jalon par jalon (§13.3).

## Jouer en ligne

**https://ultra-project.github.io/Blokara/** (aucune installation, les mondes sont sauvegardés dans le navigateur).

Le site est republié automatiquement (workflow `.github/workflows/pages.yml`) à chaque fusion sur la branche
principale, après les tests. Les paramètres d'URL ci-dessous marchent aussi en ligne, par exemple
`https://ultra-project.github.io/Blokara/?seed=1234`.

## Lancer


```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173.

| Paramètre d'URL | Effet |
| --- | --- |
| `?seed=1234` | Seed d'un nouveau monde (nombre ou texte) |
| `?world=nom` | Nom du monde sauvegardé (défaut : `monde`) |
| `?rd=12` | Distance de rendu en chunks, 2 à 32 (défaut : 8) |
| `?lang=en` | Langue (`fr` ou `en`, sinon celle du navigateur) |

## Petits PC : qualité qui s'adapte

**Options › Affichage › Qualité graphique** vaut « Auto » par défaut : au lancement, le jeu devine un niveau
d'après la carte graphique, le nombre de cœurs et la mémoire (un rendu logiciel, sans accélération matérielle,
part au plus bas et un message le signale). Ensuite, il mesure les images par seconde en jeu : sous 40 FPS il
baisse d'un cran, et après un long moment fluide il remonte ; un niveau qui a ramé deux fois n'est plus retenté.
Le niveau atteint est retenu pour la partie suivante. On peut aussi fixer un niveau à la main.

| Niveau | Résolution | Ombres | Halo | Nuages | Particules | Distance max |
| --- | --- | --- | --- | --- | --- | --- |
| Très basse | 60 % | non | non | non | 35 % | 4 chunks |
| Basse | 75 % | non | non | oui | 50 % | 6 chunks |
| Moyenne | 100 % | 1024, une image sur deux | oui | oui | 75 % | 8 chunks |
| Haute | jusqu'à 150 % (écrans haute densité) | 2048 | oui | oui | 100 % | 12 chunks |
| Ultra | jusqu'à 200 % | 2048 | oui | oui | 100 % | 32 chunks |

Autres gains : plus d'anticrénelage inutile sur le canevas, chunks posés dans la scène au fil des images (un
budget de quelques ms) au lieu d'une rafale qui fige l'image, minicarte redessinée moins souvent sur les petits
niveaux. F3 affiche le niveau en cours. Code : `src/render/Quality.js` ; tests : `tests/quality.test.js`.

Tests unitaires :

```bash
npm test
```

## Sauvegarder ses parties dans un fichier

**Options › Sauvegarde › Créer un fichier…** : on choisit où l'enregistrer sur son disque (par exemple
`Documents/blokara.blokara`, une clé USB ou un dossier synchronisé). Toutes les parties (mondes, dimensions,
statistiques et succès) sont alors réécrites **automatiquement** dans ce seul fichier : tout de suite à la pause,
en quittant ou en changeant de dimension, et au plus toutes les 20 s pendant qu'on joue. Au lancement suivant, le
fichier est relu **avant** le chargement du monde : un monde plus récent dans le fichier (joué sur un autre PC)
remplace celui du navigateur, et inversement le fichier reçoit les mondes plus récents du navigateur.

- « Ouvrir un fichier… » reprend un fichier `.blokara` déjà existant et continue de l'écrire.
- Chrome peut redemander l'autorisation au lancement : un bouton « Reprendre « blokara.blokara » » apparaît sur
  l'écran titre, et en choisissant « Autoriser à chaque visite » il ne revient plus.
- L'écriture directe dans un fichier marche avec Chrome, Edge et Opera ; ailleurs (Firefox, Safari), « Exporter » et
  « Importer… » font la même chose à la main.
- Format : en-tête `BLOKARA1`, puis JSON et chunks compressés en gzip. Code : `src/storage/SaveFile.js`,
  `src/storage/saveFormat.js` ; tests : `tests/fichier-sauvegarde.test.js`.

## Premiers pas

Au premier lancement, une petite carte à gauche de l'écran guide le joueur pas à pas : regarder autour de soi,
se déplacer, sauter, courir, casser un bloc, en poser un, ouvrir l'inventaire, changer de vue. Chaque étape passe
toute seule dès qu'elle est faite, et l'avancement est retenu (on reprend où on en était). « Passer le tutoriel »
l'arrête ; **Options › Partie › Tutoriel** permet de le revoir. Code : `src/ui/Tutorial.js`.

## Contrôles (§7.1)

Les touches du clavier se changent dans **Options › Contrôles** : clic sur une touche, puis appui sur la nouvelle
(Échap annule). Si la touche était déjà prise, les deux actions s'échangent. « Touches par défaut » remet tout comme
avant. Les réglages sont gardés dans le navigateur ; la liste des commandes (menu pause) suit les touches choisies.
Code : `src/input/keybinds.js`.

Touches par défaut (codes physiques : la même place sur un clavier AZERTY ou QWERTY) :

| Touche | Action |
| --- | --- |
| ZQSD (AZERTY) / WASD (QWERTY), ou flèches | Se déplacer |
| Espace | Sauter, nager vers le haut · double appui en Créatif : voler |
| Ctrl ou double appui avant | Sprinter |
| Maj | S'accroupir (ne tombe pas des bords) · descendre en vol |
| F5 | Changer de vue (première personne, de dos, de face) |
| Clic gauche (maintenu) | Casser (temps de minage en Survie) |
| Clic droit (maintenu) | Poser, en continu |
| Clic molette | Choisir le bloc visé |
| 1–9, molette | Barre d'action (non modifiables) |
| E | Inventaire (fabrication 2×2 ; en Créatif, tous les objets) |
| Clic droit sur établi / fourneau / coffre | L'ouvrir · avec de la nourriture, maintenir pour manger |
| A (AZERTY) / Q (QWERTY) | Jeter l'objet tenu (Ctrl : toute la pile) |
| T ou / | Commandes (`/aide`) |
| G | Basculer Survie / Créatif |
| F1 · F3 | Masquer l'interface · Écran de débogage |
| N | Accélérer le temps |
| Clic droit sur un lit (la nuit) · s'accroupir | Dormir · se relever |
| Échap | Pause (sauvegarde) · non modifiable |

## Interfaces (style « Verre givré »)

Toutes les interfaces partagent un même style : panneaux de verre blanc dépoli posés sur le monde, accent bleu,
polices Space Grotesk (titres) et Inter. Le code est dans `src/ui/` :

| Écran | Contenu |
| --- | --- |
| Écran titre (`Menus.js`) | Logo animé, phrase du jour, panorama du monde qui tourne, astuces, bouton Jouer avec progression |
| Mondes (`Menus.js`) | Liste des mondes sauvegardés (ouvrir, supprimer) et création : nom, seed, mode, difficulté |
| Options (`Options.js`) | Onglets Affichage, Interface (taille, boussole, coordonnées, FPS, langue), Contrôles (sensibilité, inversion Y, touches reconfigurables), Sons, Partie (difficulté, tutoriel) |
| Pause | Reprendre, options, commandes, statistiques, carnet de route (jour, heure, position, temps de jeu) |
| Statistiques (`Stats.js`) | Temps de jeu, distance, blocs cassés et posés, créatures, objets ramassés… par monde |
| HUD (`Hud.js`) | Horloge jour / nuit, boussole, titre du biome traversé, messages empilés, objets ramassés, vignette de santé basse |
| Créatif | Recherche toujours active, catégories en colonne (bois, fleurs, décoration…), récents, favoris, grille qui défile, fiche de l’objet (prendre ×1 / ×64), 1–9 en survol pour ranger dans la barre |
| Œufs d’apparition | Catégorie « Créatures » du Créatif : un œuf par créature (surface, Fournaise, Ελίζ). Clic droit sur un bloc : elle apparaît sur la face visée ; sur une créature de la même espèce : un petit |
| Inventaire, établi, fourneau, coffre | Même logique qu’avant, nouvel habillage |
| Mort | Cause, temps de survie, jour, position ; réapparaître ou revenir au menu |

## État par rapport au cahier des charges

**Jalon 0 – Prototype technique** : rendu de chunks, maillage avec culling et occlusion ambiante par sommet,
génération et maillage dans des Web Workers.

**Jalon 1 – Bac à sable** :

| Exigence | État |
| --- | --- |
| Génération par bruit + 5 biomes | ✅ Plaines, forêt, désert, plaines enneigées, montagnes (+ océan, plage) |
| Hauteur Y −64 à 319, mer à 63 | ✅ Roche-mère irrégulière −64 à −60, ardoisombre sous Y = 8 |
| Grottes, minerais | ✅ Grottes « fromage » et « spaghetti », lave sous Y = −54, charbon / fer / or / diamant selon §3.4 |
| Casser / poser | ✅ Créatif instantané, Survie avec temps de minage (§4.3) |
| 30 blocs P1 | ✅ 34 blocs décrits dans `src/data/blocks.json` |
| Physique du joueur | ✅ Vitesses, saut 1,25 bloc, accroupi au bord, montée de marche, vol créatif (§7.5) |
| Sauvegarde sans perte | ✅ IndexedDB, transaction atomique, chunks compressés, autosave 5 min + après modification |
| Déterminisme | ✅ Même seed = même chunk (testé par hash) |
| Génération < 5 ms / chunk | ✅ ≈ 3 à 5 ms en Node |

**Jalon 2 – Survie de base** :

| Exigence | État |
| --- | --- |
| Inventaire 36 cases, fabrication 2×2 et 3×3 | ✅ Recettes en données (`src/data/recipes.json`), tags, miroir |
| Fourneau, coffre | ✅ Cuisson 10 s par objet, combustibles du §6.2, contenus sauvegardés |
| Outils | ✅ 5 matériaux × 5 outils, usure, vitesse et niveau de minage |
| Vie, faim, oxygène | ✅ Régénération, famine, chute, noyade, lave, vide ; mort et réapparition |
| Lumière | ✅ Ciel + blocs 0–15 par BFS entre chunks, lumière douce, torche (14) |
| Jour / nuit | ✅ 20 minutes, 8 phases de lune |
| 6 créatures | ✅ Vache, cochon, mouton, poulet (passifs), zombie, squelette (hostiles) : IA par buts, A*, apparition selon la lumière, butin |
| Combat, objets au sol | ✅ Recharge d'attaque, critiques, recul ; objets lâchés ramassés au contact, perdus à la mort |

**Jalon 3 et au-delà** (déjà fusionné) : blocs non cubiques (escaliers, dalles, portes, barrières, fleurs), eau et
lave qui coulent, gravité du sable, cultures, lit, armures, commandes (`/aide`), difficulté, 20 nouvelles créatures
avec élevage et tonte, explosions, 25 biomes avec villages, mines, carrières, puits de mine et donjons, sons et musique synthétisés, particules,
et deux autres dimensions reliées par des portails : la **Fournaise** et **Ελίζ**.

**Pas encore fait** : multijoueur, expérience et enchantements, potions, pêche, mise en ligne publique.

## Carrières et puits de mine

Pour aller miner sans chercher l'entrée d'une grotte, l'overworld a maintenant deux sortes de mines ouvertes depuis
la surface, toujours au sec et à l'écart des villages.

| Structure | Détail |
| --- | --- |
| **Carrière** | Fosse rectangulaire de 21 à 31 blocs de côté, creusée en 4 à 7 gradins de 3 blocs. Parois et paliers semés de filons visibles (charbon, fer et cuivre en haut ; or, lapis, voltite plus bas). Échelle d'un palier à l'autre côté nord, barrière et lanternes autour, torches sur les parois, déblais et **coffre du carrier** au fond (pioches, pelle, torches, charbon, minerais bruts, pain, échelles) |
| **Puits de mine** | Chevalement en bois (poteaux, poutres, poulie et lanterne) au-dessus d'un puits de 3×3 équipé d'une échelle, qui descend entre Y = −20 et Y = 30 jusqu'à un réseau de galeries étayées : **rails** au milieu, filons dans les parois (diamant possible en profondeur), coffres. Un coffre de mineur attend à côté du chevalement |

Il y a à peu près une carrière et un puits de mine tous les 500 blocs (selon le relief). **`/localiser carriere`**
(ou `puits`, `mine`, `village`, `donjon`, `temple`) donne les coordonnées de la plus proche. Code :
`src/world/structures/quarries.js` ; tests : `tests/carrieres.test.js`.

## Météo

Le temps change tout seul en surface (jamais dans la Fournaise ni à Ελίζ) : de longues périodes de beau temps, puis
des averses de 3 à 9 minutes, dont un tiers tournent à l'orage. Tout arrive progressivement : le ciel se couvre et
la lumière baisse avant les premières gouttes, l'averse respire (rafales, accalmies), la pluie cesse avant que le
ciel ne se dégage.

| Effet | Détail |
| --- | --- |
| **Selon le biome** | Pluie en général ; **neige** dans les biomes enneigés, le grand froid et au-dessus de Y = 170 ; **sable soufflé** et brume ocre dans les déserts et les badlands. La transition se fait sur le terrain, case par case |
| **Pluie** | Fines baguettes qui tombent en biais avec le vent et s'arrêtent sur le premier bloc (rien sous un toit ni sous les arbres). Gerbes de carrés au sol, anneaux carrés sur l'eau, brouillard plus dense |
| **Sol mouillé** | Les blocs sous le ciel foncent et luisent, des **flaques** aux bords en pixels se forment (reflet du ciel, anneaux des gouttes), des filets d'eau descendent les murs. Le sol sèche en quelques minutes après la pluie |
| **Neige** | Petits cubes qui tournoient ; la neige se dépose pixel par pixel sur le dessus des blocs, ourle le haut des côtés et poudre les plantes ; elle fond lentement |
| **Orage** | Ciel noir, vent qui couche les feuillages, **éclairs** en marches d'escalier avec leurs ramifications, qui se rallument deux ou trois fois et illuminent ciel, nuages et paysage. Le **tonnerre** arrive avec le retard du son (1 bloc = 1 m). Un éclair proche fait trembler la vue, projette étincelles et éclats, peut allumer un feu et blesse ce qui se trouve à moins de 3 blocs |
| **Sons** | Averse dehors, tambourinement étouffé sous un toit, presque rien sous terre ; sable qui siffle ; claquement, déchirure et roulement du tonnerre |
| **Jeu** | La pluie éteint les feux à ciel ouvert et le joueur qui brûle ; sous un ciel couvert, les morts-vivants ne brûlent pas |

**`/meteo clair`**, **`/meteo pluie`** ou **`/meteo orage`** (suivi d'une durée en secondes, facultative) change le
temps ; F3 affiche l'état de la météo. Le nombre de gouttes suit la qualité graphique (1 200 en très basse, 10 000 en
ultra) et tout est animé sur la carte graphique. Code : `src/gameplay/weather.js` (états), `src/render/Weather.js`
(effets), `src/audio/weatherSounds.js` (sons) ; tests : `tests/weather.test.js`.

## Mise à jour Asie

Villages, temples et matériaux d'inspiration chinoise et japonaise (noms et constructions originaux).

| Contenu | Détail |
| --- | --- |
| **Temples** | Un par région de 32×32 chunks environ, dans les bosquets de cerisiers, prairies alpines, forêts et jungle. Esplanade de pierre surélevée avec muret, escalier au sud, bassins aux nénuphars, lanternes de pierre et bambous autour. Deux styles : la **pagode** (3 à 5 étages de papier et de laque, avant-toits de tuiles de jade ou d'ardoise aux coins relevés, lanternes sous les coins, échelle autour d'un pilier central, flèche dorée) et le **sanctuaire** (cour de gravier, allée sous trois portiques laqués, salle surélevée à tatamis sous un grand toit d'ardoise). **Coffre d'offrandes** : riz, bols de riz, papier, lanternes, bambou, émeraudes, or, livres, pousses de cerisier |
| **Villages « asie »** | Dans les bosquets de cerisiers, prairies alpines et jungle : maisons aux murs de papier entre des poteaux laqués, sol en tatamis, toits de tuiles d'ardoise aux coins relevés, **rizières** irriguées, lanternes de papier sur poteaux laqués, un portique au bout de chaque rue |
| **Bambou** | Bambouseraies dans la jungle et les cerisiers. Tige fine qui pousse vite jusqu'à 12 blocs, sur la terre ou l'herbe. 4 bambous → 2 planches de bambou (escaliers, dalle ; comptent comme des planches) |
| **Blocs** | Tuiles d'ardoise et de jade (briques + colorant gris ou vert), avec escaliers et dalles ; bois laqué rouge (8 planches + colorant rouge) et barrière laquée ; paroi de papier (bâtons + papier) ; tatami (4 riz) ; lanterne de papier rouge (papier, torche, colorant rouge), posée ou suspendue |
| **Riz** | Grains de riz (temples, rizières des villages) à planter sur terre labourée ; récolte : riz et grains. 3 riz + bol → **bol de riz** |

**`/localiser temple`** (ou `pagode`, `sanctuaire`) donne le plus proche. Les nouvelles textures sont des variantes de
motifs existants (le shader en est à 64 motifs au plus). Code : `src/world/structures/asie.js`, style « asie » de
`src/world/structures/village.js` ; tests : `tests/asie.test.js`.

## Contenu « nature »

| Ajout | Détail |
| --- | --- |
| 3 essences | **Érable** (feuillage flamboyant, forêts), **saule pleureur** (rideaux de feuilles, marais et rivières), **sylvelune** (essence inventée : tronc pâle, feuillage bleu qui luit la nuit, forêts sombres et taïgas). Bûche, planches, feuilles, pousse, escaliers, dalle, barrière pour chacune |
| 8 fleurs | Lavande, edelweiss, myosotis, campanule, chardon, iris, rose des sables (désert), **fleur de lune** (inventée, lumineuse). Chacune donne un colorant |
| Plantes | Trèfle, roseaux au bord de l'eau, **buissons de baies** (pousse en 4 stades, clic droit pour cueillir, poudre d'os) |
| Blocs | Bloc de mousse (grottes luxuriantes), **lanterne de lune** (4 fleurs de lune + verre) |
| 5 créatures | **Cerf** (farouche, aime les baies, venaison), **canard** (3 plumages, nage), **hérisson**, **papillon** (4 couleurs, vole presque tout le temps), **moussard** (créature inventée : petite souche moussue aux yeux de luciole, se reproduit à la poudre d'os, lâche de la mousse) |
| Nourriture | Baies sauvages, tarte aux baies, venaison, canard (crus et cuits) |

Données : `src/data/recipes-nature.json`, `src/data/loot-nature.json` ; cueillette : `src/gameplay/nature.js` ; tests : `tests/nature.test.js`.

## Survie approfondie

| Ajout | Détail |
| --- | --- |
| **Expérience et niveaux** | Orbes vertes lâchées par les créatures tuées, les minerais (charbon, diamant, lapis, émeraude, quartz…), le fourneau (quand on vide la sortie), l'élevage et la pêche. Barre et niveau au-dessus de la barre des blocs. À la mort, 7 points par niveau (100 au plus) restent sur place |
| **Enchantement** | Table d'enchantement (livre, 2 diamants, 4 obsidiennes) : objet + lapis, 3 offres payées en niveaux. Jusqu'à 15 bibliothèques à deux blocs rendent les offres plus fortes. Efficacité, Tranchant, Solidité, Fortune, Protection, Chute amortie, Apnée, Appât, Chance de la mer. Un livre enchanté s'applique sur la même table. Les objets enchantés brillent |
| **Potions** | Fiole (3 verres) remplie à l'eau, alambic (bâton de flambeur + 3 pierres taillées) chauffé à la poudre de flambeur. Fiole d'eau + verrue ardente → potion étrange, puis : soin (pastèque scintillante), régénération (larme de spectre), rapidité (sucre), force (poudre de flambeur), résistance au feu (crème de magma), respiration (poisson-globe), vision nocturne (carotte dorée), saut (patte de lapin), poison (œil d'araignée). Effets affichés en haut à gauche |
| **Pêche** | Canne à pêche (3 bâtons, 2 ficelles). Clic droit pour lancer, attendre que le bouchon plonge, clic droit pour ferrer. Morue, saumon, poisson-globe, poisson tropical ; parfois un déchet ; rarement un trésor (livre enchanté, canne enchantée…) |
| **Agriculture** | Pieds de citrouille et de pastèque (graines sur terre labourée : une fois mûrs, le fruit pousse à côté). Composteur (déchets végétaux → poudre d'os). Arrosoir (fer + seau, se remplit dans l'eau, fait pousser un carré de 3 × 3). Bol, soupe de betterave, ragoût de champignons, tarte à la citrouille, carotte dorée |
| **Lits** | La nuit, on s'allonge, l'écran s'assombrit puis c'est le matin, et l'on se réveille reposé (quelques secondes de régénération). Maj pour se relever, un monstre proche réveille. On réapparaît à côté de son lit ; s'il a disparu ou s'il est muré, au point de départ |

Code : `src/gameplay/` (`xp.js`, `xpOrbs.js`, `enchanting.js`, `potions.js`, `fishing.js`, `farming.js`, `sleep.js`, `survival.js`), HUD : `src/ui/SurvivalHud.js` ; données : `src/data/recipes-survie.json`, `src/data/loot-survie.json` ; tests : `tests/survie.test.js`.

## Mécanismes de voltite

La **poudre de voltite** (minerai de voltite) sert de câble : posée au sol, elle devient un **fil** qui transporte le
courant (0 à 15, −1 par bloc, il grimpe et descend d'une marche). Tout se fabrique en Survie et se trouve dans
l'onglet Créatif **Mécanismes**.

| Bloc | Rôle | Recette |
| --- | --- | --- |
| **Torche de voltite** | Source de 15 ; s'éteint quand son support est alimenté (inverseur), alimente le bloc au-dessus | poudre sur bâton |
| **Levier**, **boutons** (pierre 1 s, bois 1,5 s) | Clic droit : courant 15, et le bloc qui les porte est alimenté | bâton sur pierre taillée ; pierre ou planche seule |
| **Plaques de pression** | S'enfoncent sous le joueur et les créatures (la plaque en bois sent aussi les objets) | 2 pierres ou 2 planches |
| **Répéteur** | Redonne 15 dans un seul sens, retard de 1 à 4 crans (clic droit) | 2 torches, poudre, 3 pierres |
| **Lampe** | S'allume au courant (lumière 15) | 4 poudres autour d'une pierre lumineuse |
| **Observateur** | Impulsion quand le bloc qu'il regarde change ; l'œil regarde dans le sens du regard du poseur | pierres taillées, poudre, quartz ardent |
| **Piston**, **piston collant** | Pousse jusqu'à 12 blocs (casse plantes, torches, fils…) ; le collant ramène le bloc. Tête vers le poseur | planches, pierres taillées, fer, poudre (+ boule de slime) |
| **Bloc de slime** | Entraîne ses voisins quand un piston le pousse ; on rebondit dessus sans dégâts | 9 boules de slime |
| **Capteur de jour** | Courant selon le soleil | verre, quartz ardent, dalles de bois |
| **Dynamite** | S'allume au courant ou au briquet, explose 4 s après (et déclenche les dynamites voisines) | poudre à canon et sable |
| **Porte et trappe en fer** | Ne s'ouvrent qu'au courant | 6 ou 4 lingots de fer |
| **Bloc musical** | Clic droit : note suivante (2 octaves) ; joue au courant ; instrument selon le bloc dessous | planches et poudre |

Les portes, trappes et portillons en bois s'ouvrent aussi au courant (et restent manœuvrables à la main).
Règles : un bloc plein est « fortement » alimenté par un levier ou un bouton fixé dessus, une torche dessous, une
plaque dessus, un répéteur ou un observateur qui pointe dedans ; il alimente alors tout ce qui l'entoure. Un fil qui
pointe dans un bloc ne l'alimente que pour les mécanismes, pas pour d'autres fils. Code : `src/gameplay/voltite.js` ;
données : `src/data/recipes-voltite.json` ; tests : `tests/voltite.test.js`.

## Blocs génériques

276 blocs de plus, tous en données (`src/data/blocks.json`, `src/data/recipes-blocs.json`, `src/data/loot-blocs.json`) :

| Famille | Détail |
| --- | --- |
| **16 couleurs** | Terre cuite (8 terre cuite + colorant), béton, béton en poudre (colorant + 4 sable + 4 gravier ; durcit au contact de l'eau), verre et vitres teintés, tapis (2 laines → 3), lits (lit + colorant) |
| **Pierres** | Escaliers, dalles et murets du granite, de la diorite, de l'andésite, du tuf, de la calcite, de la pierre noire, du grès rouge, des briques d'ardoisombre… Nouveaux : tuf poli, briques de tuf, carreaux d'ardoisombre, briques fissurées, grès rouge lisse et taillé, quartz lisse, briques de quartz, boue tassée, briques de terre crue, terre racineuse |
| **Bois** | Pour les 10 essences : bois (écorce sur les 6 faces), bûche écorcée, bois écorcé (**clic droit à la hache**). Portes, trappes et portillons en érable, saule et sylvelune |
| **Cuivre** | Le cuivre se **patine** tout seul avec le temps : terni, vert-de-gris, patiné. La hache le gratte d'un stade. Cuivre taillé, escaliers et dalles à chaque stade, barreaux de cuivre |
| **Nature** | Coraux (tubulaire, cerveau, bulles, de feu, corné ; blocs vivants qui meurent hors de l'eau), cristaux et bloc d'améthyste, glace bleue, bloc d'os, blocs de miel et de rayons, **éponge** (boit l'eau autour d'elle ; sèche au fourneau), blocs de champignon, tapis de mousse, feuilles d'azalée, lanterne des âmes |

Code : `src/gameplay/blocs.js` (hache, patine, coraux, éponge) ; tests : `tests/blocs.test.js`.

## Textures des blocs de construction

Les 378 blocs de la catégorie « Construction » ont des textures peintes pixel par pixel (`src/world/buildingTextures.js`),
au plus près des vrais matériaux : pierres polies en dalles chanfreinées avec leur grain (cristaux du granite, feuilletage
de l'ardoisombre), briques aux joints creusés et coins écornés, fissures, mousse qui part des joints, pavés arrondis,
motifs sculptés en creux (méandre, soleil, masque…), béton coulé et bullé, béton en poudre granuleux, terre cuite marbrée,
grès stratifié, tuiles canal et ardoises, verre à reflets, cuivre martelé puis taillé, sculpté, en grille, en porte et en
trappe, à chaque stade de patine (coulures de vert-de-gris) et ciré (reflets). Escaliers, dalles, murets et vitres reprennent
la texture de leur bloc. Seuls les escaliers, dalles et murets de pierre et de pierre noire gardent le motif du terrain,
pour rester raccord avec la roche du monde. L'atlas est peint dans un worker (`src/world/texAtlasWorker.js`).

## Objets génériques

| Famille | Détail |
| --- | --- |
| **Cuivre** | Pioche, pelle, hache, houe, épée (entre la pierre et le fer), casque, plastron, jambières, bottes |
| **Mailles** | Armure de mailles, faite d'anneaux de fer (8 pépites de fer → 2 anneaux) |
| **Lances** | Du bois au diamant : 1,5 bloc d'allonge, coup lent et lourd |
| **Minerais bruts** | Les minerais de fer, d'or et de cuivre donnent du minerai brut, à cuire ; blocs de minerai brut ; pépites de fer et de cuivre |
| **Nourriture** | Cookie, gâteau, pomme dorée (régénération), algue séchée, ragoût de lapin, fiole de miel, pomme de terre verte (poison) |
| **Objets** | **Seau de lait** (seau sur une vache ; chasse tous les effets), boussole, montre, **longue-vue** (clic droit maintenu : zoom), **bouclier** (clic droit maintenu : arrête les coups des créatures et les flèches), éclat d'améthyste, alvéole de miel, fèves de cacao |

Données : `src/data/items.json`, `src/data/recipes-objets.json` ; tests : `tests/objets.test.js`.

## Faune réelle

11 animaux de plus, chacun avec son modèle en boîtes peint par code, ses robes, son butin, son œuf et ses biomes :

| Créature | Où | Détail |
| --- | --- | --- |
| Cheval (5 robes), âne | Plaines, savane, prairie alpine | Broutent ; pomme / carotte pour l'élevage |
| Chat (4 robes) | Forêts, jungle | Farouche ; morue crue |
| Panda | Jungle | Canne à sucre |
| Tatou | Savane, badlands | Lâche des écailles de tatou |
| Dromadaire | Désert | Cactus |
| Lama (4 robes) | Savane, montagnes | Botte de foin |
| Grenouille (3 couleurs) | Marais, rivières | Avance par bonds, nage |
| Abeille | Plaines fleuries, cerisiers | Vole ; lâche parfois une alvéole de miel |
| Dauphin | Océans | Nage vite |
| Axolotl (4 couleurs) | Grottes luxuriantes | Dans l'eau |

Code : `src/entity/species.js`, `src/entity/models.js` (gabarit `quadAnimal`) ; tests : `tests/faune.test.js`.

### Faune marine

| Animal | Où | Particularité |
| --- | --- | --- |
| Béluga | Océans gelés, océans profonds | Baleine blanche au front bombé, siffle et gazouille |
| Orque | Océans, océans gelés | Paisible, rapide |
| Baleine à bosse | Océans profonds | Géante (80 PV), long chant grave |
| Requin | Océans | Mord le joueur qui nage près de lui |
| Raie manta | Océans | Ailes qui battent lentement |
| Méduse | Océans | Luit, pique (poison) qui la frôle |
| Pieuvre | Océans, plages | Lâche de l'encre |
| Hippocampe (3 couleurs) | Plages, océans | Minuscule, dressé |
| Crabe | Plages (sable, gravier) | Amphibie, farouche |
| Phoque | Océans gelés | Amphibie, se reproduit avec de la morue crue |

Code : `src/entity/species.js`, `src/entity/models.js`, `src/entity/ai-inventees.js` (`StingGoal`) ; tests : `tests/faune-marine.test.js`.

## Blocs inventés

À la place de blocs propres à d'autres jeux, des blocs originaux qui jouent un rôle proche :

| Bloc | Rôle |
| --- | --- |
| **Récifite** (pierre, briques, sombre, lanterne ; escaliers, dalles, muret) | Pierre marine bleu-vert. Éclats lâchés par les calmars (4 éclats → 1 bloc) |
| **Opaline** (bloc, briques, pilier ; escaliers, dalle) | Pierre laiteuse aux reflets lilas : 3 blocs de quartz + 1 éclat d'améthyste → 4 |
| **Malle de voyage** | Coffre de 27 cases qui, cassé, part en un seul objet avec tout son contenu |
| **Phare** | À ciel ouvert sur 3×3 blocs de métal ou de gemmes : Rapidité et Force à 24 blocs alentour |
| **Ancre de retour** | Clic droit : point de réapparition, de jour comme de nuit et dans toutes les dimensions |

Code : `src/gameplay/blocs.js` (phare), `src/data/recipes-inventes.json` ; tests : `tests/inventes.test.js`.

## Créatures inventées

Des créatures originales, chacune avec son modèle, son butin, son œuf d'apparition et ses biomes :

| Créature | Où | Comportement |
| --- | --- | --- |
| **Sentinelle de pierre** | Un village sur trois | Garde lente et lourde (60 PV) : frappe les hostiles proches, riposte si on la frappe |
| **Bonhomme de givre** | Plaines, taïga et pics enneigés | Garde qui lance des boules de neige sur les hostiles |
| **Rôdeur d'ombre** | La nuit en surface | Grand, encapuchonné, neutre ; se téléporte quand on le blesse ou qu'il touche l'eau, déplace des blocs de terre ou de sable |
| **Engoulevent de nuit** | La nuit en surface | Tourne haut au-dessus du joueur puis pique sur lui |
| **Herboriste** | Marais | Lance des fioles empoisonnées |
| **Baudroie des abysses** | Océan profond | Poisson-lanterne qui mord les nageurs ; lâche des éclats de récifite |
| **Momie des sables**, **noyé des marées**, **squelette givré** | Désert, rives, terres gelées | Variantes : faim, nage, flèches qui ralentissent (effet Lenteur) |
| **Brigand** | Plaines, savane, taïga, prairie alpine | Bandit armé d'un arc |
| **Lucine** | Marais, forêt sombre, bosquet, jungle | Luciole paisible : rapporte les objets pareils à celui que le joueur tient |
| **Fouisseur** | Plaines, savane, prairie alpine | Gros herbivore qui déterre des graines |

Code : `src/entity/ai-inventees.js` (piqué, lucine, baudroie), `src/entity/specials.js` (téléportation, blocs, graines) ;
tests : `tests/creatures-inventees.test.js`.

## Transport et tir

| Objet | Utilisation |
| --- | --- |
| **Rail** (16 pour 6 lingots de fer et un bâton) | Se pose au sol ; il se raccorde tout seul à ses voisins, en ligne droite ou en virage |
| **Rail propulseur** (or et éclat d'améthyste) | Relance le wagonnet jusqu'à 8 blocs/s |
| **Wagonnet** (5 lingots de fer) | Clic droit sur un rail pour le poser, puis sur le wagonnet pour monter. Avancer le pousse dans le sens du regard, reculer freine |
| **Bateau** (5 planches, un par essence) | Clic droit sur l'eau. Avancer, reculer et tourner avec les touches de déplacement |
| **Arc** | Maintenir le clic droit pour bander (pleine puissance en 1 s), relâcher pour tirer |
| **Arbalète** (bâtons, ficelles, lingot de fer) | Maintenir le clic droit 1,25 s pour la charger ; un clic droit tire ensuite aussitôt (9 dégâts) |

On descend d'un véhicule en s'accroupissant ; deux coups le cassent et rendent l'objet. Il faut des flèches dans
l'inventaire pour tirer (sauf en Créatif). Les rails restent à plat (pas de pente).

Code : `src/entity/Vehicle.js`, `src/gameplay/vehicules.js`, `src/gameplay/tir.js` ; tests : `tests/transport.test.js`.

## Ελίζ : la ville

Autour du grand parc (gardé tel quel) et du quartier de la Justice, Ελίζ est une métropole vert clair en quatre
quartiers, qui s'annoncent à l'écran quand on y entre :

| Quartier | Ce qu'on y voit |
| --- | --- |
| **Affaires** | Gratte-ciel de 48 à 158 blocs sur parvis dallé : tour de verre à ailettes, tour en gradins à terrasses plantées, tour ronde à flèche, tours jumelles reliées par une passerelle ; socles vitrés, héliports, couronnes lumineuses |
| **Résidences** | Îlots haussmanniens fermés autour d'une cour plantée (érables, cerisiers, massifs) : façades de pierre claire, balcons filants, boutiques à auvents rayés, toits mansardés en cuivre patiné, lucarnes, cheminées, porches vers la cour |
| **Ateliers** | Rangées de maisons de ville colorées, toits de tuiles à deux pans, jardinets clos à l'arrière |
| **Squares** | Jardins publics : haie, allées en croix et en diagonale, fontaine, bancs, cerisiers et érables, kiosque à musique |

Les rues gardent la grille de 64 blocs : passages piétons à chaque carrefour, et un **boulevard** planté (terre-plein
d'arbres, de massifs et de lampadaires) une rue sur trois. Le maillage est aussi léger qu'avant (≈ 22 000 triangles
par chunk en moyenne, contre 23 000), donc rien ne change pour les petits PC.

Code : `src/world/EliseCity.js` ; tests : `tests/elise-ville.test.js`.

## Ελίζ : des raisons d'y aller

La dimension du droit (portail de bibliothèques ouvert au marteau de juge) a ses ressources, ses lieux à explorer
et ses défis. Ce n'est pas la fin du jeu : on y vient après la Fournaise, et la dimension des dragons reste à venir.

**Progression** : surface (fer, puis diamants) → Fournaise (bâton de flambeur, gabarit d'équitine des bastions) →
marteau de juge (tête de diamant, manche en bâton de flambeur) → Ελίζ (équitine, mandats, Grand Contentieux).
Le Flétrisseur (Fournaise) et le Grand Contentieux (Ελίζ) ont chacun leur succès.

| Ajout | Détail |
| --- | --- |
| **Équitine** | Le minerai le plus rare du jeu : vert pâle et lumineux, en petits filons sous Y = 0 seulement, sous la ville d'Ελίζ (2 à 3 blocs par chunk, pioche en diamant). À la table de forge, gabarit d'équitine (bastions de la Fournaise) + objet en diamant + éclat → le même objet en équitine, bien plus endurant ; bloc d'équitine lumineux |
| **Salles d'audience** | Chaque palais de justice s'ouvre par une grande porte : tapis rouge, bancs, estrade et pupitre du juge, **barre du tribunal**, rayonnages, coffre du greffe |
| **Archives souterraines** | Un escalier descend sous chaque palais : rayonnages dans le noir (piles de dossiers et vices de procédure y rôdent), toiles, un éclat d'équitine très rare dans les murs, trois coffres d'archives et, au centre, la **salle des scellés** (meilleur butin, parfois un gabarit d'équitine) |
| **Mandats du juge** | Clic droit sur un juge avec un dossier : il délivre un **mandat d'arrêt** et un **prévenu en fuite** apparaît en ville (40 à 72 blocs). Mandat en main, sa distance et sa direction s'affichent. Il détale mais s'essouffle après 10 s ; les gendarmes le poursuivent aussi. Sa **pièce à conviction** rapportée à un juge : émeraudes, parfois un éclat d'équitine ou un texte juridique. Répétable |
| **Grand Contentieux** | Les quatre textes juridiques de l'avocat + un éclat d'équitine → **Recueil du droit**. Posé sur une barre du tribunal (salle d'audience, ou au pied de la grande balance du parc), il fait surgir une pile de dossiers géante (260 PV) : charges, volées de boulettes, renforts de vices de procédure, colère à mi-vie, barre de vie à l'écran. Toujours rappelable |
| **Récompenses** | **Sceau de la Justice** (seulement sur le boss) → **Glaive de la Justice** (bloc d'équitine + sceau + bâton), l'épée la plus forte du jeu |

La grande balance du parc retrouve aussi son fléau doré (les allées l'effaçaient).

Code : `src/world/EliseGenerator.js` (minerai, palais, archives, coffres), `src/gameplay/elise.js` (mandat, recueil),
`src/entity/EntityManager.js` (juge, prévenu, boss), `src/entity/ai.js` (`FugitiveGoal`, `BossGoal`) ; données :
`src/data/recipes-elise.json`, `src/data/loot-elise.json` ; tests : `tests/elise-defis.test.js`.

## Άβυσσος : les Abysses

Un océan sans fond, entièrement sous l'eau. On y va **après Ελίζ** (la Conque des marées demande le Sceau de la
Justice du Grand Contentieux) et ce n'est **pas la fin du jeu** : le Léviathan garde le **Cœur du Léviathan**,
qui ouvrira la dimension des dragons.

**Progression** : Ελίζ (Sceau de la Justice) → **Conque des marées** (coquilles de nautile, sceau, éclat
d'équitine) → **Cadre des Abysses** (12 blocs posés à plat autour d'un trou de 3×3, comme le portail de Ιωάννα) →
on souffle dans la conque : cinématique du **tourbillon** (geysers de bulles, 200 cubes d'eau en entonnoir qui
s'engouffrent, éclair, geyser jusqu'au ciel) → arrivée dans la **Cloche**, un dôme de verre plein d'air au fond
de l'eau.

| Lieu | Ce qu'on y trouve |
| --- | --- |
| **Cloche d'arrivée** | Dôme de verre et d'air (on y respire), coffres, lanternes ; un puits d'eau descend vers l'extérieur |
| **Forêts de coraux lumineux** | Coraux cyan, magenta et dorés qui éclairent l'eau, varech lumineux, bénitiers géants (perles) |
| **Cités englouties** | Tours, coupoles, maisons, places et jardins de pierre et de bronze vert-de-grisé ; temple central (une Perle abyssale toujours) |
| **Grottes immenses** | Réseau de cavernes noyées sous la plaine, amas de cristal des profondeurs |
| **Volcans sous-marins** | Cônes de basalte en coussins, cratères de magma, évents hydrothermaux |
| **Eaux noires** | Fosses où l'on ne voit qu'à quelques blocs : le territoire des traqueurs |
| **Ruines des sirènes** | Ruines piégées : la sirène attire, puis des traqueurs jaillissent des décombres |
| **Fosse du Léviathan** | À 400 blocs au nord : huit piliers brisés autour de l'autel abyssal |

**Respirer** : la Cloche, les évents à bulles (colonnes qui rendent l'air), et surtout la **Perle abyssale** :
tant qu'elle est dans l'inventaire, on respire sous l'eau indéfiniment (bénitiers géants, temple, méduses royales).

| Ressource | Usage |
| --- | --- |
| **Perle abyssale** | Respiration infinie sous l'eau |
| **Écaille de Léviathan** | Armure en écailles (plus solide que le diamant, très résistante au recul) ; colosses, traqueurs, Léviathan |
| **Cristal des profondeurs** | Lanterne des profondeurs et phare abyssal, les lumières les plus puissantes (niveau 15) |
| **Métal englouti** | Minerai des cités, fondu en lingots : glaive, hache et lance englouties (armes anciennes) |

| Créature | Comportement |
| --- | --- |
| **Traqueur** | Anguille noire aux yeux cyan : il te suit dans le noir, toujours dans ton dos ; regardé en face, il se fige et recule ; tout près, il fond sur toi et mord |
| **Méduse royale** | Cloche couronnée qui pulse et dérive, canaux lumineux, filaments qui empoisonnent |
| **Colosse** | Bête cuirassée couverte de coraux, endormie au fond (bulles aux naseaux) ; trop près, elle s'éveille, frappe et lance des ondes de choc ; se rendort au bout de 30 s sans proie |
| **Sirène déchue** | Son chant attire le nageur (il glisse vers elle) ; à 4 blocs, elle montre son vrai visage et le piège de la ruine se referme |
| **Le Léviathan** | Boss (640 PV). Conque du Léviathan (cristal, écailles, lingots, coquille) posée sur l'autel : la fosse tremble, il remonte en spirale. Serpent de 14 anneaux qui suivent sa tête (et blessent) : il tourne autour de sa proie, charge en la traversant, crache des jets de pression ; sous la moitié, **les eaux deviennent noires**, maelström qui aspire le joueur, traqueurs en renfort. À sa mort, les anneaux éclatent un à un en cubes d'écailles, une colonne de lumière traverse l'océan et une pluie de perles retombe |

Code : `src/world/AbyssGenerator.js`, `src/world/abyssTextures.js`, `src/entity/ai-abysses.js`,
`src/entity/abyssModels.js`, `src/gameplay/abysses.js`, `src/render/abyssFX.js`,
`src/render/abyssPortalOpening.js`, `src/render/abyssAmbience.js` ; données : `src/data/recipes-abysses.json`,
`src/data/loot-abysses.json` ; tests : `tests/abysses.test.js`.

## Dragons

Cinq dragons hostiles, prévus pour une dimension à venir. **Ils n'apparaissent pas encore naturellement**
(ni en surface, ni dans la Fournaise, ni dans Ελίζ) : on les fait venir avec leur œuf d'apparition du Créatif.

| Dragon | Comportement |
| --- | --- |
| **Dragon de braise** | Plane à quelques blocs du sol et crache des rafales de boules de feu ; insensible au feu (60 PV) |
| **Dragon de givre** | Lourd marcheur ; ses morsures ralentissent (effet Lenteur), difficile à repousser (70 PV) |
| **Dragon des tempêtes** | Wyverne aux grandes ailes : tourne haut dans le ciel puis pique sur sa proie (50 PV) |
| **Dragon d'obsidienne** | Colosse ignifugé qui charge tête baissée, presque impossible à repousser (120 PV) |
| **Dragon de jade** | Petit dragon vif qui bondit sur sa proie ; sa morsure empoisonne (34 PV) |

Pour les faire apparaître dans la future dimension, il suffira d'ajouter une table d'apparition qui tire dans
`DRAGON_TYPES`. Code : `src/entity/species.js` (drapeau `dragon`), `src/entity/models.js` (gabarit `dragonModel`) ;
tests : `tests/dragons.test.js`.

## Architecture

```
src/
  main.js                  Boucle de jeu, sauvegarde automatique, écran titre, F3
  i18n.js, lang/*.json     Traductions FR / EN (clés block.*, ui)
  input/keybinds.js        Touches reconfigurables : actions, touches par défaut, échange, sauvegarde
  data/blocks.json         Registre des blocs : id, dureté, résistance, outil, couche de rendu, couleurs
  player/Player.js         Joueur : physique AABB par sous-pas, modes, minage, combat, nourriture, mort
  player/Vitals.js         Vie, faim, saturation, épuisement, oxygène, dégâts d'environnement
  items/                   Registre des objets (blocs + items.json), inventaire, icônes pixel-art générées
  gameplay/                Fabrication, cuisson, butin, minage ; coffres et fourneaux (BlockEntities)
  data/                    blocks.json, items.json, recipes.json, loot.json
  storage/
    WorldStorage.js        Sauvegarde IndexedDB (métadonnées + chunks modifiés), écriture atomique
    rle.js                 Compression des chunks
  ui/Hud.js, style.css     Barre d'action, cœurs, faim, bulles, recharge d'attaque, débogage
  ui/InventoryScreen.js    Inventaire, établi, fourneau, coffre, onglet Créatif
  ui/Options.js, Menus.js  Options à onglets (dont les touches), écran titre, pause, commandes
  ui/Tutorial.js           Tutoriel du premier lancement
  world/
    constants.js           Dimensions du monde, index des blocs
    blocks.js              Registre chargé depuis blocks.json
    noise.js               Bruit simplex 2D/3D seedé
    TerrainGenerator.js    Relief (spline de continentalité, érosion, crêtes), biomes, grottes, minerais, arbres
    mesher.js              Maillage d'un chunk (faces visibles, AO, lumière douce, modèle de torche)
    light.js               Lumière ciel + blocs : calcul initial (worker), raccord entre chunks, mises à jour BFS
    chunkWorker.js         Worker : génération + maillage
    WorkerPool.js          Pool de workers
    Chunk.js, World.js     Cycle de vie des chunks : demande → disque ou génération → maillage → déchargement
  entity/                  Créatures (Mob, modèles articulés, IA par buts, A*), objets au sol, flèches, apparition
  render/                  Shaders terrain et eau, ciel (8 phases de lune), nuages, jour/nuit 20 min, post-traitement, animations de blocs (chute du sable, casse, pose)
tests/                     Tests Node : génération, sauvegarde, maillage, lumière, physique, fabrication, survie
```
