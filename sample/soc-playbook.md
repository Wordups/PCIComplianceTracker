# 1. Ownership
Northgate Freight is a made-up company used to test this tool. This playbook is owned by the Security Operations Manager. It was approved by the Chief Information Security Officer on 2026-02-09.

# 2. Coverage
Analysts watch the monitoring platform from 7 a.m. to 7 p.m., Monday through Friday. Outside those hours an on-call analyst is paged for Critical alerts only.

# 3. Severity
Critical means confirmed attacker activity or ransomware on any system. High means likely compromise of one account or device. Medium means suspicious activity with no sign of compromise. Low means a policy violation with no security impact. Critical alerts are acknowledged within 30 minutes.

# 4. Escalation
Critical and High alerts go from the analyst to the Incident Lead, and Critical alerts also go to the Chief Information Security Officer. Medium alerts go to the Senior Analyst. Low alerts stay with the assigned analyst.

# 5. Containment
The analyst isolates the affected device from the network, disables the affected account and blocks known malicious addresses. Each action is recorded with the time it was taken.

# 6. Detection rules
Detection rules are reviewed every month by the Senior Analyst. Rules that only create false alarms are changed or retired.

# 7. Evidence
Screenshots, log extracts and file samples are attached to the case record before the case is closed.

# 8. Shift handoff
At the end of every shift the outgoing analyst writes a handoff note listing open cases, active escalations and next steps. The incoming analyst confirms it in the case system.

# 9. Yearly maintenance
Once a year the team reviews all detection rules. This is the only scheduled review of detection rules.

# 10. After an incident
A review meeting is held within 7 days of closing every Critical or High incident. The Incident Lead records the cause, what worked and what must change.

# 11. People and access
New analysts complete two weeks of training before they work alone. Access to the monitoring platform requires multi-factor authentication and is reviewed every quarter.

# 12. Improvements
We plan to run our first incident response exercise next year.
