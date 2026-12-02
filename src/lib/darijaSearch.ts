/**
 * Language-aware search normalization for English, French, Arabic, and Moroccan Darija / Arabizi.
 * Never alters stored original messages; strictly used for indexing & matching search queries.
 */

const ARABIC_DIACRITICS_RE = /[\u064B-\u065F\u0670\u0640]/g;

const DARIJA_SYNONYMS: Array<[string, string]> = [
  ['3afak', 'afak'],
  ['afak', 'afak'],
  ['عافاك', 'afak'],
  ['bzaf', 'bzaf'],
  ['bzzaf', 'bzaf'],
  ['bezaf', 'bzaf'],
  ['بزاف', 'bzaf'],
  ['labas', 'labas'],
  ['la bas', 'labas'],
  ['لاباس', 'labas'],
  ['kanbghik', 'kanbghik'],
  ['knbghik', 'kanbghik'],
  ['كنبغيك', 'kanbghik'],
  ['twahachtek', 'twahachtek'],
  ['twahechtek', 'twahachtek'],
  ['توحشتك', 'twahachtek'],
  ['chokran', 'chokran'],
  ['shokran', 'chokran'],
  ['شكرا', 'chokran'],
  ['sbah', 'sbah'],
  ['sabah', 'sbah'],
  ['صباح', 'sbah'],
  ['atay', 'atay'],
  ['أتاي', 'atay'],
  ['اتاي', 'atay'],
];

export function normalizeSearchText(input: string): string {
  if (!input) return '';

  let s = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // Latin accents
    .replace(ARABIC_DIACRITICS_RE, '') // Arabic tashkeel + tatweel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');

  // Check exact known Darija / Arabic terms before digit normalization
  for (const [variant, canonical] of DARIJA_SYNONYMS) {
    if (s.includes(variant)) {
      s = s.split(variant).join(` ${canonical} `);
    }
  }

  // Arabizi numeric & digraph normalization
  s = s
    .replace(/3/g, 'a')
    .replace(/7/g, 'h')
    .replace(/5/g, 'kh')
    .replace(/9/g, 'q')
    .replace(/2/g, 'a')
    .replace(/8/g, 'gh')
    .replace(/sh/g, 'ch')
    .replace(/ou/g, 'u')
    .replace(/oo/g, 'u')
    .replace(/(.)\1+/g, '$1') // collapse repeated chars: bzzaf -> bzaf
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return s;
}

export function matchesMultilingualQuery(haystack: string, query: string): boolean {
  const cleanQuery = query.trim();
  if (!cleanQuery) return true;

  if (haystack.toLowerCase().includes(cleanQuery.toLowerCase())) {
    return true;
  }

  const normHaystack = normalizeSearchText(haystack);
  const normQuery = normalizeSearchText(cleanQuery);
  if (!normQuery) return true;

  const tokens = normQuery.split(' ').filter(Boolean);
  return tokens.every((tok) => normHaystack.includes(tok));
}
