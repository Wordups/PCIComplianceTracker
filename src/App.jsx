import { useEffect, useState } from 'react';
import { score } from '../sample/tests.js';
import { VERDICT } from '../shared/verify.js';
import { getHealth, sampleScan } from './api';
import NewScan from './components/NewScan';
import { Chip, count, Coverage, Item, META } from './components/ui';

const NAV = [['overview', 'Overview'], ['scan', 'New scan'], ['results', 'Gap analysis'], ['coverage', 'Coverage'], ['documents', 'Documents']];
const ORDER = [VERDICT.INSUFFICIENT, VERDICT.PARTIAL, VERDICT.SATISFIED];
const DISCLAIMER = 'This shows what the documents say. It does not prove that a control works, and it is not a certification or an audit opinion. A person should review every result.';

function Notes({ report }) {
  return (
    <>
      {report.sample && <p className="note">Sample. Harborline Clinics is made up, and these verdicts were written by hand to show the format.</p>}
      {report.warnings.length > 0 && (
        <p role="alert" className="note bad">Some text looks like it is trying to steer the scan. Read these sections yourself: {report.warnings.map((w) => `${w.document}, ${w.location}`).join('; ')}.</p>
      )}
    </>
  );
}

function Score({ report }) {
  const s = score(report.results, report.test.expected);
  return (
    <section className="panel flex flex-col gap-3">
      <h3>{s.falsePasses ? 'Failed' : 'Passed'} the zero wrong "satisfied" bar</h3>
      <p>{s.correct} of {s.total} match the answer key. Wrong "satisfied" results: {s.falsePasses}.</p>
      {s.misses.length > 0 && (
        <ul className="rows">
          {s.misses.map((m) => (
            <li key={m.id}><strong>{m.id} {m.title}</strong><p className="muted">Expected {META[m.expected].label.toLowerCase()}, got {META[m.got].label.toLowerCase()}.</p></li>
          ))}
        </ul>
      )}
    </section>
  );
}

function asText(report) {
  const s = report.test && score(report.results, report.test.expected);
  return [
    `High Five: ${report.listName}`, `Documents: ${report.documents.join(', ')}`, `Scanned: ${report.scannedAt}`,
    ...(s ? [`Score: ${s.correct} of ${s.total} match, ${s.falsePasses} wrong satisfied`] : []), '',
    ...report.results.map((r) => [
      `${r.id} ${r.title}: ${META[r.verdict].label}${report.test && report.test.expected[r.id] !== r.verdict ? ` (expected ${META[report.test.expected[r.id]].label})` : ''}`,
      `  ${r.reason}`, ...r.citations.map((c) => `  "${c.quote}" (${c.document}, ${c.location})`), ...(r.followUp ? [`  To fix: ${r.followUp}`] : []),
    ].join('\n')),
  ].join('\n');
}

function CopyButton({ report }) {
  const [label, setLabel] = useState('Copy results');
  const copy = async () => {
    try { await navigator.clipboard.writeText(asText(report)); setLabel('Copied'); } catch { setLabel('Copy was blocked'); }
    setTimeout(() => setLabel('Copy results'), 2500);
  };
  return <button className="btn" onClick={copy}>{label}</button>;
}

function Metrics({ results, onPick }) {
  return (
    <div className="metrics">
      {ORDER.map((v) => (
        <button key={v} className="metric" style={{ '--c': META[v].c }} onClick={() => onPick?.(v)}><b>{count(results, v)}</b><span>{META[v].label}</span></button>
      ))}
    </div>
  );
}

function DocumentRows({ report }) {
  return (
    <ul className="rows">
      {report.documents.map((d) => {
        const n = report.results.filter((r) => r.citations.some((c) => c.document === d)).length;
        return <li key={d} className="flex flex-wrap justify-between gap-x-4"><strong className="min-w-0 break-all">{d}</strong><span className="muted">Quoted in {n} {n === 1 ? 'item' : 'items'}</span></li>;
      })}
    </ul>
  );
}

function PrintReport({ report }) {
  return (
    <div className="print-only">
      <h1 className="text-2xl">High Five</h1>
      <h2 className="text-lg">{report.listName}: {count(report.results, VERDICT.SATISFIED)} of {report.results.length} satisfied</h2>
      <p className="muted mb-3">{report.documents.join(', ')}. {new Date(report.scannedAt).toLocaleString()}</p>
      <Notes report={report} />
      <div className="my-4"><Metrics results={report.results} /></div>
      <ul className="rows">{report.results.map((r) => <Item key={r.id} r={r} />)}</ul>
      <p className="muted mt-4">{DISCLAIMER}</p>
    </div>
  );
}

