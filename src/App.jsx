import { useMemo, useState } from 'react';
import { REQUIREMENTS, ALL_CONTROLS, STATUS } from './data/requirements';

const STATUS_META = {
  [STATUS.IMPLEMENTED]: { label: 'Implemented', dot: 'bg-[#22c55e]', chip: 'border-[#1c4a2c] bg-[#0f2118] text-[#4ade80]' },
  [STATUS.PARTIAL]: { label: 'Partial', dot: 'bg-[#f5c542]', chip: 'border-[#4a3f1c] bg-[#211c0f] text-[#f5c542]' },
  [STATUS.GAP]: { label: 'Gap', dot: 'bg-[#f0555a]', chip: 'border-[#4a2226] bg-[#21100f] text-[#f87171]' },
  [STATUS.NOT_ASSESSED]: { label: 'Not assessed', dot: 'bg-[#6b7280]', chip: 'border-[#2a2f3a] bg-[#161a24] text-[#9ca3af]' },
};

const cx = (...a) => a.filter(Boolean).join(' ');

function fmtDate(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function daysUntil(ts) {
  if (!ts) return null;
  return Math.round((ts - Date.now()) / 86400000);
}

function StatusPill({ status }) {
  const meta = STATUS_META[status];
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium shrink-0', meta.chip)}>
      <span className={cx('h-1.5 w-1.5 rounded-full', meta.dot)} />
      {meta.label}
    </span>
  );
}

function StatTile({ label, value, sub, tone }) {
  return (
    <div className="rounded-lg border border-[#1e2330] bg-[#0e1119] px-4 py-3">
      <p className="text-[11px] uppercase tracking-wide text-[#5b6478]">{label}</p>
      <p className={cx('mt-1 font-mono text-2xl font-semibold', tone || 'text-[#e7e9ee]')}>{value}</p>
      {sub && <p className="mt-0.5 text-[11px] text-[#5b6478]">{sub}</p>}
    </div>
  );
}

