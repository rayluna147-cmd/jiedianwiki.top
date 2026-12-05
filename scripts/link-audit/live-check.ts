import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const baseUrl = process.env.CHECK_BASE_URL || 'http://127.0.0.1:4322';

function walk(dir: string, ext: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, ext, out);
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

const htmlFiles = walk(distDir, '.html');
const uniqueLinks = new Set<string>();
let totalLinkRefs = 0;

for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf-8');
  for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    totalLinkRefs++;
    uniqueLinks.add(m[1]);
  }
}

const sorted = [...uniqueLinks].sort();
let ok = 0;
const failed: string[] = [];

for (const u of sorted) {
  try {
    const res = await fetch(`${baseUrl}${u}`);
    if (res.status === 200) {
      ok++;
    } else {
      failed.push(`${u} -> HTTP ${res.status}`);
    }
  } catch (err) {
    failed.push(`${u} -> ERR ${err instanceof Error ? err.message : String(err)}`);
  }
}

console.log(`=== LIVE INTERNAL LINK CHECK (${baseUrl}) ===`);
console.log(`Total HTML pages: ${htmlFiles.length}`);
console.log(`Total internal link references: ${totalLinkRefs}`);
console.log(`Unique internal URLs tested: ${sorted.length}`);
console.log(`HTTP 200 OK: ${ok} | Failed: ${failed.length}`);
if (failed.length > 0) {
  console.log('Failed URLs:');
  for (const f of failed) console.log('  -', f);
}

const mds = walk(path.resolve(process.cwd(), 'src/content/wiki'), '.md').sort();
let reviewsDone = 0;
let wiki10kDone = 0;
const pending: string[] = [];

for (const f of mds) {
  const rel = path.relative(path.resolve(process.cwd(), 'src/content/wiki'), f).replace(/\\/g, '/');
  const cjk = (fs.readFileSync(f, 'utf-8').match(/[\u4e00-\u9fff]/g) || []).length;
  const isReview = ['recommend.md', 'ladder.md', 'ranking.md'].includes(rel);
  if (isReview) {
    if (cjk >= 4800) reviewsDone++;
    else pending.push(`${rel} (${cjk})`);
  } else {
    if (cjk >= 9000) wiki10kDone++;
    else pending.push(`${rel} (${cjk})`);
  }
}

console.log(`\n=== ARTICLE EXPANSION PROGRESS ===`);
console.log(`Review articles (~5k target): ${reviewsDone}/3 done`);
console.log(`Keyword wiki articles (~10k target): ${wiki10kDone}/34 done`);
if (pending.length > 0) {
  console.log(`Remaining to expand (${pending.length}): ${pending.join(', ')}`);
}
