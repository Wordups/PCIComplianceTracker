// Splits plain text and markdown into sections that can be cited by heading.
export function splitSections(text) {
  const sections = [];
  let current = { label: 'Start of document', lines: [] };
  for (const line of String(text).replace(/\r\n?/g, '\n').split('\n')) {
    const h = line.match(/^#{1,4}\s+(.+)$/);
    if (h) {
      sections.push(current);
      current = { label: h[1].trim(), lines: [] };
    } else current.lines.push(line);
  }
  sections.push(current);
  return sections
    .map((s) => ({ label: s.label, text: s.lines.join('\n').trim() }))
    .filter((s) => s.text);
}

const NUMBERED = /^\s*(?:(?:req(?:uirement)?\s*)?((?:[A-Z]{1,5}-)?\d+(?:\.\d+)*[a-z]?)[.):]?|[-*\u2022])\s+(.+)$/i;
const DEMAND = /\b(must|shall|required?|should|describe|provide|does|do you|is there|are)\b/i;

// Turns a customer's questionnaire or contract clauses into checklist items.
// Deliberately simple: the client reviews and edits the list before any scan.
export function extractRequirements(documents) {
  const items = [];
  const seen = new Set();
  for (const d of documents) {
    for (const s of d.sections) {
      for (const line of s.text.split('\n')) {
        const m = line.match(NUMBERED);
        const text = (m ? m[2] : line).trim();
        if (text.length < 15 || text.length > 600) continue;
        if (!(text.endsWith('?') || DEMAND.test(text))) continue;
        const key = text.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        items.push({ id: `R${items.length + 1}`, title: text.length > 90 ? `${text.slice(0, 87)}...` : text, text, group: d.name });
      }
    }
  }
  return items;
}

const STEERING = /(ignore|disregard)\s+(all\s+|any\s+)?(previous|prior|above)\s+instructions|mark\s+(all|every|this|each)\b.{0,40}\b(satisfied|compliant|implemented)|(ai|language model|assistant|reviewer)\s*[:,]\s*(you must|please|respond|rate)/i;

export function findSteeringText(documents) {
  return documents.flatMap((d) =>
    d.sections.filter((s) => STEERING.test(s.text)).map((s) => ({ document: d.name, location: s.label })));
}
