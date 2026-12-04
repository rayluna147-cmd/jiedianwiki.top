import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';

export async function GET(context: APIContext) {
  const entries = (await getCollection('wiki')).sort((a, b) => a.data.order - b.data.order);
  return rss({
    title: `${SITE.nameZh} (${SITE.nameEn}) — 网络技术与代理百科`,
    description: SITE.description,
    site: context.site || SITE.url,
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: new Date(entry.data.publishedAt),
      link: `/${entry.id.replace(/\.md$/, '')}/`,
    })),
    customData: '<language>zh-cn</language>',
  });
}
