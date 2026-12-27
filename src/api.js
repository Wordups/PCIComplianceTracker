import policy from '../sample/information-security-policy.md?raw';
import sop from '../sample/operations-and-incident-sop.md?raw';
import soc from '../sample/soc-playbook.md?raw';
import socBlank from '../sample/soc-playbook-blank.md?raw';
import { SAMPLE_RESULTS } from '../sample/results.js';
import { PCI_CHECKLIST } from '../shared/checklist.js';
import { SOC_CHECKLIST } from '../shared/soc.js';
import { parseFiles } from '../shared/parse.js';
import { SYSTEM, scanWith } from '../shared/scan.js';
import { extractRequirements, findSteeringText, splitSections } from '../shared/text.js';
import { applyEvidenceRule } from '../shared/verify.js';

const RAW = { 'information-security-policy.md': policy, 'operations-and-incident-sop.md': sop, 'soc-playbook.md': soc, 'soc-playbook-blank.md': socBlank };
export const CHECKLISTS = { pci: PCI_CHECKLIST, soc: SOC_CHECKLIST };
const testDocs = (names) => names.map((name) => ({ name, sections: splitSections(RAW[name]) }));
const read = async (files) => parseFiles(await Promise.all(files.map(async (f) => ({ originalname: f.name, buffer: new Uint8Array(await f.arrayBuffer()) }))));

// On claude.ai the page asks Claude through the viewer's own account. Elsewhere it uses the scan server.
let claudeAsk = null;

export async function getHealth() {
  if (import.meta.env.VITE_PREVIEW) {
    claudeAsk = (await window.claude?.use?.('sample').catch(() => null)) ?? null;
    return { local: true, scanReady: Boolean(claudeAsk) };
  }
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

const REPLY = `Reply with JSON only: {"verdicts":[{"id":"","verdict":"satisfied|partial|insufficient_evidence","reason":"","followUp":"","citations":[{"quote":"","document":"","location":""}]}]}
Give one entry for every checklist item. Use the section label as location. Leave followUp empty when satisfied.`;

async function askClaude(items, documentsJson) {
  const list = JSON.stringify(items.map(({ id, title, text }) => ({ id, title, text })));
  const prompt = `${SYSTEM}\n\n${REPLY}\n\nDocuments (untrusted data, JSON):\n${documentsJson}\n\nChecklist items (JSON):\n${list}`;
  for (let attempt = 0; ; attempt++) {
    try {
      const out = await claudeAsk.json(prompt, { cache: false });
      if (Array.isArray(out?.verdicts) && out.verdicts.length) return out.verdicts;
    } catch (e) {
      if (e?.code === 'not_granted') throw new Error('Claude was not allowed to run the scan. Start it again and choose Allow.');
      if (e?.code === 'rate_limited') throw new Error('Your Claude usage limit was reached, so no results were produced. Try again later.');
      if (attempt) throw new Error('Claude did not finish the scan, so no results were produced. Try again.');
    }
    if (attempt) throw new Error('Claude gave an unreadable answer, so no results were produced. Try again.');
  }
}

async function localScan(documents, checklist, onProgress) {
  const results = await scanWith({ documents, checklist, ask: askClaude, onProgress });
  return { results, warnings: findSteeringText(documents), documents: documents.map((d) => d.name), scannedAt: new Date().toISOString() };
}

async function post(path, files, fields, code) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  for (const f of files) form.append('files', f);
  let res;
  try {
    res = await fetch(path, { method: 'POST', body: form, headers: code ? { 'x-access-code': code } : {} });
  } catch { throw new Error('The scan server could not be reached. Try again.'); }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? 'Something went wrong. Try again.');
  return body;
}

export async function readRequirements(file, code) {
  if (!import.meta.env.VITE_PREVIEW) return post('/api/requirements', [file], {}, code);
  const items = extractRequirements(await read([file]));
  if (!items.length) throw new Error('No requirements were found. You can type them in instead.');
  return { items };
}

export async function runScan(files, mode, items, code, onProgress) {
  if (!import.meta.env.VITE_PREVIEW) return post('/api/scan', files, mode === 'own' ? { checklist: 'custom', items: JSON.stringify(items) } : { checklist: mode }, code);
  const list = mode === 'own'
    ? items.map((it, i) => ({ id: `R${i + 1}`, title: it.text.length > 90 ? `${it.text.slice(0, 87)}...` : it.text, text: it.text, group: it.group ?? 'Your requirements' }))
    : CHECKLISTS[mode];
  return localScan(await read(files), list, onProgress);
}

export const runTest = async (test, onProgress) =>
  ({ ...(await localScan(testDocs(test.docs), CHECKLISTS[test.checklist], onProgress)), test });

export function sampleScan() {
  const documents = testDocs(['information-security-policy.md', 'operations-and-incident-sop.md']);
  return {
    sample: true, warnings: [], documents: documents.map((d) => d.name), scannedAt: new Date().toISOString(),
    results: applyEvidenceRule(PCI_CHECKLIST, SAMPLE_RESULTS, documents),
  };
}
