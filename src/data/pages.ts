import { getCollection } from 'astro:content'
import type { ImageMetadata } from 'astro'
import poules from '../assets/captures/poules.png'
import suivi from '../assets/captures/suivi-qr-code.png'
import benevoles from '../assets/illustrations/benevoles.webp'
import boules from '../assets/illustrations/boules.webp'
import concours from '../assets/illustrations/concours.webp'
import essai from '../assets/illustrations/essai.webp'
import papier from '../assets/illustrations/papier.webp'
import table from '../assets/illustrations/table.webp'
import terrains from '../assets/illustrations/terrains.webp'
import { fr } from './site'

const adresses = { concors: '/concors/', tutoriels: '/tutoriels/concors/', guides: '/guides/', reglement: '/reglement/', blog: '/blog/' } as const
type Nom = keyof typeof adresses
interface Page { titre: string; description: string; image?: ImageMetadata; dessin?: string }

/** Pages qui ne viennent pas d'un fichier Markdown, mais vers lesquelles un contenu peut renvoyer. */
const fixes: Record<string, Page> = {
  '/concors/': { titre: 'Découvrir Concors', description: 'Le logiciel gratuit pour organiser vos concours de pétanque.', image: poules },
  '/concors/suivi-sur-telephone/': { titre: 'Le concours sur le téléphone des joueurs', description: 'Les joueurs scannent un QR code pour suivre leurs rencontres et le classement.', image: suivi },
  '/concors/telecharger/': { titre: 'Télécharger Concors', description: 'Installez Concors sur ordinateur ou ouvrez-le dans le navigateur.', image: essai },
  '/concors/faq/': { titre: 'Questions fréquentes sur Concors', description: 'Trouvez les réponses à vos questions sur l’installation et la gestion du concours.', dessin: 'aide' },
  '/reglement/': { titre: 'Le règlement de la pétanque', description: 'Les réponses aux questions qui reviennent sur les terrains.', image: boules },
  '/guides/': { titre: 'Tous les guides', description: 'Des conseils pour organiser vos concours, avec ou sans logiciel.', image: terrains },
  '/tutoriels/': { titre: 'Tous les tutoriels', description: 'Suivez les étapes pour prendre en main Concors.', image: table },
  '/a-propos/': { titre: 'L’histoire de PedTanca', description: 'Un projet né dans un club de pétanque.', image: benevoles },
  '/blog/': { titre: 'Le blog', description: 'Les nouveautés de Concors et des conseils pour vos concours.', image: concours },
  '/signaler/': { titre: 'Un problème ? Une idée ?', description: 'Dites-nous ce qui coince, ou ce qui vous manque.', dessin: 'bulle' },
  '/confidentialite/': { titre: 'Vos données, en clair', description: 'Ce qui est enregistré, où, et pendant combien de temps.', dessin: 'cadenas' },
  '/contact/': { titre: 'Nous écrire', description: 'Écrivez-nous au sujet de PedTanca ou de votre club.', dessin: 'lettre' },
  '/guides/feuille-de-concours-4-parties/': { titre: 'Feuille de concours en 4 parties', description: 'Imprimez le tableau pour tenir un concours en quatre parties sur papier.', image: papier }
}

/** Pages du règlement sans thème : leur dessin ne sert qu'aux liens, pas à l'index du règlement. */
const dessins: Record<string, string> = { '/reglement/lexique/': 'livre', '/reglement/nouveautes-2027/': 'calendrier' }

/** Photos de rechange, quand deux pages citées ensemble ont la même image. */
const rechanges = [table, concours, benevoles]

/** Retrouve le titre, la description et le visuel des pages citées. Une adresse inconnue arrête la construction du site. */
export async function voirAussi(liens: string[]) {
  const connues = new Map<string, Page>(Object.entries(fixes))
  for (const nom of Object.keys(adresses) as Nom[]) {
    for (const { id, data } of await getCollection(nom)) connues.set(`${adresses[nom]}${id}/`, data)
  }
  const vues = new Set<string>()
  return liens.map((href) => {
    const page = connues.get(href)
    if (!page) throw new Error(`Lien « voir » inconnu : ${href}`)
    const dessin = page.dessin ?? dessins[href]
    if (!page.image && !dessin) throw new Error(`Lien « voir » sans image ni dessin : ${href}`)
    const image = page.image && vues.has(page.image.src) ? rechanges.find((r) => !vues.has(r.src)) ?? page.image : page.image
    if (image) vues.add(image.src)
    return { href, titre: fr(page.titre), description: fr(page.description), image, dessin }
  })
}

export const jour = (date: Date) => date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/^1 /, '1er ')
/** Articles du blog, du plus récent au plus ancien. */
export const articles = async () => (await getCollection('blog')).sort((a, b) => +b.data.date - +a.data.date || a.id.localeCompare(b.id))
export const parOrdre = <T extends { data: { ordre: number } }>(entrees: T[]) => entrees.sort((a, b) => a.data.ordre - b.data.ordre)
