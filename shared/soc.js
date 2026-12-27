// A SOC playbook checklist in original wording, based on common incident response practice.
const T = [
  ['Playbook ownership', 'The playbook names an owner and shows who approved it and when.'],
  ['Round-the-clock monitoring', 'Analysts monitor all security alerts 24 hours a day, 7 days a week.'],
  ['Severity definitions', 'Each severity level is defined so that analysts can assign it the same way.'],
  ['Critical alert response time', 'Critical alerts are acknowledged within 15 minutes.'],
  ['Escalation path', 'The playbook states which role receives alerts at each severity level.'],
  ['Log retention', 'Security logs are kept for at least 12 months.'],
  ['Response plan testing', 'The incident response plan is tested at least once a year.'],
  ['Containment steps', 'The playbook describes how to isolate devices, disable accounts and block malicious addresses.'],
  ['Evidence handling', 'Incident evidence is preserved with a documented chain of custody.'],
  ['Post-incident review', 'A documented review is held within 14 days of closing every Critical incident.'],
  ['Shift handoff', 'Open work is handed over in writing at the end of every shift.'],
  ['Detection rule review', 'Detection rules are reviewed at least every quarter.'],
  ['Customer notification', 'Affected customers are notified within 72 hours of a confirmed incident.'],
  ['Analyst training', 'Analysts are trained when hired and at least once a year after that.'],
  ['Access to SOC tools', 'Access to SOC tools requires multi-factor authentication.'],
];
export const SOC_CHECKLIST = T.map(([title, text], i) => ({ id: `S${i + 1}`, title, text, group: 'SOC playbook' }));
