# PCI Compliance Tracker

A dark-theme control and evidence tracker for PCI DSS v4.0.1: 38 controls
across the standard's 12 requirements, evidence status, ownership, and
remediation aging — dashboard, coverage-by-requirement, and a filterable
control list with a detail view per control.

**Live demo:** https://wordups.github.io/PCIComplianceTracker/

Seeded with realistic demo data (mixed implemented/partial/gap/not-assessed
statuses, some overdue remediation) — not a real company's actual
compliance posture. Control descriptions are original paraphrasing of
common control themes; the 12 requirement titles are PCI DSS v4.0.1's
public structure, used the way every real GRC tool references them.

## Development

```
npm install
npm run dev      # local dev server
npm run build    # production build to dist/
```

## Files

- `src/data/requirements.js` — the 12 requirements, 38 controls, and demo
  evidence/status/remediation data. This is the file to replace with a
  real data source (API call, CSV import) to make it live.
- `src/App.jsx` — dashboard, coverage-by-requirement bars, filterable
  control list, and the control detail panel.
- Deployed to GitHub Pages via `.github/workflows/deploy.yml` on every
  push to `main`.
