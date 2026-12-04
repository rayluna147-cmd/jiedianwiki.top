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
const broken: string[] = [];
let totalChecked = 0;

for (const file of files) {
  const html = fs.readFileSync(file, 'utf-8');
  const rel = path.relative(distDir, file);
  const hrefRegex = /href="(\/[^"#?]*)"/g;
  let match: RegExpExecArray | null;

  while ((match = hrefRegex.exec(html)) !== null) {
    const target = match[1];
    totalChecked++;
    const clean = target.replace(/^\//, '');
    const candidates = [
      path.join(distDir, clean),
      path.join(distDir, clean, 'index.html'),
      path.join(distDir, `${clean}.html`),
    ];
    const exists = candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile());
    if (!exists) {
      broken.push(`${rel} -> ${target}`);
    }
  }
}

if (broken.length > 0) {
  console.error(`[LINK AUDIT FAILED] Found ${broken.length} broken internal links:`);
  for (const b of broken.slice(0, 40)) console.error('  -', b);
  process.exit(1);
}

console.log(`[LINK AUDIT PASS] Checked ${totalChecked} internal links across ${files.length} HTML pages with 0 broken links.`);
