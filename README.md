# High Five (built on the PCI Compliance Tracker)

Checks a company's own policies and reports against a checklist, and shows a
quote from the documents behind every pass. No evidence, no pass.

1. **Choose** the PCI DSS readiness checklist (38 control themes), the SOC playbook checklist (15 items), or upload your own requirement list.
2. **Upload** policies, procedures and reports (PDF, DOCX, TXT, MD).
3. **Dashboard** shows what is satisfied, partial or insufficient evidence, what to fix first, and coverage by requirement.
4. **Save as PDF** from any results screen.

The dashboard layout and colors come from Midnight. Its document migration, templates and
policy writing are left out on purpose. Results live in the page only and clear on reload.

The live demo on `main` is still the original tracker. This version is on the `compliance-scan` branch.

## Run it

Needs Node 22.

```
npm ci
npm run build
ANTHROPIC_API_KEY=... npm start     # http://127.0.0.1:8787
```

Without a key, everything works except the scan itself. The sample result needs no key.

| Setting | Default | Purpose |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | none | Turns scanning on |
| `SCAN_MODEL` | `claude-sonnet-5-6` | Model used for the scan |
| `ACCESS_CODE` | none | Shared code. Required before the server will listen beyond this machine |
| `HOST`, `PORT` | `127.0.0.1`, `8787` | Where it listens |

For development, run `npm start` and `npm run dev` side by side. `npm test` runs the tests.

## How a result is decided

- The AI must copy a passage word for word. `shared/verify.js` then looks for that passage in the uploaded files. If it isn't there, the item becomes insufficient evidence.
- If any part of the scan fails, no report is produced, so an outage can't look like a gap.
- Text that seems to be steering the scan is flagged for a person to read.

A real quote can still be misread, so a person needs to review every result.

## Data handling

- Files are held in memory during the request and are not written to disk or logged.
- Document text is sent to the AI provider. Check its retention and training terms before using real documents.
- There are no user accounts, rate limits or HTTPS here yet. Do not use it with client documents until those exist.

## Not a certification

The checklist paraphrases common PCI DSS themes. It is not the full standard, and
the report is not an audit opinion. Harborline Clinics is a made-up company.
