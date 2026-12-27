// The trust rule: no evidence, no pass. A verdict only survives if its quote
// really appears in the uploaded documents. Used by the server and the sample.
export const VERDICT = { SATISFIED: 'satisfied', PARTIAL: 'partial', INSUFFICIENT: 'insufficient_evidence' };
const MIN_QUOTE = 20;

export function normalize(s) {
  return String(s ?? '')
    .normalize('NFKC')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/\u00ad/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

// documents: [{ name, sections: [{ label, text }] }]
export function findQuote(documents, quote, docName, label) {
  const q = normalize(quote);
  if (q.length < MIN_QUOTE) return null;
  const hits = [];
  for (const d of documents) {
    for (const s of d.sections) {
      if (normalize(s.text).includes(q)) hits.push({ document: d.name, location: s.label });
    }
  }
  return hits.find((h) => h.document === docName && h.location === label)
    ?? hits.find((h) => h.document === docName)
    ?? hits[0]
    ?? null;
}

export function applyEvidenceRule(checklist, raw, documents) {
  const byId = new Map((Array.isArray(raw) ? raw : []).map((r) => [String(r?.id), r]));
  return checklist.map((item) => {
    const r = byId.get(String(item.id));
    const base = { ...item, citations: [], reason: '', followUp: '', downgraded: false };
    if (!r) {
      return { ...base, verdict: VERDICT.INSUFFICIENT, downgraded: true,
        reason: 'The scan returned no answer for this item.', followUp: 'Review this item by hand.' };
    }
    const citations = (Array.isArray(r.citations) ? r.citations : []).flatMap((c) => {
      const hit = findQuote(documents, c?.quote, c?.document, c?.location);
      return hit ? [{ quote: String(c.quote).trim(), ...hit }] : [];
    });
    const claimed = Object.values(VERDICT).includes(r.verdict) ? r.verdict : VERDICT.INSUFFICIENT;
    const downgraded = claimed !== VERDICT.INSUFFICIENT && citations.length === 0;
    return {
      ...base,
      citations,
      verdict: downgraded ? VERDICT.INSUFFICIENT : claimed,
      downgraded,
      reason: downgraded
        ? 'The scan claimed evidence, but the quote could not be found in your documents.'
        : String(r.reason ?? ''),
      followUp: String(r.followUp ?? '') || (downgraded ? 'Review this item by hand.' : ''),
    };
  });
}
