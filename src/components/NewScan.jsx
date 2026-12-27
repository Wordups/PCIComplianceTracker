import { useState } from 'react';
import { readRequirements, runScan } from '../api';
import { PCI_CHECKLIST } from '../../shared/checklist.js';
import { FilePicker } from './ui';

export default function NewScan({ health, onDone }) {
  const [code, setCode] = useState('');
  const [mode, setMode] = useState('pci');
  const [items, setItems] = useState([]);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const own = mode === 'own';
  const ready = Boolean(health?.scanReady);
  const locked = Boolean(health?.needsCode && !code);
  const listOk = !own || (items.length > 0 && items.every((i) => i.text.trim()));

  const attempt = async (label, fn) => {
    setBusy(label); setError('');
    try { await fn(); } catch (e) { setError(e.message); } finally { setBusy(''); }
  };
  const scan = () => attempt('scan', async () => {
    const report = await runScan(files, own ? items : null, code);
    onDone({ ...report, listName: own ? 'Your own requirements' : 'PCI DSS readiness' });
  });

  return (
    <>
      <div className="top"><h2>New scan</h2></div>
      {health !== undefined && !ready && (
        <p className="note">{health ? 'This server has no AI key yet, so scans are off.' : 'This is a preview without a scan server, so uploads are off.'} You can still open the sample from Overview.</p>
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
          <button className="btn" aria-pressed={!own} onClick={() => setMode('pci')}>PCI DSS readiness</button>
          <button className="btn" aria-pressed={own} onClick={() => setMode('own')}>Your own requirements</button>
        </div>
        {!own && <p className="muted">{PCI_CHECKLIST.length} common control themes across the 12 requirements. It is a readiness check, not the full standard.</p>}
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
        <p className="muted">Policies, procedures and past reports. The scan server does not save files. The text goes to the AI provider for the scan.</p>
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
    </>
  );
}
