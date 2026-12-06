import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const outDir = path.join(root, 'docs', 'seo');
const outFile = path.join(outDir, 'title-audit.csv');

interface KwRow {
  keyword: string;
  target_url: string;
  priority: string;
}

const keywords: KwRow[] = JSON.parse(
  fs.readFileSync(path.join(root, 'src/data/keywords.json'), 'utf-8')
);

const urlToPrimaryKw = new Map<string, string>();
for (const k of keywords) {
  if (!urlToPrimaryKw.has(k.target_url)) {
    urlToPrimaryKw.set(k.target_url, k.keyword);
  }
}

function walkHtml(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function decodeEntities(str: string): string {
  return str
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(str: string): string {
  return decodeEntities(str.replace(/<[^>]+>/g, ' '));
}

function csvEscape(val: string): string {
  return `"${val.replaceAll('"', '""')}"`;
}

const htmlFiles = walkHtml(distDir).sort();
const seenTitles = new Map<string, string>();
const rows: string[] = [
  'URL,HTML Title,H1,Meta Description,Canonical,Primary Keyword,Status',
];

let failedCount = 0;

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf-8');
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  const urlPath = rel === 'index.html' ? '/' : `/${rel.replace(/index\.html$/, '')}`;

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeEntities(titleMatch[1]) : '';

  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  const h1 = h1Matches.length > 0 ? stripTags(h1Matches[0][1]) : '';

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const desc = descMatch ? decodeEntities(descMatch[1]) : '';

  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const canonical = canonMatch ? canonMatch[1].trim() : '';

  const ogTitleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]*)"/i);
  const ogTitle = ogTitleMatch ? decodeEntities(ogTitleMatch[1]) : '';

  const ogImgMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/i);
  const ogImg = ogImgMatch ? ogImgMatch[1].trim() : '';

  const issues: string[] = [];
  if (!title) issues.push('missing_title');
  if (seenTitles.has(title)) issues.push(`duplicate_title(${seenTitles.get(title)})`);
  else if (title) seenTitles.set(title, urlPath);

  if (h1Matches.length !== 1) issues.push(`h1_count_${h1Matches.length}`);
  if (!desc || desc.length < 20) issues.push('weak_description');
  if (!canonical.startsWith('https://jiedianwiki.top/')) issues.push('invalid_canonical');
  if (!ogTitle || ogTitle !== title) issues.push('og_title_mismatch');
  if (!ogImg) issues.push('missing_og_image');

  if (urlPath === '/') {
    const expectedTitle = '机场推荐｜2026稳定机场、性价比机场与选择指南 - 节点志';
    const expectedH1 = '机场推荐：2026稳定机场、性价比机场与选择指南';
    if (title !== expectedTitle) issues.push(`home_title_mismatch`);
    if (h1 !== expectedH1) issues.push(`home_h1_mismatch`);
  }

  const status = issues.length === 0 ? 'PASS' : `FAIL:${issues.join('|')}`;
  if (issues.length > 0) failedCount++;

  const primaryKw =
    urlToPrimaryKw.get(urlPath) ||
    (urlPath.startsWith('/brands/') ? `${h1.replace(/ 品牌技术档案$/, '')}` : h1.slice(0, 24));

  rows.push(
    [
      csvEscape(urlPath),
      csvEscape(title),
      csvEscape(h1),
      csvEscape(desc),
      csvEscape(canonical),
      csvEscape(primaryKw),
      csvEscape(status),
    ].join(',')
  );
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, '\uFEFF' + rows.join('\n') + '\n', 'utf-8');

console.log(`[TITLE AUDIT] Generated ${outFile} (${htmlFiles.length} pages, failed=${failedCount})`);
if (failedCount > 0) {
  console.error('Some pages failed title audit. Check docs/seo/title-audit.csv');
  process.exit(1);
}
