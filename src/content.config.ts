import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const dossier = (nom: string) => glob({ pattern: '**/*.md', base: `./src/content/${nom}` })
/** Champs communs à toutes les pages écrites en Markdown. */
const commun = {
  /** Grand titre de la page */
  titre: z.string(),
  /** Titre pour Google, s'il doit différer (65 caractères au plus) */
  titreGoogle: z.string().max(65).optional(),
  /** Nom court, pour le fil d'Ariane et les liens */
  nom: z.string(),
  description: z.string().min(70).max(170),
  /** Pages proposées à la fin, par leur adresse */
  voir: z.array(z.string().regex(/^\/.*\/$/)).default([]),
  ordre: z.number().default(99)
}

export const collections = {
  concors: defineCollection({
    loader: dossier('concors'),
    schema: ({ image }) => z.object({ ...commun, image: image(), alt: z.string() })
  }),
  tutoriels: defineCollection({
    loader: dossier('tutoriels'),
    schema: ({ image }) =>
      z.object({ ...commun, etape: z.enum(['Avant le concours', 'Pendant le concours', 'Après le concours']), image: image().optional(), alt: z.string().default('') })
  }),
  guides: defineCollection({
    loader: dossier('guides'),
    schema: ({ image }) => z.object({ ...commun, image: image(), alt: z.string().default('') })
  }),
  reglement: defineCollection({ loader: dossier('reglement'), schema: z.object({ ...commun, dessin: z.string().optional() }) }),
  blog: defineCollection({
    loader: dossier('blog'),
    schema: ({ image }) =>
      z.object({ ...commun, date: z.coerce.date(), rubrique: z.enum(['Nouveautés', 'Conseils', 'Vie du club']), image: image(), alt: z.string().default('') })
  })
}
