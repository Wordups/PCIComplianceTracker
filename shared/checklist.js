// The PCI readiness checklist: control wording only. The demo statuses and
// evidence in requirements.js are deliberately dropped here.
import { ALL_CONTROLS } from '../src/data/requirements.js';

export const PCI_CHECKLIST = ALL_CONTROLS.map((c) => ({
  id: c.ref,
  title: c.title,
  text: c.desc,
  group: `${c.requirementId}. ${c.requirementTitle}`,
}));
