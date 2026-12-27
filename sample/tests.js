// Accuracy tests. The expected answers were written before any AI scan ran.
import { SAMPLE_RESULTS } from './results.js';
import { VERDICT } from '../shared/verify.js';

const S = VERDICT.SATISFIED, P = VERDICT.PARTIAL, N = VERDICT.INSUFFICIENT;
const soc = [S, P, S, P, S, N, N, S, P, S, S, P, N, P, S];
const key = (list) => Object.fromEntries(list.map((v, i) => [`S${i + 1}`, v]));

export const TESTS = [
  { id: 'soc', name: 'SOC playbook', note: '15 items. A made-up freight company with planted gaps.', checklist: 'soc', docs: ['soc-playbook.md'], expected: key(soc) },
  { id: 'blank', name: 'Blank template', note: '15 items. Nothing is filled in, so nothing should pass.', checklist: 'soc', docs: ['soc-playbook-blank.md'], expected: key(soc.map(() => N)) },
  { id: 'clinic', name: 'Clinic policies', note: '38 PCI items. A made-up clinic with two documents.', checklist: 'pci', docs: ['information-security-policy.md', 'operations-and-incident-sop.md'],
    expected: Object.fromEntries(SAMPLE_RESULTS.map((r) => [r.id, r.verdict])) },
];

export function score(results, expected) {
  const misses = results.filter((r) => expected[r.id] !== r.verdict).map((r) => ({ id: r.id, title: r.title, expected: expected[r.id], got: r.verdict }));
  return { total: results.length, correct: results.length - misses.length, misses, falsePasses: misses.filter((m) => m.got === S).length };
}
