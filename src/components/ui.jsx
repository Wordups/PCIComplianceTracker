import { useState } from 'react';
import { VERDICT } from '../../shared/verify.js';

export const META = {
  [VERDICT.INSUFFICIENT]: { label: 'Insufficient evidence', c: 'var(--red)', cb: 'var(--red-bg)' },
  [VERDICT.PARTIAL]: { label: 'Partial', c: 'var(--amber)', cb: 'var(--amber-bg)' },
  [VERDICT.SATISFIED]: { label: 'Satisfied', c: 'var(--green)', cb: 'var(--green-bg)' },
};

export const count = (results, v) => results.filter((r) => r.verdict === v).length;

export function Chip({ verdict }) {
  const m = META[verdict];
  return <span className="chip" style={{ '--c': m.c, '--cb': m.cb }}>{m.label}</span>;
}

export function Item({ r }) {
  return (
    <li className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="muted">{r.id}</span>
        <h3 className="min-w-0 flex-1 basis-48">{r.title}</h3>
        <Chip verdict={r.verdict} />
      </div>
      {r.text !== r.title && <p className="muted">{r.text}</p>}
      <p>{r.reason}</p>
      {r.citations.map((c, i) => (
        <blockquote key={i}>"{c.quote}"<footer className="muted mt-1">{c.document}, {c.location}</footer></blockquote>
      ))}
      {r.followUp && <p><strong>To fix: </strong>{r.followUp}</p>}
    </li>
  );
}

export function Coverage({ results }) {
  const groups = [...new Set(results.map((r) => r.group))];
  return (
    <div className="flex flex-col gap-4">
      {groups.map((g) => {
        const rs = results.filter((r) => r.group === g);
        const n = count(rs, VERDICT.SATISFIED);
        const pct = Math.round((n / rs.length) * 100);
        const c = pct === 100 ? 'var(--green)' : pct >= 50 ? 'var(--amber)' : 'var(--red)';
        return (
          <div key={g}>
            <div className="mb-1 flex justify-between gap-3 text-sm"><span>{g}</span><span className="whitespace-nowrap">{n} of {rs.length}</span></div>
            <div className="bar"><i style={{ width: `${pct}%`, '--c': c }} /></div>
          </div>
        );
      })}
    </div>
  );
}

export function FilePicker({ label, multiple, onFiles, disabled }) {
  const [over, setOver] = useState(false);
  const take = (list) => { if (!disabled && list.length) onFiles(multiple ? [...list] : [list[0]]); };
  return (
    <label className={`drop${over ? ' over' : ''}${disabled ? ' off' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}>
      <strong>{label}</strong>
      <span className="muted block">PDF, Word (.docx), TXT or MD. Up to 10 MB each.</span>
      <input type="file" className="sr-only" multiple={multiple} disabled={disabled} accept=".pdf,.docx,.txt,.md"
        onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
    </label>
  );
}
