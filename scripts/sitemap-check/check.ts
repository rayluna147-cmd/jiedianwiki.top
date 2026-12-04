import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const requiredFiles = [
  'sitemap-index.xml',
  'sitemap-0.xml',
  'robots.txt',
  'rss.xml',
  'search-index.json',
  'jiedianwiki2026codexkey9f8a7b6c.txt',
  'pagefind/pagefind.js',
];

const missing = requiredFiles.filter((f) => !fs.existsSync(path.join(distDir, f)));
if (missing.length > 0) {
  console.error('[SITEMAP CHECK FAILED] Missing build artifacts:', missing);
  process.exit(1);
}

const sitemapXml = fs.readFileSync(path.join(distDir, 'sitemap-0.xml'), 'utf-8');
const urlCount = (sitemapXml.match(/<loc>/g) || []).length;

console.log(`[SITEMAP CHECK PASS] sitemap-0.xml contains ${urlCount} URLs; robots.txt, rss.xml, IndexNow key & Pagefind index verified.`);