export default function App() {
  const [health, setHealth] = useState(undefined);
  const [view, setView] = useState('overview');
  const [report, setReport] = useState(null);
  const [filter, setFilter] = useState('gaps');
  useEffect(() => { getHealth().then(setHealth); }, []);

  const go = (v) => { setView(v); window.scrollTo(0, 0); };
  const open = (r) => { setReport(r); setFilter('gaps'); go('overview'); };
  const pick = (v) => { setFilter(v); go('results'); };
  const results = report?.results ?? [];
  const gaps = ORDER.slice(0, 2).flatMap((v) => results.filter((r) => r.verdict === v));
  const shown = filter === 'gaps' ? gaps : filter === 'all' ? results : results.filter((r) => r.verdict === filter);

  const empty = (
    <section className="panel flex flex-col items-start gap-3">
      <h3>No scan yet</h3>
      <p>Pick a checklist or upload a requirement list, add your documents, and the gaps show up here.</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn-main" onClick={() => go('scan')}>Start a scan or test</button>
        <button className="btn" onClick={() => open({ ...sampleScan(), listName: 'PCI DSS readiness' })}>Open the sample</button>
      </div>
    </section>
  );

  return (
    <>
      <div className="shell">
        <header className="side">
          <h1>High Five</h1>
          <p>Do your documents meet the requirement?</p>
          <nav aria-label="Main">
            {NAV.map(([id, label]) => (
              <button key={id} className="nav" aria-current={view === id ? 'page' : undefined} onClick={() => go(id)}>
                {label}{id === 'results' && gaps.length > 0 && <span className="chip" style={{ '--c': 'var(--red)', '--cb': 'var(--red-bg)' }}>{gaps.length}</span>}
              </button>
            ))}
          </nav>
        </header>
        <main className="content">
          {/* Kept mounted so files and edits survive a look at another screen. */}
          <div className="flex flex-col gap-[18px]" hidden={view !== 'scan'} style={view !== 'scan' ? { display: 'none' } : undefined}><NewScan health={health} onDone={open} /></div>

          {view !== 'scan' && (
            <div className="top">
              <div>
                <h2>{NAV.find(([id]) => id === view)[1]}</h2>
                {report && <p className="muted">{report.listName}. Scanned {new Date(report.scannedAt).toLocaleString()}</p>}
              </div>
              {report && (
                <div className="flex flex-wrap gap-2">
                  <CopyButton report={report} />
                  {!import.meta.env.VITE_PREVIEW && <button className="btn" onClick={() => window.print()}>Save as PDF</button>}
                  <button className="btn-main" onClick={() => go('scan')}>New scan</button>
                </div>
              )}
            </div>
          )}
          {view !== 'scan' && (report ? <Notes report={report} /> : empty)}

          {view === 'overview' && report && (
            <>
              {report.test && <Score report={report} />}
              <Metrics results={results} onPick={pick} />
              <div className="split">
                <section className="panel">
                  <div className="top"><h3>Fix first</h3>{gaps.length > 0 && <button className="link" onClick={() => pick('gaps')}>View all {gaps.length}</button>}</div>
                  {gaps.length === 0 && <p>No gaps found in this scan.</p>}
                  <ul className="rows">
                    {gaps.slice(0, 5).map((r) => (
                      <li key={r.id}>
                        <div className="flex flex-wrap items-center justify-between gap-2"><strong className="min-w-0">{r.id} {r.title}</strong><Chip verdict={r.verdict} /></div>
                        <p className="muted">{r.followUp || r.reason}</p>
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="panel flex flex-col gap-4"><h3>Satisfied by requirement</h3><Coverage results={results} /></section>
              </div>
              <section className="panel"><h3>Documents scanned</h3><DocumentRows report={report} /></section>
            </>
          )}

          {view === 'results' && report && (
            <>
              <div className="flex flex-wrap gap-2">
                {[['gaps', `All gaps (${gaps.length})`], ...ORDER.map((v) => [v, `${META[v].label} (${count(results, v)})`]), ['all', `Everything (${results.length})`]].map(([id, label]) => (
                  <button key={id} className="btn" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
                ))}
              </div>
              <section className="panel">
                {shown.length ? <ul className="rows">{shown.map((r) => <Item key={r.id} r={r} />)}</ul> : <p>Nothing in this group.</p>}
              </section>
            </>
          )}
          {view === 'coverage' && report && <section className="panel"><Coverage results={results} /></section>}
          {view === 'documents' && report && <section className="panel"><DocumentRows report={report} /></section>}
          {view !== 'scan' && report && <p className="muted">{DISCLAIMER} Results clear when you close or reload this page.</p>}
        </main>
      </div>
      {report && <PrintReport report={report} />}
    </>
  );
}
