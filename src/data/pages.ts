import { getCollection } from 'astro:content'
import { fr } from './site'

const adresses = { concors: '/concors/', tutoriels: '/tutoriels/concors/', guides: '/guides/', reglement: '/reglement/', blog: '/blog/' } as const
type Nom = keyof typeof adresses

/** Pages qui ne viennent pas d'un fichier Markdown, mais vers lesquelles un contenu peut renvoyer. */
const fixes: Record<string, { titre: string; description: string }> = {
  '/concors/': { titre: 'Découvrir Concors', description: 'Le logiciel gratuit pour organiser vos concours de pétanque.' },
  '/concors/telecharger/': { titre: 'Télécharger Concors', description: 'Pour Windows, Mac, Linux et tablette, ou directement en ligne.' },
  '/concors/faq/': { titre: 'Questions fréquentes sur Concors', description: 'Installation, formules, données et dépannage.' },
  '/reglement/': { titre: 'Le règlement de la pétanque', description: 'Les réponses aux questions qui reviennent sur les terrains.' },
  '/guides/': { titre: 'Tous les guides', description: 'Des conseils pour organiser vos concours, avec ou sans logiciel.' },
  '/tutoriels/': { titre: 'Tous les tutoriels', description: 'Apprendre Concors, un geste à la fois.' },
  '/a-propos/': { titre: 'L’histoire de PedTanca', description: 'Un projet né dans un club de pétanque.' },
  '/blog/': { titre: 'Le blog', description: 'Les nouveautés de Concors et des conseils pour vos concours.' },
  '/signaler/': { titre: 'Un problème ? Une idée ?', description: 'Dites-nous ce qui coince, ou ce qui vous manque.' },
  '/confidentialite/': { titre: 'Vos données, en clair', description: 'Ce qui est enregistré, où, et pendant combien de temps.' },
  '/contact/': { titre: 'Nous écrire', description: 'Une question, une remarque, une proposition.' },
  '/guides/feuille-de-concours-4-parties/': { titre: 'Feuille de concours en 4 parties', description: 'Un tableau gratuit à imprimer, pour tenir un concours sur papier.' }
}

/** Retrouve le titre et la description des pages citées. Une adresse inconnue arrête la construction du site. */
export async function voirAussi(liens: string[]) {
  const connues = new Map(Object.entries(fixes))
  for (const nom of Object.keys(adresses) as Nom[]) {
    for (const { id, data } of await getCollection(nom)) connues.set(`${adresses[nom]}${id}/`, data)
  }
  return liens.map((href) => {
    const page = connues.get(href)
    if (!page) throw new Error(`Lien « voir » inconnu : ${href}`)
    return { href, titre: fr(page.titre), description: fr(page.description) }
  })
}

export const jour = (date: Date) => date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/^1 /, '1er ')
/** Articles du blog, du plus récent au plus ancien. */
export const articles = async () => (await getCollection('blog')).sort((a, b) => +b.data.date - +a.data.date || a.id.localeCompare(b.id))
export const parOrdre = <T extends { data: { ordre: number } }>(entrees: T[]) => entrees.sort((a, b) => a.data.ordre - b.data.ordre)
