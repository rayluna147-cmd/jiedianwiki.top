import fs from 'node:fs';
import path from 'node:path';

const KEY = process.env.INDEXNOW_KEY || 'jiedianwiki2026codexkey9f8a7b6c';
const HOST = 'jiedianwiki.top';
const execute = process.argv.includes('--execute');

const sitemapPath = path.resolve(process.cwd(), 'dist/sitemap-0.xml');
if (!fs.existsSync(sitemapPath)) {
  console.error('dist/sitemap-0.xml not found. Run npm run build first.');
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf-8');
const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: `https://${HOST}/${KEY}.txt`,
  urlList: urls,
};

if (!execute) {
  console.log(`[DRY RUN] Prepared IndexNow payload for ${urls.length} URLs. Pass --execute after production deploy to submit to Bing IndexNow.`);
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});
console.log(`IndexNow response: HTTP ${res.status} ${res.statusText}`);
