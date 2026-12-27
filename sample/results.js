// Hand-written verdicts for the made-up Harborline Clinics documents.
// They pass through the same evidence rule as a real scan, but no AI made them.
const P = 'information-security-policy.md';
const O = 'operations-and-incident-sop.md';
const S = 'satisfied', PA = 'partial', N = 'insufficient_evidence';
const row = (id, verdict, reason, followUp = '', quote, document, location) =>
  ({ id, verdict, reason, followUp, citations: quote ? [{ quote, document, location }] : [] });

export const SAMPLE_RESULTS = [
  row('1.1', PA, 'Firewall standards are documented and approved. The documents do not say how often the standards themselves are reviewed.', 'Add a review schedule for the firewall standards.', 'Firewall standards are documented and approved by the Director of Infrastructure.', P, '2. Network security'),
  row('1.2', PA, 'The payment network is separated, but nothing shows independent testing of that separation.', 'Attach the latest segmentation test report.', 'The payment network is separated from the office network.', P, '2. Network security'),
  row('1.3', PA, 'Rules are reviewed yearly. The checklist asks for at least every six months.', 'Change the review to every six months and keep a record of each one.', 'Firewall rules are reviewed once a year by the network team.', P, '2. Network security'),
  row('2.1', S, 'Default passwords must be changed before production use.', '', 'Default vendor passwords must be changed before any system is placed into production.', P, '3. System configuration'),
  row('2.2', S, 'A CIS-based image is used across the payment network.', '', 'All systems in the payment network use this image.', P, '3. System configuration'),
  row('2.3', N, 'The documents do not mention wireless networks.', 'Add wireless security settings, or state that no wireless network touches the payment network.'),
  row('3.1', PA, 'Retention is limited to need, but there is no disposal procedure.', 'Add how and when card data is destroyed.', 'Card data is kept only as long as business and legal needs require.', P, '4. Card data'),
  row('3.2', S, 'Verification codes and PIN data are not kept, including in logs.', '', 'does not keep card verification codes or PIN data after a payment is authorized, including in application logs', P, '4. Card data'),
  row('3.3', S, 'Card numbers are replaced with tokens and not stored.', '', 'Card numbers are replaced with tokens by our payment processor and full card numbers are never stored on our systems.', P, '4. Card data'),
  row('4.1', S, 'TLS 1.2 or higher is required on public networks.', '', 'All card data sent over public networks is encrypted with TLS 1.2 or higher.', P, '5. Data in transit'),
  row('4.2', PA, 'Policy bans sending card numbers by message, but no technical control is described.', 'Describe any filter that blocks card numbers in email or chat.', 'Staff must never send card numbers by email, chat or text message.', P, '5. Data in transit'),
  row('5.1', S, 'Protection is installed on all workstations and servers.', '', 'Endpoint protection is installed on all workstations and servers.', P, '6. Malware protection'),
  row('5.2', S, 'Updates are automatic and staff cannot disable the software.', '', 'Signatures update automatically every four hours and staff cannot turn the software off.', P, '6. Malware protection'),
  row('5.3', N, 'The documents do not describe scheduled scans or evaluations.', 'Add the scan schedule and where results are recorded.'),
  row('6.1', PA, 'Review is required for the patient payment portal. Other systems are not mentioned.', 'Confirm whether the rule covers all in-scope software.', 'Code changes to the patient payment portal require approval from a second developer before release.', O, '1. Change and patch management'),
  row('6.2', N, 'Peer approval is described, but not a review for security weaknesses.', 'Describe security testing or code scanning before release.'),
  row('6.3', S, 'Patch timelines are defined and based on risk.', '', 'All other patches are installed within 90 days, based on risk.', O, '1. Change and patch management'),
  row('6.4', N, 'No protection for public web applications is described.', 'Name the web application firewall or equivalent control.'),
  row('7.1', PA, 'Access is by role, but the restrictions for each role are not defined.', 'Attach the role and access matrix.', 'Access is granted by role, using the least privilege needed for the job.', P, '7. Access'),
  row('7.2', N, 'No review or approval of access grants is described.', 'Add an access review schedule and approver.'),
  row('7.3', S, 'Least privilege is the stated rule for granting access.', '', 'Access is granted by role, using the least privilege needed for the job.', P, '7. Access'),
  row('8.1', S, 'Unique IDs are required and shared accounts are banned.', '', 'Every user has a unique ID and shared accounts are prohibited.', P, '7. Access'),
  row('8.2', PA, 'Strong sign-in is required for remote access only.', 'State the sign-in requirements for all payment network access.', 'Multi-factor authentication is required for remote access.', P, '7. Access'),
  row('8.3', PA, 'Remote access is covered. Full coverage is a 2027 plan, and a plan is not evidence.', 'Finish the rollout and document it, including administrator access.', 'We plan to extend multi-factor authentication to all payment network access in 2027.', P, '7. Access'),
  row('8.4', PA, 'Inactive accounts are disabled, but no periodic account review is described.', 'Add a scheduled review of user accounts.', 'Accounts inactive for 90 days are disabled automatically.', P, '7. Access'),
  row('9.1', S, 'Server rooms are locked, badge controlled and monitored.', '', 'Server rooms are locked, badge controlled and monitored by camera.', P, '8. Physical security'),
  row('9.2', PA, 'Visitors sign in and wear badges. Escorts are not mentioned.', 'State when visitors must be escorted.', 'Visitors sign in at reception and wear a visitor badge.', P, '8. Physical security'),
  row('9.3', N, 'The documents do not mention paper or removable media.', 'Add media handling rules, or state that no such media holds card data.'),
  row('10.1', S, 'Logging is enabled on every payment network server.', '', 'Audit logging is enabled on every server in the payment network.', O, '2. Logging'),
  row('10.2', S, 'Logs are monitored continuously with automated alerts.', '', 'which alerts the security team to unusual activity around the clock', O, '2. Logging'),
  row('10.3', PA, 'Logs are kept for 6 months. The checklist asks for at least 12.', 'Extend retention to 12 months, with the latest 3 months ready to search.', 'Logs are kept for 6 months.', O, '2. Logging'),
  row('11.1', N, 'The documents do not describe checks for unknown wireless access points.', 'Add a quarterly wireless check and its records.'),
  row('11.2', PA, 'External scans run quarterly. Internal scans are not mentioned.', 'Add the internal scan schedule.', 'External vulnerability scans are run every quarter by an approved scanning vendor.', O, '3. Vulnerability management'),
  row('11.3', S, 'Testing happens yearly and after major changes.', '', 'performs a penetration test of the payment network every year and after major changes', O, '3. Vulnerability management'),
  row('12.1', S, 'The policy is published, approved and reviewed yearly.', '', 'It is published on the intranet, reviewed every year, and was last approved by the Chief Information Officer on 2026-03-12.', P, '1. Purpose and approval'),
  row('12.2', S, 'A formal risk assessment is completed every year.', '', 'The security team completes a formal risk assessment every year', O, '5. Risk assessment'),
  row('12.3', S, 'Training happens at hire and every year.', '', 'All staff complete security awareness training when hired and every year after that.', P, '9. Training'),
  row('12.4', PA, 'The plan is documented and reviewed. No test of the plan is described.', 'Run a practice exercise and attach the record.', 'The plan is reviewed each January.', O, '4. Incident response'),
];
