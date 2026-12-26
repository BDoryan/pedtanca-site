import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import { nonReferencees } from './src/data/site.ts'

const site = 'https://www.pedtanca.fr'

export default defineConfig({
  site,
  trailingSlash: 'always',
  server: { host: '127.0.0.1' },
  devToolbar: { enabled: false },
  integrations: [sitemap({ filter: (page) => !nonReferencees.includes(page.replace(site, '')) })],
  // Adresses de l'ancien site. GitHub Pages n'a pas de redirections 301 : Astro génère une petite page qui renvoie vers la nouvelle.
  redirects: {
    '/telecharger': '/concors/telecharger/',
    '/faq': '/concors/faq/',
    '/fonctionnalites': '/concors/',
    '/fonctionnalites/inscriptions': '/concors/inscriptions/',
    '/fonctionnalites/tirage': '/concors/tirage-au-sort/',
    '/fonctionnalites/scores': '/concors/scores/',
    '/fonctionnalites/classement': '/concors/classement/',
    '/fonctionnalites/affichage-public': '/concors/ecran-public/',
    '/fonctionnalites/impression': '/concors/impression/',
    '/guides/organiser-un-concours': '/guides/organiser-un-concours-de-petanque/',
    '/guides/tete-a-tete': '/concors/tete-a-tete/',
    '/guides/doublette': '/concors/doublette/',
    '/guides/triplette': '/concors/triplette/',
    '/guides/hors-ligne': '/concors/hors-ligne/',
    '/guides/sauvegarde': '/tutoriels/concors/sauvegarder-un-concours/',
    '/blog/nombre-de-terrains': '/guides/combien-de-terrains/',
    '/blog/equipes-impaires': '/guides/nombre-impair-d-equipes/',
    '/blog/table-de-marque': '/guides/preparer-la-table-de-marque/',
    '/blog/repartir-les-roles': '/guides/repartir-les-roles/'
  }
})
