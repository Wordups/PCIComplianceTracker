import { useState } from 'react';
import { VERDICT } from '../../shared/verify.js';
import { btn, btnMain, cx } from './ui';

const META = {
  [VERDICT.SATISFIED]: { label: 'Satisfied', chip: 'border-[#1c4a2c] bg-[#0f2118] text-[#4ade80] print:text-green-800', num: 'text-[#4ade80] print:text-green-800' },
  [VERDICT.PARTIAL]: { label: 'Partial', chip: 'border-[#4a3f1c] bg-[#211c0f] text-[#f5c542] print:text-amber-800', num: 'text-[#f5c542] print:text-amber-800' },
  [VERDICT.INSUFFICIENT]: { label: 'Insufficient evidence', chip: 'border-[#4a2226] bg-[#21100f] text-[#f87171] print:text-red-800', num: 'text-[#f87171] print:text-red-800' },
};
const ORDER = [VERDICT.INSUFFICIENT, VERDICT.PARTIAL, VERDICT.SATISFIED];

function Item({ r }) {
  return (
    <li className="flex flex-col gap-2 py-4 print:break-inside-avoid">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-mono text-xs text-[#8b93a7] print:text-gray-600">{r.id}</span>
        <h3 className="min-w-0 flex-1 basis-48 text-sm font-semibold">{r.title}</h3>
        <span className={cx('rounded-full border px-2 py-0.5 text-xs font-medium print:border-gray-400 print:bg-white', META[r.verdict].chip)}>{META[r.verdict].label}</span>
      </div>
      {r.text !== r.title && <p className="text-xs text-[#8b93a7] print:text-gray-600">{r.text}</p>}
      <p className="text-sm text-[#c4c9d4] print:text-black">{r.reason}</p>
      {r.citations.map((c, i) => (
        <blockquote key={i} className="rounded-md bg-[#0e1119] p-3 text-xs text-[#c4c9d4] print:bg-gray-100 print:text-black">
          "{c.quote}"
          <footer className="mt-1 text-[#8b93a7] print:text-gray-600">{c.document}, {c.location}</footer>
        </blockquote>
      ))}
      {r.followUp && <p className="text-sm"><span className="font-semibold">To fix: </span>{r.followUp}</p>}
    </li>
  );
}

export default function Results({ report, listName, onRestart }) {
  const [filter, setFilter] = useState('all');
  const { results } = report;
  const count = (v) => results.filter((r) => r.verdict === v).length;
  const shown = filter === 'all' ? results : results.filter((r) => r.verdict === filter);
  const groups = [...new Set(shown.map((r) => r.group))];
  const exportPdf = () => { setFilter('all'); setTimeout(() => window.print(), 50); };

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">{listName}: {count(VERDICT.SATISFIED)} of {results.length} satisfied</h2>
          <p className="mt-1 text-sm text-[#8b93a7] print:text-gray-600">{report.documents.join(', ')}. {new Date(report.scannedAt).toLocaleString()}</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <button className={btn} onClick={onRestart}>Start over</button>
          {!import.meta.env.VITE_PREVIEW && <button className={btnMain} onClick={exportPdf}>Save as PDF</button>}
        </div>
      </div>

      {report.sample && <p className="rounded-lg border border-[#4a3f1c] bg-[#1a160e] p-3 text-sm text-[#f5c542] print:border-gray-400 print:bg-white print:text-black">Sample. Harborline Clinics is made up, and these verdicts were written by hand to show the format.</p>}
      {report.warnings.length > 0 && (
        <p role="alert" className="rounded-lg border border-[#4a2226] bg-[#21100f] p-3 text-sm text-[#f87171] print:bg-white print:text-red-800">
          Some text looks like it is trying to steer the scan. Read these sections yourself: {report.warnings.map((w) => `${w.document}, ${w.location}`).join('; ')}.
        </p>
      )}

      <div className="grid grid-cols-3 gap-3">
        {ORDER.map((v) => (
          <button key={v} aria-pressed={filter === v} onClick={() => setFilter(filter === v ? 'all' : v)}
            className={cx('rounded-lg border bg-[#0e1119] p-3 text-left focus-visible:outline-2 focus-visible:outline-[#5eead4] print:border-gray-400 print:bg-white', filter === v ? 'border-[#5eead4]' : 'border-[#1e2330]')}>
            <span className={cx('block font-mono text-2xl font-semibold', META[v].num)}>{count(v)}</span>
            <span className="text-xs text-[#c4c9d4] print:text-black">{META[v].label}</span>
          </button>
        ))}
      </div>
      {filter !== 'all' && <button className={cx(btn, 'self-start print:hidden')} onClick={() => setFilter('all')}>Show all {results.length}</button>}

      {shown.length === 0 && <p className="text-sm text-[#8b93a7]">Nothing in this group.</p>}
      {groups.map((g) => (
        <section key={g}>
          <h2 className="border-b border-[#1e2330] pb-2 text-sm font-semibold text-[#5eead4] print:border-gray-400 print:text-black">{g}</h2>
          <ul className="divide-y divide-[#1e2330] print:divide-gray-300">{shown.filter((r) => r.group === g).map((r) => <Item key={r.id} r={r} />)}</ul>
        </section>
      ))}

      <p className="border-t border-[#1e2330] pt-4 text-xs text-[#8b93a7] print:border-gray-400 print:text-gray-600">
        This report shows what the documents say. It does not prove that a control works, and it is not a certification or an audit opinion. A person should review every result.
      </p>
    </>
  );
}
