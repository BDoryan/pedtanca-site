export const site = {
  nom: 'PedTanca',
  description:
    'PedTanca développe des logiciels libres et gratuits pour les clubs de pétanque. Découvrez Concors, pour organiser vos concours, et le règlement expliqué simplement.',
  /** La version en ligne de Concors ne change pas d'adresse : les concours y sont enregistrés dans le navigateur. */
  appConcors: 'https://www.pedtanca.fr/app/',
  codeConcors: 'https://github.com/BDoryan/pedtanca-concors',
  codeSite: 'https://github.com/BDoryan/pedtanca-site',
  versions: 'https://github.com/BDoryan/pedtanca-concors/releases',
  auteur: { nom: 'Doryan Bessiere', url: 'https://www.doryanbessiere.fr' }
}

/** Pages utiles aux visiteurs, mais sans intérêt dans Google. */
export const nonReferencees = ['/contact/', '/signaler/', '/connexion/', '/inscription/', '/mot-de-passe-oublie/', '/nouveau-mot-de-passe/', '/compte/', '/compte/verifier/', '/mentions-legales/', '/confidentialite/', '/newsletter/', '/newsletter/confirmer/', '/newsletter/desinscription/']

/** Espaces insécables avant la ponctuation double, à la française. */
export const fr = (texte: string) =>
  texte.replace(/(concours|du|le|un) ([AB])\b(?![’'])/g, '$1\u00a0$2').replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
