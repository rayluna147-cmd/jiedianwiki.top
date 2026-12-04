import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { ALL_BRANDS } from '../data/brands';
import { GLOSSARY } from '../data/glossary';
import { KEYWORD_LEDGER } from '../data/keywords';

export const GET: APIRoute = async () => {
  const entries = await getCollection('wiki');

  const items = [
    ...entries.map((entry) => ({
      type: `百科 · ${entry.data.entryCode}`,
      title: entry.data.title,
      subtitle: entry.data.description,
      href: `/${entry.id.replace(/\.md$/, '')}/`,
      keywords: [entry.data.primaryKeyword, ...entry.data.secondaryKeywords].join(' '),
    })),
    ...ALL_BRANDS.map((brand) => ({
      type: '品牌档案',
      title: brand.brand_name,
      subtitle: `${brand.positioning} · ${brand.prices}`,
      href: `/brands/${brand.brand_slug}/`,
      keywords: `${brand.brand_name} ${brand.brand_slug} ${brand.routes.join(' ')} ${brand.protocols.join(' ')}`,
    })),
    ...GLOSSARY.map((g) => ({
      type: `术语 · ${g.category}`,
      title: `${g.term} (${g.en})`,
      subtitle: g.definition,
      href: g.relatedHref,
      keywords: `${g.term} ${g.en} ${g.category}`,
    })),
    ...KEYWORD_LEDGER.slice(0, 120).map((k) => ({
      type: '关键词索引',
      title: k.keyword,
      subtitle: `${k.keyword_group} · 映射至 ${k.target_url}`,
      href: k.target_url,
      keywords: `${k.keyword} ${k.related_keywords.join(' ')}`,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
