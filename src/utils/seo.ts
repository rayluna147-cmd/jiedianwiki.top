import { SITE } from '../data/site';

export interface BreadcrumbItem {
  name: string;
  href: string;
}

export function buildCanonical(pathname: string): string {
  const base = (import.meta.env.PUBLIC_SITE_URL || SITE.url).replace(/\/$/, '');
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const withSlash = clean.endsWith('/') || clean.includes('.') ? clean : `${clean}/`;
  return `${base}${withSlash}`;
}

export function isPreviewEnv(): boolean {
  return import.meta.env.PUBLIC_IS_PREVIEW === 'true';
}

export function buildOrganizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: `${SITE.nameZh} (${SITE.nameEn})`,
    alternateName: [SITE.nameZh, SITE.nameEn],
    url: SITE.url,
    logo: `${SITE.url}/favicon.svg`,
    description: SITE.description,
  };
}

export function buildWebSiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: `${SITE.nameZh} · ${SITE.nameEn}`,
    url: SITE.url,
    description: SITE.description,
    inLanguage: 'zh-CN',
  };
}

export function buildBreadcrumbLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonical(item.href),
    })),
  };
}

export function buildArticleLd(opts: {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  updatedAt: string;
  author: string;
  keywords?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: opts.title,
    description: opts.description,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': opts.url,
    },
    datePublished: opts.publishedAt,
    dateModified: opts.updatedAt,
    inLanguage: 'zh-CN',
    author: {
      '@type': 'Organization',
      name: opts.author,
    },
    publisher: {
      '@type': 'Organization',
      name: `${SITE.nameZh} (${SITE.nameEn})`,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE.url}/favicon.svg`,
      },
    },
    keywords: opts.keywords?.join(', '),
  };
}

export function buildFaqLd(faqs: { question: string; answer: string }[]) {
  if (!faqs.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}

export function buildItemListLd(name: string, items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: buildCanonical(item.href),
    })),
  };
}
