import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { WikiEntrySchema } from './schemas/wiki';

const wiki = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/wiki' }),
  schema: WikiEntrySchema,
});

export const collections = {
  wiki,
};
