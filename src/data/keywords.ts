import keywordsRaw from './keywords.json';

export interface KeywordRecord {
  keyword: string;
  keyword_group: string;
  search_intent: 'informational' | 'commercial' | 'navigational' | 'transactional';
  target_url: string;
  content_type: string;
  related_keywords: string[];
  priority: 'P0' | 'P1' | 'P2';
  Bing_SERP: string;
  Google_SERP: string;
  competitors: string[];
  content_gap: string;
  last_checked: string;
  status: string;
}

export const KEYWORD_LEDGER: KeywordRecord[] = keywordsRaw as KeywordRecord[];

export function getKeywordsByUrl(url: string): KeywordRecord[] {
  return KEYWORD_LEDGER.filter((k) => k.target_url === url);
}

export function getKeywordStats() {
  const byGroup = new Map<string, number>();
  let bingSamples = 0;
  let googleSamples = 0;
  for (const k of KEYWORD_LEDGER) {
    byGroup.set(k.keyword_group, (byGroup.get(k.keyword_group) ?? 0) + 1);
    if (k.Bing_SERP.startsWith('sampled_')) bingSamples++;
    if (k.Google_SERP.startsWith('sampled_')) googleSamples++;
  }
  return {
    total: KEYWORD_LEDGER.length,
    bingSamples,
    googleSamples,
    groups: Array.from(byGroup.entries()).map(([group, count]) => ({ group, count })),
  };
}