function RequirementBar({ req }) {
  const total = req.controls.length;
  const implemented = req.controls.filter((c) => c.status === STATUS.IMPLEMENTED).length;
  const pct = Math.round((implemented / total) * 100);
  return (
    <div className="flex items-center gap-3">
      <span className="w-8 shrink-0 font-mono text-xs text-[#5b6478]">{req.id}</span>
      <span className="w-64 shrink-0 truncate text-xs text-[#c4c9d4]">{req.title}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#1a1e28]">
        <div
          className={cx('h-full rounded-full', pct === 100 ? 'bg-[#22c55e]' : pct >= 60 ? 'bg-[#f5c542]' : 'bg-[#f0555a]')}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-10 shrink-0 text-right font-mono text-xs text-[#8b93a7]">{pct}%</span>
    </div>
  );
}

function Dashboard({ onJumpToStatus }) {
  const metrics = useMemo(() => {
    const total = ALL_CONTROLS.length;
    const byStatus = Object.fromEntries(Object.values(STATUS).map((s) => [s, 0]));
    let overdue = 0;
    let upcoming = 0;
    for (const c of ALL_CONTROLS) {
      byStatus[c.status]++;
      if (c.remediationDue) {
        const d = daysUntil(c.remediationDue);
        if (d < 0) overdue++;
        else if (d <= 14) upcoming++;
      }
    }
    const coverage = Math.round((byStatus[STATUS.IMPLEMENTED] / total) * 100);
    return { total, byStatus, overdue, upcoming, coverage };
  }, []);

  const overdueList = ALL_CONTROLS.filter((c) => c.remediationDue && daysUntil(c.remediationDue) < 0)
    .sort((a, b) => a.remediationDue - b.remediationDue);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Overall coverage" value={`${metrics.coverage}%`} sub={`${metrics.byStatus[STATUS.IMPLEMENTED]} of ${metrics.total} controls`} />
        <StatTile label="Gaps" value={metrics.byStatus[STATUS.GAP]} tone="text-[#f87171]" sub="need remediation" />
        <StatTile label="Overdue" value={metrics.overdue} tone={metrics.overdue ? 'text-[#f87171]' : undefined} sub="past remediation date" />
        <StatTile label="Due in 14 days" value={metrics.upcoming} tone="text-[#f5c542]" sub="upcoming reassessment" />
      </div>

      <div className="rounded-xl border border-[#1e2330] bg-[#11141c] p-4">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#8b93a7]">Coverage by requirement</h2>
        <div className="flex flex-col gap-2.5">
          {REQUIREMENTS.map((r) => (
            <RequirementBar key={r.id} req={r} />
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#1e2330] bg-[#11141c] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#8b93a7]">Overdue remediation</h2>
          <button onClick={() => onJumpToStatus(STATUS.GAP)} className="text-[11px] text-[#5eead4] hover:underline">
            view all gaps →
          </button>
        </div>
        {overdueList.length === 0 ? (
          <p className="py-4 text-center text-sm text-[#5b6478]">Nothing overdue.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {overdueList.map((c) => (
              <li key={c.ref} className="flex items-center gap-3 rounded-lg border border-[#4a2226] bg-[#1a1113] px-3 py-2">
                <span className="font-mono text-xs text-[#f87171]">{c.ref}</span>
                <span className="flex-1 truncate text-xs text-[#c4c9d4]">{c.title}</span>
                <span className="font-mono text-[11px] text-[#f0555a]">{Math.abs(daysUntil(c.remediationDue))}d overdue</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ControlDetail({ control, onClose }) {
  const d = control.remediationDue ? daysUntil(control.remediationDue) : null;
  return (
    <div className="fixed inset-0 z-20 flex items-start justify-end bg-black/40 p-4" onClick={onClose}>
      <div
        className="max-h-full w-full max-w-md overflow-y-auto rounded-xl border border-[#232733] bg-[#11141c] p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-[#5eead4]">Requirement {control.requirementId} · {control.ref}</p>
            <h3 className="mt-1 text-base font-semibold text-[#e7e9ee]">{control.title}</h3>
          </div>
          <button onClick={onClose} className="text-[#5b6478] hover:text-[#e7e9ee]">✕</button>
        </div>
        <StatusPill status={control.status} />
        <p className="mt-3 text-sm text-[#c4c9d4]">{control.desc}</p>

        <div className="mt-4 grid grid-cols-2 gap-3 font-mono text-xs">
          <div>
            <p className="text-[#5b6478]">Owner</p>
            <p className="text-[#c4c9d4]">{control.owner}</p>
          </div>
          <div>
            <p className="text-[#5b6478]">Last assessed</p>
            <p className="text-[#c4c9d4]">{fmtDate(control.lastAssessed)}</p>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-[#1e2330] bg-[#0e1119] p-3">
          <p className="text-[11px] uppercase tracking-wide text-[#5b6478]">Evidence</p>
          <p className="mt-1 text-xs text-[#c4c9d4]">{control.evidence}</p>
        </div>

        {control.remediationPlan && (
          <div className={cx('mt-3 rounded-lg border p-3', d < 0 ? 'border-[#4a2226] bg-[#1a1113]' : 'border-[#4a3f1c] bg-[#1a160e]')}>
            <p className="text-[11px] uppercase tracking-wide text-[#5b6478]">
              Remediation {d < 0 ? `— ${Math.abs(d)}d overdue` : `— due in ${d}d`}
            </p>
            <p className="mt-1 text-xs text-[#c4c9d4]">{control.remediationPlan}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ControlList({ statusFilter, setStatusFilter }) {
  const [selected, setSelected] = useState(null);
  const filtered = statusFilter === 'all' ? ALL_CONTROLS : ALL_CONTROLS.filter((c) => c.status === statusFilter);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {['all', ...Object.values(STATUS)].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={cx(
              'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
              statusFilter === s
                ? 'border-[#5eead4] bg-[#0f2120] text-[#5eead4]'
                : 'border-[#232733] bg-[#161a24] text-[#c4c9d4] hover:bg-[#1c2130]'
            )}
          >
            {s === 'all' ? 'All' : STATUS_META[s].label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[#1e2330] bg-[#11141c]">
        <ul className="divide-y divide-[#1e2330]">
          {filtered.map((c) => (
            <li
              key={c.ref}
              onClick={() => setSelected(c)}
              className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-[#161a24]"
            >
              <span className="w-12 shrink-0 font-mono text-xs text-[#5b6478]">{c.ref}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-[#e7e9ee]">{c.title}</p>
                <p className="truncate text-[11px] text-[#5b6478]">Req {c.requirementId} · {c.requirementTitle}</p>
              </div>
              <span className="hidden shrink-0 font-mono text-[11px] text-[#5b6478] sm:block">{c.owner}</span>
              <StatusPill status={c.status} />
            </li>
          ))}
        </ul>
      </div>

      {selected && <ControlDetail control={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

export default function App() {
  const [view, setView] = useState('dashboard');
  const [statusFilter, setStatusFilter] = useState('all');

  const jumpToStatus = (status) => {
    setStatusFilter(status);
    setView('controls');
  };

  return (
    <div className="min-h-screen bg-[#0b0e14] p-4 font-sans text-[#e7e9ee] antialiased md:p-6 lg:p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-widest text-[#5eead4]">PCI DSS v4.0.1</p>
            <h1 className="text-xl font-semibold sm:text-2xl">Compliance Tracker</h1>
            <p className="mt-0.5 text-sm text-[#5b6478]">{ALL_CONTROLS.length} controls across {REQUIREMENTS.length} requirements · demo data</p>
          </div>
          <nav className="flex gap-2">
            <button
              onClick={() => setView('dashboard')}
              className={cx('rounded-md border px-3 py-1.5 text-xs font-medium', view === 'dashboard' ? 'border-[#5eead4] bg-[#0f2120] text-[#5eead4]' : 'border-[#232733] bg-[#161a24] text-[#c4c9d4]')}
            >
              Dashboard
            </button>
            <button
              onClick={() => setView('controls')}
              className={cx('rounded-md border px-3 py-1.5 text-xs font-medium', view === 'controls' ? 'border-[#5eead4] bg-[#0f2120] text-[#5eead4]' : 'border-[#232733] bg-[#161a24] text-[#c4c9d4]')}
            >
              All Controls
            </button>
          </nav>
        </header>

        {view === 'dashboard' ? (
          <Dashboard onJumpToStatus={jumpToStatus} />
        ) : (
          <ControlList statusFilter={statusFilter} setStatusFilter={setStatusFilter} />
        )}
      </div>
    </div>
  );
}
