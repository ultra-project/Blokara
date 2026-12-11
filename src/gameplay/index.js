// Point d'entrée des modules de contenu : chaque module enregistre ses comportements
// (src/world/behaviors.js) et ses abonnements aux événements (src/events.js) à l'import.
// Chaque fichier ci-dessous appartient à un chantier distinct du jalon 3.
import './blocks-behaviors.js';   // formes, pose orientée, portes, trappes, échelles… (blocs non cubiques)
import './simulation-hooks.js';   // liquides, gravité, cultures, lit (simulation du monde)
import './saplings.js';           // pousses qui deviennent des arbres (biomes et structures)
import './portal.js';              // portail d’ᾍδης (allumage, extinction)
import './nether-behaviors.js';      // ᾍδης : verrue ardente, feu, briquet (terrain et structures d’ᾍδης)
import './fire.js';                  // feu qui se propage et dévore le bois, lave qui embrase, fourneaux allumés
import './nature.js';              // nature : buissons de baies sauvages (cueillette)
import './tir.js';                 // arc et arbalète : flèches du joueur
import './vehicules.js';           // pose des bateaux et wagonnets
import './blocs.js';              // blocs génériques : écorçage, patine du cuivre, coraux, éponge
import './elise.js';               // Ελίζ : mandat d'arrêt, Recueil du droit à la barre du tribunal
import './ioanna.js';              // Ιωάννα : clés sur les socles, Grande Diva, créatures gentilles
import './abysses.js';             // Άβυσσος : Conque du Léviathan sur l'autel, oursins, messages
import './voltite.js';                     // voltite : fil, torche, levier, répéteur, pistons, lampes, portes au courant
import './voltite-machines.js';            // comparateur, entonnoir, distributeur, lanceur, rails, cible, ampoules, crochet
import './fonctionnels.js';                // pupitre, chaudron, tourne-disque, cloche, feu de camp, bougies, bibliothèque sculptée
import './mobilier.js';                   // pancartes, étagères, cadres, pot de fleurs, tableaux, échafaudage, lit de paille
import './vegetation.js';                 // concrétions, cornichons de mer, citrouilles sculptées, druses d'améthyste
import './objets.js';
import './attelage.js';
import './commerce.js';                // échanges : villageois et marchand ambulant
import './faune.js';                  // ocelot, têtard, poisson-globe, calmars
import './potionEffects.js';           // potions du lot 10 : bourrasque, toile, gelée, vermine
import './morts-vivants.js';          // sortie de terre, guérison, zombification, lépismes
import './illageois.js';
import './mannequin.js';            // mannequin d'armurier : armure exposée, poses
import './balise.js';               // balise : pyramide, faisceau, pouvoirs
import './merveilles.js';            // nuageons, golem de cuivre, gélisoufre, flétrisseur
import './profondeurs.js';           // guetteur, bourrasque, souche errante, mite d'ombre, clapet            // crocs, tourmentins, rugissement, malédiction du grand veilleur
import './sacs.js';                   // sacs : plusieurs sortes d'objets dans une case
import './bardes.js';                 // bardes du cheval, cuirasse du loup, brossage du tatou
import './rampes.js';                 // rampes de fer : on glisse vers le bas (jamais vers le haut)
import './rampesEscalier.js';         // rampes d'escalier : rampantes sur les marches, droites aux paliers
import './fenetres.js';               // portes vitrées et coulissantes, rideaux, stores, rebords, jardinières
import './passage.js';                 // perle d'évasion, œil de Thémis, lyrette, cristal d'Ελίζ
import './epreuves.js';                // générateurs de créatures et des épreuves, coffres-forts, clés des épreuves
import './cartes.js';                  // cartes d'exploration : trésor enfoui, pyramides, sanctuaires, carrières
import './livres.js';                 // livre et plume, livre écrit               // étiquette, laisse, selle et montures
import { registerThrowableItems } from './throwables.js'; // potions jetables et persistantes, fusées
import { ITEMS as ALL_ITEMS } from '../items/items.js';
registerThrowableItems(Object.values(ALL_ITEMS));                     // pinceau et archéologie, talisman de survie, corne d'appel, cartes
