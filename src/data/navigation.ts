export interface Lien {
  nom: string
  href: string
  texte?: string
  /** Nom du petit dessin, pour les thèmes du règlement */
  dessin?: string
}
export interface Colonne {
  titre: string
  liens: Lien[]
}
export interface Rubrique {
  id: string
  nom: string
  entree: Lien
  colonnes: Colonne[]
}

export const accueil: Lien = { nom: 'Accueil', href: '/' }

export const marca: Lien = {
  nom: 'Marca',
  href: '/marca/',
  texte: 'Le logiciel gratuit pour organiser vos concours de pétanque.'
}

export const organiser: Colonne = {
  titre: 'Pendant le concours',
  liens: [
    { nom: 'Inscriptions', href: '/marca/inscriptions/', texte: 'Inscrivez un joueur seul ou une équipe complète.' },
    { nom: 'Tirage au sort', href: '/marca/tirage-au-sort/', texte: 'Le tirage rapproche les équipes aux résultats voisins.' },
    { nom: 'Tableau des rencontres', href: '/marca/tableau-des-rencontres/', texte: 'Retrouvez les rencontres de chaque tour.' },
    { nom: 'Saisie des scores', href: '/marca/scores/', texte: 'Saisissez les résultats depuis le tableau.' },
    { nom: 'Retards et abandons', href: '/marca/retards-abandons-erreurs/', texte: 'Gérez une arrivée tardive ou un départ en cours de concours.' },
    { nom: 'Terrains', href: '/marca/terrains/', texte: 'Chaque partie reçoit le sien.' }
  ]
}
export const partager: Colonne = {
  titre: 'Afficher et garder',
  liens: [
    { nom: 'Suivi sur téléphone', href: '/marca/suivi-sur-telephone/', texte: 'Les joueurs retrouvent leur partie grâce au QR code.' },
    { nom: 'Classement', href: '/marca/classement/', texte: 'Consultez les résultats par équipe ou par joueur.' },
    { nom: 'Écran public', href: '/marca/ecran-public/', texte: 'Affichez les rencontres sur une télévision.' },
    { nom: 'Impression et PDF', href: '/marca/impression/', texte: 'Imprimez les rencontres ou le classement.' },
    { nom: 'Hors ligne', href: '/marca/hors-ligne/', texte: 'Continuez le concours sans connexion.' },
    { nom: 'Compte et copie en ligne', href: '/marca/compte-en-ligne/', texte: 'Retrouvez vos concours sur un autre appareil.' }
  ]
}
export const formules: Colonne = {
  titre: 'Formules de concours',
  liens: [
    { nom: 'Concours en 4 parties', href: '/marca/concours-en-4-parties/', texte: 'Tout le monde joue à chaque tour.' },
    { nom: 'Poules et phase finale', href: '/marca/poules-et-phase-finale/', texte: 'Les qualifiés poursuivent jusqu’en finale.' },
    { nom: 'Concours B', href: '/marca/concours-b/', texte: 'Les équipes éliminées poursuivent dans leur propre tableau.' },
    { nom: 'Mêlée', href: '/marca/melee/', texte: 'Chacun s’inscrit seul.' },
    { nom: 'Mêlée tournante', href: '/marca/melee-tournante/', texte: 'Les partenaires changent à chaque tour.' }
  ]
}
export const equipes: Lien[] = [
  { nom: 'Tête-à-tête', href: '/marca/tete-a-tete/' },
  { nom: 'Doublette', href: '/marca/doublette/' },
  { nom: 'Triplette', href: '/marca/triplette/' }
]
export const decouvrir: Lien[] = [
  { nom: 'Télécharger Marca', href: '/marca/telecharger/' },
  { nom: 'Score et durée', href: '/marca/score-et-duree/' },
  { nom: 'Essayer avec des équipes fictives', href: '/marca/essayer/' },
  { nom: 'Marca sur tablette', href: '/marca/tablette/' },
  { nom: 'Pour un concours amical', href: '/marca/concours-amical/' },
  { nom: 'Questions fréquentes', href: '/marca/faq/' }
]

