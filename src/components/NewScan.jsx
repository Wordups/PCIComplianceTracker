import { useState } from 'react';
import { CHECKLISTS, readRequirements, runScan, runTest } from '../api';
import { TESTS } from '../../sample/tests.js';
import { FilePicker } from './ui';

const NAMES = { pci: 'PCI DSS readiness', soc: 'SOC playbook', own: 'Your own requirements' };
const NOTES = {
  pci: 'common control themes across the 12 requirements. It is a readiness check, not the full standard.',
  soc: 'common expectations for a SOC playbook: coverage, severity, escalation, evidence, testing and more.',
};

export default function NewScan({ health, onDone }) {
  const [code, setCode] = useState('');
  const [mode, setMode] = useState('pci');
  const [items, setItems] = useState([]);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');
  const own = mode === 'own';
  const ready = Boolean(health?.scanReady);
  const locked = Boolean(health?.needsCode && !code);
  const listOk = !own || (items.length > 0 && items.every((i) => i.text.trim()));

  const attempt = async (label, fn) => {
    setBusy(label); setError(''); setProgress('');
    try { await fn(); } catch (e) { setError(e.message); } finally { setBusy(''); }
  };
  const step = (n, total) => setProgress(`${n} of ${total} items checked`);
  const scan = () => attempt('scan', async () => {
    const report = await runScan(files, mode, items, code, step);
    onDone({ ...report, listName: NAMES[mode] });
  });
  const test = (t) => attempt(t.id, async () => onDone({ ...(await runTest(t, step)), listName: `Accuracy test: ${t.name}` }));

  return (
    <>
      <div className="top"><h2>New scan</h2></div>
      {health === undefined && <p className="note">Connecting...</p>}
      {health !== undefined && !ready && (
        <p className="note">{health?.local ? 'Scanning needs Claude, and this view can\'t reach it. Open this page on claude.ai while signed in.' : health ? 'This server has no AI key yet, so scans are off.' : 'The scan server is not running, so uploads are off.'} You can still open the sample from Overview.</p>
      )}
      {error && <p role="alert" className="note bad">{error}</p>}
      {health?.needsCode && (
        <label className="panel">Access code
          <input type="password" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} className="field mt-1" />
        </label>
      )}
      <section className="panel flex flex-col gap-3">
        <h3>1. What are you checking against?</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(NAMES).map(([id, label]) => <button key={id} className="btn" aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>)}
        </div>
        {!own && <p className="muted">{CHECKLISTS[mode].length} {NOTES[mode]}</p>}
        {own && (
          <>
            <FilePicker label={busy === 'read' ? 'Reading the list...' : 'Upload the list you were sent'} disabled={!health || locked || Boolean(busy)}
              onFiles={([f]) => attempt('read', async () => setItems((await readRequirements(f, code)).items))} />
            {items.length > 0 && <p className="muted">{items.length} {items.length === 1 ? 'item' : 'items'}. Fix or remove anything that is wrong before you scan.</p>}
            <ul className="flex flex-col gap-2">
              {items.map((it, i) => (
                <li key={i} className="flex items-start gap-2">
                  <textarea aria-label={`Requirement ${i + 1}`} rows={3} maxLength={600} value={it.text} className="field"
                    onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
                  <button aria-label={`Remove requirement ${i + 1}`} className="btn" onClick={() => setItems(items.filter((_, j) => j !== i))}>Remove</button>
                </li>
              ))}
            </ul>
            <button className="btn self-start" onClick={() => setItems([...items, { text: '' }])}>Add a requirement</button>
          </>
        )}
      </section>
      <section className="panel flex flex-col gap-3">
        <h3>2. Upload your documents</h3>
        <p className="muted">Policies, procedures and past reports. {health?.local ? 'High Five does not save files. The text goes to Claude through your account. Use made-up or cleaned documents only.' : 'The scan server does not save files. The text goes to the AI provider for the scan.'}</p>
        <FilePicker multiple label="Choose files or drop them here" disabled={!ready || Boolean(busy)} onFiles={(f) => setFiles([...files, ...f].slice(0, 10))} />
        {files.length > 0 && (
          <ul className="rows">
            {files.map((f, i) => (
              <li key={i} className="flex items-center justify-between gap-3">
                <span className="truncate">{f.name}</span>
                <button aria-label={`Remove ${f.name}`} className="btn" onClick={() => setFiles(files.filter((_, j) => j !== i))}>Remove</button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <button className="btn-main self-start" disabled={!ready || locked || !files.length || !listOk || Boolean(busy)} onClick={scan}>
        {busy === 'scan' ? 'Scanning, this can take a few minutes...' : 'Scan documents'}
      </button>
      {busy === 'scan' && progress && <p role="status" className="muted">{progress}</p>}
      {health?.local && (
        <section className="panel flex flex-col gap-3">
          <h3>Accuracy tests</h3>
          <p className="muted">Built-in documents with known answers. Each test runs a real scan, then scores it.</p>
          <ul className="rows">
            {TESTS.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1 basis-52"><strong>{t.name}</strong><p className="muted">{busy === t.id ? (progress || 'Scanning...') : t.note}</p></div>
                <button className="btn" disabled={!ready || Boolean(busy)} onClick={() => test(t)}>{busy === t.id ? 'Running...' : 'Run test'}</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
