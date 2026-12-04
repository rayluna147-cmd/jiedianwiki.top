import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

function walkHtml(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const files = walkHtml(distDir);
const titles = new Map<string, string>();
const errors: string[] = [];

for (const file of files) {
  const html = fs.readFileSync(file, 'utf-8');
  const rel = path.relative(distDir, file);

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch) {
    errors.push(`${rel}: Missing <title>`);
  } else {
    const t = titleMatch[1].trim();
    if (titles.has(t)) {
      errors.push(`${rel}: Duplicate <title> "${t}" (also in ${titles.get(t)})`);
    } else {
      titles.set(t, rel);
    }
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  if (!descMatch || descMatch[1].trim().length < 20) {
    errors.push(`${rel}: Missing or too-short meta description`);
  }

  const h1Matches = html.match(/<h1[\s>]/gi) || [];
  if (h1Matches.length !== 1) {
    errors.push(`${rel}: Expected exactly 1 <h1>, found ${h1Matches.length}`);
  }

  if (!/<link\s+rel="canonical"\s+href="https:\/\/jiedianwiki\.top\//i.test(html)) {
    errors.push(`${rel}: Missing valid canonical URL`);
  }

  if (!html.includes('application/ld+json')) {
    errors.push(`${rel}: Missing JSON-LD structured data`);
  }
}

if (errors.length > 0) {
  console.error('[SEO AUDIT FAILED]');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(`[SEO AUDIT PASS] Verified ${files.length} HTML pages (unique titles, descriptions, single H1, canonical, JSON-LD).`);
