import { readdirSync } from 'node:fs'
import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import { nonReferencees } from './src/data/site.ts'

const site = 'https://www.pedtanca.fr'
const pagesDe = (collection) => readdirSync(new URL(`./src/content/${collection}/`, import.meta.url))
  .filter((nom) => nom.endsWith('.md'))
  .map((nom) => nom.slice(0, -3))
const anciennesFonctionnalites = Object.fromEntries(
  [...pagesDe('marca'), 'faq', 'suivi-sur-telephone', 'telecharger'].map((page) => [`/concors/${page}`, `/marca/${page}/`])
)
const anciensTutoriels = Object.fromEntries(
  pagesDe('tutoriels').map((page) => [`/tutoriels/concors/${page.replace(/-marca$/, '-concors')}`, `/tutoriels/marca/${page}/`])
)

export default defineConfig({
  site,
  trailingSlash: 'always',
  server: { host: '127.0.0.1' },
  devToolbar: { enabled: false },
  integrations: [sitemap({ filter: (page) => !nonReferencees.includes(page.replace(site, '')) })],
  // Adresses de l'ancien site. GitHub Pages n'a pas de redirections 301 : Astro génère une petite page qui renvoie vers la nouvelle.
  redirects: {
    '/concors': '/marca/',
    ...anciennesFonctionnalites,
    ...anciensTutoriels,
    '/telecharger': '/marca/telecharger/',
    '/faq': '/marca/faq/',
    '/fonctionnalites': '/marca/',
    '/fonctionnalites/inscriptions': '/marca/inscriptions/',
    '/fonctionnalites/tirage': '/marca/tirage-au-sort/',
    '/fonctionnalites/scores': '/marca/scores/',
    '/fonctionnalites/classement': '/marca/classement/',
    '/fonctionnalites/affichage-public': '/marca/ecran-public/',
    '/fonctionnalites/impression': '/marca/impression/',
    '/guides/organiser-un-concours': '/guides/organiser-un-concours-de-petanque/',
    '/guides/tete-a-tete': '/marca/tete-a-tete/',
    '/guides/doublette': '/marca/doublette/',
    '/guides/triplette': '/marca/triplette/',
    '/guides/hors-ligne': '/marca/hors-ligne/',
    '/guides/sauvegarde': '/tutoriels/marca/sauvegarder-un-concours/',
    '/blog/concors-devient-marca': '/marca/',
    '/blog/concors-premiere-version': '/blog/marca-premiere-version/',
    '/blog/concors-melee-poules-concours-b': '/blog/marca-melee-poules-concours-b/',
    '/blog/petanquemanager-pedtanca-concors': '/blog/petanquemanager-marca/',
    '/blog/nombre-de-terrains': '/guides/combien-de-terrains/',
    '/blog/equipes-impaires': '/guides/nombre-impair-d-equipes/',
    '/blog/table-de-marque': '/guides/preparer-la-table-de-marque/',
    '/blog/repartir-les-roles': '/guides/repartir-les-roles/'
  }
})