/** Les pages du règlement restent en ligne et dans le plan du site pour Google, mais aucun menu n'y mène. */
export const themesReglement: Lien[] = [
  { nom: 'Distance du but', href: '/reglement/distance-du-but/', texte: 'De 6 à 10 mètres', dessin: 'distance' },
  { nom: 'Cochonnet sorti ou déplacé', href: '/reglement/cochonnet-sorti-ou-deplace/', texte: 'Nul, perdu, masqué', dessin: 'but' },
  { nom: 'Cercle de lancer', href: '/reglement/cercle-de-lancer/', texte: 'Taille et position des pieds', dessin: 'cercle' },
  { nom: 'Boule nulle', href: '/reglement/boule-nulle/', texte: 'Sortie, arrêtée, déviée', dessin: 'nulle' },
  { nom: 'Boules et joueurs', href: '/reglement/nombre-de-boules-et-de-joueurs/', texte: 'Combien chacun en joue', dessin: 'joueurs' },
  { nom: 'Points et mesure', href: '/reglement/points-et-mesure/', texte: 'Qui a le point ?', dessin: 'mesure' },
  { nom: 'Temps de jeu', href: '/reglement/temps-de-jeu/', texte: 'Une minute par boule', dessin: 'temps' },
  { nom: 'Cartons et sanctions', href: '/reglement/cartons-et-sanctions/', texte: 'Jaune, orange, rouge, noir', dessin: 'cartons' },
  { nom: 'Boules homologuées', href: '/reglement/boules-homologuees/', texte: 'Poids et diamètre', dessin: 'boule' }
]
export const nouveautes2027: Lien = {
  nom: 'Règlement 2027 : ce qui change',
  href: '/reglement/nouveautes-2027/',
  texte: 'Les nouvelles règles s’appliquent le 1er janvier 2027.'
}
export const lexique: Lien = { nom: 'Lexique de la pétanque', href: '/reglement/lexique/' }

export const guideConcours: Lien = {
  nom: 'Organiser un concours de pétanque de A à Z',
  href: '/guides/organiser-un-concours-de-petanque/',
  texte: 'Préparez votre concours et suivez la journée jusqu’à la remise des prix.'
}
const ressources: Colonne[] = [
  {
    titre: 'Apprendre Marca',
    liens: [
      { nom: 'Tous les tutoriels', href: '/tutoriels/', texte: 'Prenez en main Marca avec des étapes illustrées.' },
      { nom: 'Créer un concours', href: '/tutoriels/marca/creer-un-concours/', texte: 'Choisissez votre formule, puis ouvrez les inscriptions.' },
      { nom: 'Lancer une mêlée', href: '/tutoriels/marca/lancer-une-melee/', texte: 'Inscrivez les joueurs un par un et tirez leurs partenaires au sort.' },
      { nom: 'Corriger un score', href: '/tutoriels/marca/corriger-un-score/', texte: 'Retrouvez la rencontre et vérifiez le résultat enregistré.' }
    ]
  },
  {
    titre: 'Organiser et s’informer',
    liens: [
      { nom: 'Tous les guides', href: '/guides/', texte: 'Préparez votre concours avec les guides du club.' },
      { nom: 'Quelle formule choisir ?', href: '/guides/choisir-une-formule-de-concours/', texte: 'Comparez les formats selon le nombre d’équipes et le temps disponible.' },
      { nom: 'Combien de terrains prévoir ?', href: '/guides/combien-de-terrains/', texte: 'Estimez combien de parties pourront se jouer en même temps.' },
      { nom: 'Feuille de concours à imprimer', href: '/guides/feuille-de-concours-4-parties/', texte: 'Gardez une feuille prête pour noter les rencontres et les résultats de quatre tours.' },
      { nom: 'Le blog', href: '/blog/', texte: 'Retrouvez les annonces de Marca et les conseils aux clubs.' }
    ]
  }
]

const logiciels: Colonne[] = [
  { titre: 'Gérer le concours', liens: organiser.liens.filter(({ nom }) => ['Inscriptions', 'Tirage au sort', 'Saisie des scores'].includes(nom)) },
  { titre: 'Suivre les résultats', liens: partager.liens.slice(0, 3) },
  { titre: formules.titre, liens: formules.liens.filter(({ nom }) => ['Concours en 4 parties', 'Poules et phase finale', 'Mêlée'].includes(nom)) }
]

export const rubriques: Rubrique[] = [
  { id: 'logiciels', nom: 'Nos logiciels', entree: marca, colonnes: logiciels },
  { id: 'ressources', nom: 'Ressources', entree: guideConcours, colonnes: ressources }
]
export const apropos: Lien = { nom: 'À propos', href: '/a-propos/' }
export const connexion: Lien = { nom: 'Se connecter', href: '/connexion/' }
export const compte: Lien = { nom: 'Mon compte', href: '/compte/' }
export const contact: Lien = { nom: 'Contact', href: '/contact/' }
export const signaler: Lien = { nom: 'Signaler un problème', href: '/signaler/' }
export const openSource: Lien = { nom: 'Gratuit et open source', href: '/open-source/' }
export const legales: Lien[] = [
  { nom: 'Mentions légales', href: '/mentions-legales/' },
  { nom: 'Confidentialité', href: '/confidentialite/' }
]

const sections: Lien[] = [
  marca,
  { nom: 'Règlement', href: '/reglement/' },
  { nom: 'Guides', href: '/guides/' },
  { nom: 'Tutoriels', href: '/tutoriels/' },
  { nom: 'Blog', href: '/blog/' }
]
/** Fil d'Ariane d'une page : sa section, puis elle-même. */
export const filDe = (page: Lien): Lien[] => {
  const section = sections.find((s) => page.href.startsWith(s.href))
  if (!section) return [page]
  return section.href === page.href ? [section] : [section, page]
}
