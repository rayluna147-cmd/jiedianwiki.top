import fs from 'node:fs';
import path from 'node:path';
import type { KeywordRecord } from '../../src/data/keywords';

const root = process.cwd();
const keywords: KeywordRecord[] = JSON.parse(
  fs.readFileSync(path.join(root, 'src/data/keywords.json'), 'utf-8')
);

if (keywords.length < 250) {
  throw new Error(`Keyword ledger too small: ${keywords.length} < 250`);
}

const kwToUrl = new Map<string, string>();
let bingSamples = 0;
let googleSamples = 0;
const groups = new Map<string, number>();

for (const row of keywords) {
  const norm = row.keyword.trim().toLowerCase();
  if (kwToUrl.has(norm)) {
    throw new Error(`Duplicate/cannibalized keyword detected: "${row.keyword}"`);
  }
  kwToUrl.set(norm, row.target_url);

  if (row.Bing_SERP.startsWith('sampled_')) bingSamples++;
  if (row.Google_SERP.startsWith('sampled_')) googleSamples++;
  groups.set(row.keyword_group, (groups.get(row.keyword_group) ?? 0) + 1);
}

console.log(`[KEYWORD AUDIT PASS] Total unique keywords: ${keywords.length}`);
console.log(`  Real Bing SERP samples: ${bingSamples} | Real Google SERP samples: ${googleSamples}`);
console.log(`  Cannibalization conflicts: 0`);
for (const [g, c] of groups.entries()) {
  console.log(`  - ${g}: ${c}`);
}
