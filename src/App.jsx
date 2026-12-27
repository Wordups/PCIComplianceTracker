import { useEffect, useState } from 'react';
import { getHealth, readRequirements, runScan, sampleScan } from './api';
import { PCI_CHECKLIST } from '../shared/checklist.js';
import Results from './components/Results';
import { btn, btnMain, card, cx, field } from './components/ui';

const STEPS = ['Choose', 'Upload', 'Results'];

function Steps({ step }) {
  return (
    <ol className="flex gap-4 text-xs print:hidden">
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === step ? 'step' : undefined} className={i === step ? 'font-semibold text-[#5eead4]' : 'text-[#8b93a7]'}>
          {i + 1}. {s}
        </li>
      ))}
    </ol>
  );
}

function FilePicker({ label, multiple, onFiles, disabled }) {
  const [over, setOver] = useState(false);
  const take = (list) => { if (!disabled && list.length) onFiles(multiple ? [...list] : [list[0]]); };
  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
      className={cx('block rounded-xl border border-dashed p-6 text-center text-sm focus-within:border-[#5eead4]',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-[#5eead4]', over ? 'border-[#5eead4]' : 'border-[#3a4152]')}
    >
      <span className="font-medium text-[#e7e9ee]">{label}</span>
      <span className="mt-1 block text-xs text-[#8b93a7]">PDF, Word (.docx), TXT or MD. Up to 10 MB each.</span>
      <input type="file" className="sr-only" multiple={multiple} disabled={disabled} accept=".pdf,.docx,.txt,.md"
        onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
    </label>
  );
}

export default function App() {
  const [health, setHealth] = useState(undefined);
  const [code, setCode] = useState('');
  const [step, setStep] = useState(0);
  const [items, setItems] = useState(null); // null = PCI checklist
  const [files, setFiles] = useState([]);
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { getHealth().then(setHealth); }, []);

  const attempt = async (label, fn) => {
    setBusy(label); setError('');
    try { await fn(); } catch (e) { setError(e.message); } finally { setBusy(''); }
  };
  const show = (r) => { setReport(r); setStep(2); window.scrollTo(0, 0); };
  const restart = () => { setStep(0); setItems(null); setFiles([]); setReport(null); setError(''); };
  const ready = Boolean(health?.scanReady);
  const locked = Boolean(health?.needsCode && !code);
  const listOk = !items || (items.length > 0 && items.every((i) => i.text.trim()));

  return (
    <div className="min-h-screen bg-[#0b0e14] p-4 font-sans text-[#e7e9ee] antialiased md:p-8 print:bg-white print:p-0 print:text-black">
      <main className="mx-auto flex max-w-4xl flex-col gap-6">
        <header className="flex flex-col gap-3">
          <div>
            <h1 className="text-xl font-semibold sm:text-2xl">High Five</h1>
            <p className="text-sm text-[#8b93a7] print:text-gray-600">Do your documents meet the requirement?</p>
          </div>
          <Steps step={step} />
        </header>

        {error && <p role="alert" className="rounded-lg border border-[#4a2226] bg-[#21100f] p-3 text-sm text-[#f87171]">{error}</p>}
        {health !== undefined && !ready && step < 2 && (
          <p className="rounded-lg border border-[#4a3f1c] bg-[#1a160e] p-3 text-sm text-[#f5c542]">
            {health ? 'This server has no AI key yet, so scans are off. The sample result works.' : 'This is a preview without a scan server. The sample result works, and uploads are off.'}
          </p>
        )}

        {step === 0 && (
          <>
            <div>
              <h2 className="text-lg font-semibold">What are you checking against?</h2>
              <p className="mt-1 text-sm text-[#8b93a7]">Your documents are checked against the list you pick here.</p>
            </div>
            {health?.needsCode && (
              <label className="text-sm">Access code
                <input type="password" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} className={cx(field, 'mt-1')} />
              </label>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              <section className={cx(card, 'flex flex-col gap-3')}>
                <h3 className="font-semibold">PCI DSS readiness</h3>
                <p className="text-sm text-[#c4c9d4]">{PCI_CHECKLIST.length} common control themes across the 12 requirements. It is a readiness check, not the full standard.</p>
                <button className={cx(btnMain, 'mt-auto')} onClick={() => { setItems(null); setStep(1); setError(''); }}>Use this checklist</button>
              </section>
              <section className={cx(card, 'flex flex-col gap-3')}>
                <h3 className="font-semibold">Your own requirements</h3>
                <p className="text-sm text-[#c4c9d4]">A customer questionnaire, contract clauses or any list you were sent.</p>
                <FilePicker label={busy === 'read' ? 'Reading the list...' : 'Upload the list'} disabled={!health || locked || Boolean(busy)}
                  onFiles={([f]) => attempt('read', async () => { setItems((await readRequirements(f, code)).items); setStep(1); })} />
                <button className={btn} onClick={() => { setItems([{ text: '' }]); setStep(1); setError(''); }}>Type them in</button>
              </section>
            </div>
            <button className={cx(btn, 'self-start')} onClick={() => show(sampleScan())}>See a sample result</button>
          </>
        )}

        {step === 1 && (
          <>
            {items && (
              <section className={cx(card, 'flex flex-col gap-3')}>
                <h2 className="text-lg font-semibold">Check the requirement list</h2>
                <p className="text-sm text-[#8b93a7]">{items.length} {items.length === 1 ? 'item' : 'items'}. Fix or remove anything that is wrong before you scan.</p>
                <ul className="flex flex-col gap-2">
                  {items.map((it, i) => (
                    <li key={i} className="flex gap-2">
                      <textarea aria-label={`Requirement ${i + 1}`} rows={3} maxLength={600} value={it.text} className={field}
                        onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
                      <button aria-label={`Remove requirement ${i + 1}`} className={btn} onClick={() => setItems(items.filter((_, j) => j !== i))}>Remove</button>
                    </li>
                  ))}
                </ul>
                <button className={cx(btn, 'self-start')} onClick={() => setItems([...items, { text: '' }])}>Add a requirement</button>
              </section>
            )}
            <section className={cx(card, 'flex flex-col gap-3')}>
              <h2 className="text-lg font-semibold">Upload your documents</h2>
              <p className="text-sm text-[#8b93a7]">Policies, procedures and past reports. The scan server does not save files. The text goes to the AI provider for the scan.</p>
              <FilePicker multiple label="Choose files or drop them here" disabled={!ready || Boolean(busy)} onFiles={(f) => setFiles([...files, ...f].slice(0, 10))} />
              {files.length > 0 && (
                <ul className="divide-y divide-[#1e2330] text-sm">
                  {files.map((f, i) => (
                    <li key={i} className="flex items-center justify-between gap-3 py-2">
                      <span className="truncate">{f.name}</span>
                      <button aria-label={`Remove ${f.name}`} className={btn} onClick={() => setFiles(files.filter((_, j) => j !== i))}>Remove</button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <div className="flex gap-3">
              <button className={btn} disabled={Boolean(busy)} onClick={() => { setStep(0); setError(''); }}>Back</button>
              <button className={btnMain} disabled={!ready || !files.length || !listOk || Boolean(busy)}
                onClick={() => attempt('scan', async () => show(await runScan(files, items, code)))}>
                {busy === 'scan' ? 'Scanning, this can take a few minutes...' : 'Scan documents'}
              </button>
            </div>
          </>
        )}

        {step === 2 && report && <Results report={report} listName={items && !report.sample ? 'Your own requirements' : 'PCI DSS readiness'} onRestart={restart} />}
      </main>
    </div>
  );
}
