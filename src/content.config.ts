import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const faq = z.array(z.object({ q: z.string(), a: z.string() })).default([]);

/** Une page par motif de consultation, optimisée « motif + ville ». */
const motifs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/motifs' }),
  schema: z.object({
    /** Balise <title> : 60 caractères max, mot-clé au début. */
    title: z.string().max(60),
    /** Meta description : 160 caractères max. */
    description: z.string().max(160),
    h1: z.string(),
    /** Libellé court (menus, listes). */
    nom: z.string(),
    /** Une phrase pour les listes de motifs. */
    resume: z.string(),
    ordre: z.number(),
    photo: z.enum(['seance', 'cabinet', 'portrait', 'facade']).default('seance'),
    photoAlt: z.string(),
    /** Signes qui imposent de consulter d'abord un médecin (affichés dans un encadré). */
    alertes: z.array(z.string()).min(1),
    faq,
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().max(60),
    h1: z.string().optional(),
    description: z.string().max(160),
    date: z.coerce.date(),
    maj: z.coerce.date().optional(),
    /** Page motif vers laquelle l'article renvoie. */
    motif: reference('motifs'),
    faq,
  }),
});

export const collections = { motifs, blog };
