import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { articles } from '../data/pages'

export const GET = async (contexte: APIContext) =>
  rss({
    title: 'Le blog de PedTanca',
    description: 'Les nouveautés des logiciels PedTanca et des conseils pour vos concours de pétanque.',
    site: contexte.site!,
    customData: '<language>fr-fr</language>',
    items: (await articles()).map(({ id, data }) => ({ title: data.titre, description: data.description, pubDate: data.date, categories: [data.rubrique], link: `/blog/${id}/` }))
  })
