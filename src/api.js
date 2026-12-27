import policy from '../sample/information-security-policy.md?raw';
import sop from '../sample/operations-and-incident-sop.md?raw';
import { SAMPLE_RESULTS } from '../sample/results.js';
import { PCI_CHECKLIST } from '../shared/checklist.js';
import { splitSections } from '../shared/text.js';
import { applyEvidenceRule } from '../shared/verify.js';

export async function getHealth() {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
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

export const readRequirements = (file, code) => post('/api/requirements', [file], {}, code);
export const runScan = (files, items, code) =>
  post('/api/scan', files, items ? { checklist: 'custom', items: JSON.stringify(items) } : { checklist: 'pci' }, code);

export function sampleScan() {
  const documents = [
    { name: 'information-security-policy.md', sections: splitSections(policy) },
    { name: 'operations-and-incident-sop.md', sections: splitSections(sop) },
  ];
  return {
    sample: true, warnings: [], documents: documents.map((d) => d.name), scannedAt: new Date().toISOString(),
    results: applyEvidenceRule(PCI_CHECKLIST, SAMPLE_RESULTS, documents),
  };
}
