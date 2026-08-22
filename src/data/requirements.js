// PCI DSS v4.0.1's 12 requirement titles are the standard's public structure —
// used by every real GRC tool. Control descriptions below are original
// paraphrasing of common control themes, not reproductions of the standard's
// copyrighted testing-procedure text.

export const STATUS = {
  IMPLEMENTED: 'implemented',
  PARTIAL: 'partial',
  GAP: 'gap',
  NOT_ASSESSED: 'not_assessed',
};

const day = (n) => Date.now() + n * 24 * 60 * 60 * 1000;

export const REQUIREMENTS = [
  {
    id: 1,
    title: 'Install and Maintain Network Security Controls',
    controls: [
      { ref: '1.1', title: 'Network security control policy review cadence', desc: 'Firewall/NSC governance policy is documented, approved, and reviewed on a defined cycle.', status: STATUS.IMPLEMENTED, owner: 'Network Eng', lastAssessed: day(-40), evidence: 'Policy doc v3.2, approved 2026-06, annual review scheduled.' },
      { ref: '1.2', title: 'Network segmentation validation', desc: 'CDE segmentation from out-of-scope networks is validated by independent testing.', status: STATUS.PARTIAL, owner: 'Network Eng', lastAssessed: day(-95), evidence: 'Segmentation test run 2026-05; two flat VLANs flagged, remediation in progress.', remediationDue: day(9), remediationPlan: 'Re-segment flagged VLANs, re-test before Q3 close.' },
      { ref: '1.3', title: 'NSC ruleset review', desc: 'Firewall and router rulesets reviewed at least every six months for unnecessary rules.', status: STATUS.GAP, owner: 'Network Eng', lastAssessed: day(-210), evidence: 'Last review 7 months overdue.', remediationDue: day(-14), remediationPlan: 'Schedule ruleset review with network team; overdue.' },
    ],
  },
  {
    id: 2,
    title: 'Apply Secure Configurations to All System Components',
    controls: [
      { ref: '2.1', title: 'Vendor-default credential elimination', desc: 'Default vendor accounts/passwords changed or disabled before systems enter production.', status: STATUS.IMPLEMENTED, owner: 'Infra', lastAssessed: day(-30), evidence: 'Build pipeline enforces credential rotation pre-deploy; sampled 15/15 pass.' },
      { ref: '2.2', title: 'System hardening baseline coverage', desc: 'CIS-aligned hardening baseline applied consistently across in-scope system components.', status: STATUS.PARTIAL, owner: 'Infra', lastAssessed: day(-60), evidence: 'Baseline applied to 92% of CDE hosts; 8% legacy hosts pending.', remediationDue: day(30), remediationPlan: 'Retire or re-baseline remaining legacy hosts.' },
      { ref: '2.3', title: 'Wireless configuration hardening', desc: 'Wireless environments touching the CDE use strong encryption and non-default credentials.', status: STATUS.IMPLEMENTED, owner: 'Network Eng', lastAssessed: day(-45), evidence: 'WPA3-Enterprise confirmed on all CDE-adjacent SSIDs.' },
    ],
  },
  {
    id: 3,
    title: 'Protect Stored Account Data',
    controls: [
      { ref: '3.1', title: 'Data retention and disposal policy', desc: 'Stored account data limited to defined business/legal retention need, with disposal procedures.', status: STATUS.IMPLEMENTED, owner: 'GRC', lastAssessed: day(-20), evidence: 'Retention schedule current; disposal logs sampled for Q2.' },
      { ref: '3.2', title: 'Sensitive authentication data non-retention', desc: 'No sensitive authentication data stored post-authorization, including in logs.', status: STATUS.IMPLEMENTED, owner: 'App Sec', lastAssessed: day(-25), evidence: 'Log-scrubbing filters verified across payment services.' },
      { ref: '3.3', title: 'PAN rendered unreadable at rest', desc: 'Primary account number is tokenized or strongly encrypted wherever stored.', status: STATUS.NOT_ASSESSED, owner: 'App Sec', lastAssessed: null, evidence: 'New payment microservice not yet included in assessment scope.', remediationDue: day(21), remediationPlan: 'Add service to Q3 assessment scope.' },
    ],
  },
  {
    id: 4,
    title: 'Protect Cardholder Data with Strong Cryptography During Transmission',
    controls: [
      { ref: '4.1', title: 'Strong cryptography for CHD in transit', desc: 'TLS 1.2+ enforced for cardholder data transmitted over open/public networks.', status: STATUS.IMPLEMENTED, owner: 'App Sec', lastAssessed: day(-15), evidence: 'TLS scan shows no weak-cipher endpoints in scope.' },
      { ref: '4.2', title: 'PAN never sent via end-user messaging', desc: 'Controls prevent PAN transmission via email, chat, or SMS.', status: STATUS.IMPLEMENTED, owner: 'App Sec', lastAssessed: day(-15), evidence: 'DLP rule active on outbound mail/chat gateways.' },
    ],
  },
  {
    id: 5,
    title: 'Protect All Systems and Networks from Malicious Software',
    controls: [
      { ref: '5.1', title: 'Anti-malware deployment coverage', desc: 'Anti-malware deployed on all applicable system components.', status: STATUS.IMPLEMENTED, owner: 'Endpoint Sec', lastAssessed: day(-10), evidence: '100% agent coverage confirmed via EDR console.' },
      { ref: '5.2', title: 'Anti-malware currency and operation', desc: 'Anti-malware definitions and engines kept current and actively running.', status: STATUS.IMPLEMENTED, owner: 'Endpoint Sec', lastAssessed: day(-10), evidence: 'Auto-update policy enforced; stale-definition alerting in place.' },
      { ref: '5.3', title: 'Periodic anti-malware evaluation', desc: 'Anti-malware scans and periodic control evaluations performed and logged.', status: STATUS.PARTIAL, owner: 'Endpoint Sec', lastAssessed: day(-80), evidence: 'Scan logging active; quarterly evaluation report overdue for Q2.', remediationDue: day(5), remediationPlan: 'Publish Q2 evaluation report.' },
    ],
  },
  {
    id: 6,
    title: 'Develop and Maintain Secure Systems and Software',
    controls: [
      { ref: '6.1', title: 'Secure SDLC with mandatory code review', desc: 'Code changes require review prior to release into production.', status: STATUS.IMPLEMENTED, owner: 'Eng', lastAssessed: day(-18), evidence: 'Branch protection + required review enforced on all payment-service repos.' },
      { ref: '6.2', title: 'Custom software vulnerability review', desc: 'Bespoke and custom software reviewed for common vulnerability classes before deployment.', status: STATUS.PARTIAL, owner: 'App Sec', lastAssessed: day(-50), evidence: 'SAST integrated into CI; one legacy service not yet onboarded.', remediationDue: day(25), remediationPlan: 'Onboard legacy billing service to SAST pipeline.' },
      { ref: '6.3', title: 'Risk-based patch management', desc: 'Security patches applied within defined, risk-based timelines.', status: STATUS.IMPLEMENTED, owner: 'Infra', lastAssessed: day(-12), evidence: 'Critical patches averaging 4-day turnaround against a 7-day SLA.' },
      { ref: '6.4', title: 'Public-facing application protection', desc: 'Public-facing web applications protected against known attack classes (WAF or equivalent).', status: STATUS.IMPLEMENTED, owner: 'App Sec', lastAssessed: day(-22), evidence: 'WAF rules validated against OWASP Top 10 test suite.' },
    ],
  },
  {
    id: 7,
    title: 'Restrict Access to System Components and Cardholder Data by Business Need to Know',
    controls: [
      { ref: '7.1', title: 'Need-to-know access policy', desc: 'Access control policy defines need-to-know restrictions by role.', status: STATUS.IMPLEMENTED, owner: 'IAM', lastAssessed: day(-28), evidence: 'RBAC matrix current, reviewed with data owners.' },
      { ref: '7.2', title: 'Access assignment review', desc: 'Access grants reviewed and approved against documented job function.', status: STATUS.PARTIAL, owner: 'IAM', lastAssessed: day(-70), evidence: 'Quarterly access review 60% complete for current cycle.', remediationDue: day(12), remediationPlan: 'Close remaining access-review line items with department owners.' },
      { ref: '7.3', title: 'Least-privilege enforcement', desc: 'Access control systems default to least privilege.', status: STATUS.IMPLEMENTED, owner: 'IAM', lastAssessed: day(-28), evidence: 'Default-deny confirmed on CDE-adjacent access groups.' },
    ],
  },
  {
    id: 8,
    title: 'Identify Users and Authenticate Access to System Components',
    controls: [
      { ref: '8.1', title: 'Unique user identification', desc: 'Every user with system access is assigned a unique ID — no shared accounts.', status: STATUS.IMPLEMENTED, owner: 'IAM', lastAssessed: day(-33), evidence: 'Shared-account sweep found zero exceptions in CDE scope.' },
      { ref: '8.2', title: 'Strong authentication enforcement', desc: 'Strong authentication required for all access into the CDE.', status: STATUS.IMPLEMENTED, owner: 'IAM', lastAssessed: day(-33), evidence: 'Password policy aligned to NIST 800-63B; enforced via Entra ID.' },
      { ref: '8.3', title: 'Multi-factor authentication coverage', desc: 'MFA required for all access into the CDE, including administrative access.', status: STATUS.GAP, owner: 'IAM', lastAssessed: day(-120), evidence: 'MFA enforced for standard users; 3 legacy service accounts still exempt.', remediationDue: day(-3), remediationPlan: 'Migrate legacy service accounts to MFA-capable auth; overdue.' },
      { ref: '8.4', title: 'Periodic account review and disablement', desc: 'User accounts reviewed periodically; inactive accounts disabled.', status: STATUS.IMPLEMENTED, owner: 'IAM', lastAssessed: day(-33), evidence: 'Inactive-account sweep runs monthly, auto-disables at 45 days idle.' },
    ],
  },
  {
    id: 9,
    title: 'Restrict Physical Access to Cardholder Data',
    controls: [
      { ref: '9.1', title: 'Facility access controls', desc: 'Physical access to facilities housing cardholder data is limited and monitored.', status: STATUS.IMPLEMENTED, owner: 'Facilities', lastAssessed: day(-55), evidence: 'Badge-access logs reviewed monthly; CCTV coverage confirmed on data-center entries.' },
      { ref: '9.2', title: 'Visitor access logging', desc: 'Visitor access is logged, badged, and escorted where required.', status: STATUS.IMPLEMENTED, owner: 'Facilities', lastAssessed: day(-55), evidence: 'Visitor log sampled for Q2 — 100% escort compliance.' },
      { ref: '9.3', title: 'Physical media security', desc: 'Media containing cardholder data is physically secured and inventoried.', status: STATUS.NOT_ASSESSED, owner: 'Facilities', lastAssessed: null, evidence: 'No physical media currently in scope — assessment pending formal scoping confirmation.' },
    ],
  },
  {
    id: 10,
    title: 'Log and Monitor All Access to System Components and Cardholder Data',
    controls: [
      { ref: '10.1', title: 'Audit logging coverage', desc: 'Audit logging enabled across all system components handling cardholder data.', status: STATUS.IMPLEMENTED, owner: 'SOC', lastAssessed: day(-8), evidence: 'Log-source inventory matches CDE asset inventory, 100% coverage.' },
      { ref: '10.2', title: 'Daily log review', desc: 'Logs reviewed daily, or continuously via automated tooling, for anomalies.', status: STATUS.IMPLEMENTED, owner: 'SOC', lastAssessed: day(-1), evidence: 'Cortex XSIAM correlation rules active on all in-scope log sources.' },
      { ref: '10.3', title: 'Log retention', desc: 'Log data retained at least 12 months, with the most recent 3 months immediately available.', status: STATUS.IMPLEMENTED, owner: 'SOC', lastAssessed: day(-8), evidence: '13-month hot/cold retention confirmed in SIEM config.' },
    ],
  },
  {
    id: 11,
    title: 'Test Security of Systems and Networks Regularly',
    controls: [
      { ref: '11.1', title: 'Wireless access point monitoring', desc: 'Authorized and rogue wireless access points identified and monitored quarterly.', status: STATUS.IMPLEMENTED, owner: 'Network Eng', lastAssessed: day(-40), evidence: 'Quarterly WIDS sweep complete, no rogue APs found.' },
      { ref: '11.2', title: 'Vulnerability scanning cadence', desc: 'Internal and external vulnerability scans performed on a defined, recurring cadence.', status: STATUS.PARTIAL, owner: 'App Sec', lastAssessed: day(-35), evidence: 'External scans current; internal scan coverage at 85% of CDE hosts.', remediationDue: day(18), remediationPlan: 'Close scan-coverage gap on remaining internal hosts.' },
      { ref: '11.3', title: 'Annual penetration testing', desc: 'Penetration testing performed at least annually and after significant changes.', status: STATUS.GAP, owner: 'App Sec', lastAssessed: day(-400), evidence: 'Last pen test 13 months ago — overdue against the annual cadence.', remediationDue: day(-30), remediationPlan: 'Scope and schedule annual pen test; overdue.' },
    ],
  },
  {
    id: 12,
    title: 'Support Information Security with Organizational Policies and Programs',
    controls: [
      { ref: '12.1', title: 'Information security policy', desc: 'Overarching information security policy established, published, and reviewed annually.', status: STATUS.IMPLEMENTED, owner: 'GRC', lastAssessed: day(-40), evidence: 'Policy reviewed and re-approved this cycle, distributed org-wide.' },
      { ref: '12.2', title: 'Formal risk assessment', desc: 'Formal risk assessment performed at least annually.', status: STATUS.IMPLEMENTED, owner: 'GRC', lastAssessed: day(-60), evidence: 'Annual risk assessment complete, findings tracked to remediation.' },
      { ref: '12.3', title: 'Security awareness program', desc: 'Security awareness training program in place for all personnel.', status: STATUS.IMPLEMENTED, owner: 'GRC', lastAssessed: day(-40), evidence: '96% completion rate for the current training cycle.' },
      { ref: '12.4', title: 'Incident response plan', desc: 'Incident response plan documented, tested, and maintained.', status: STATUS.PARTIAL, owner: 'SOC', lastAssessed: day(-90), evidence: 'IR plan current; dual-scope tabletop exercise scheduled but not yet run this cycle.', remediationDue: day(15), remediationPlan: 'Run scheduled CDE/ePHI tabletop exercise.' },
    ],
  },
];

export const ALL_CONTROLS = REQUIREMENTS.flatMap((r) =>
  r.controls.map((c) => ({ ...c, requirementId: r.id, requirementTitle: r.title }))
);
