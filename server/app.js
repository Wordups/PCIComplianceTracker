import express from 'express';
import multer from 'multer';
import { createHash, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { PCI_CHECKLIST } from '../shared/checklist.js';
import { SOC_CHECKLIST } from '../shared/soc.js';
import { extractRequirements, findSteeringText } from '../shared/text.js';
import { parseFiles, UserError } from '../shared/parse.js';
import { scan } from './scan.js';

const digest = (s) => createHash('sha256').update(String(s ?? '')).digest();

function readChecklist(body) {
  if (body.checklist === 'pci') return PCI_CHECKLIST;
  if (body.checklist === 'soc') return SOC_CHECKLIST;
  let items;
  try { items = JSON.parse(body.items); } catch { throw new UserError('The requirement list could not be read.'); }
  if (!Array.isArray(items) || !items.length) throw new UserError('Add at least one requirement.');
  if (items.length > 150) throw new UserError('Scan 150 requirements or fewer at a time.');
  return items.map((it, i) => {
    const text = String(it?.text ?? '').trim().slice(0, 600);
    if (!text) throw new UserError('A requirement is empty. Fill it in or remove it.');
    return { id: `R${i + 1}`, title: text.length > 90 ? `${text.slice(0, 87)}...` : text, text, group: String(it.group ?? 'Your requirements').slice(0, 200) };
  });
}

export function createApp({ apiKey, model, accessCode, fetchImpl } = {}) {
  const app = express();
  app.disable('x-powered-by');
  // Memory only: uploads never touch the disk and are gone when the request ends.
  const upload = multer({ storage: multer.memoryStorage(), limits: { files: 10, fileSize: 10 * 1024 * 1024, fieldSize: 200_000 } }).array('files');

  app.use((_, res, next) => {
    res.set({
      'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'",
    });
    next();
  });
  app.get('/api/health', (_, res) => res.json({ ok: true, scanReady: Boolean(apiKey), needsCode: Boolean(accessCode) }));
  app.use('/api', (req, res, next) => {
    if (accessCode && !timingSafeEqual(digest(req.get('x-access-code')), digest(accessCode))) {
      return res.status(401).json({ error: 'Enter a valid access code.' });
    }
    next();
  });
  app.post('/api/requirements', upload, async (req, res) => {
    const items = extractRequirements(await parseFiles(req.files));
    if (!items.length) throw new UserError('No requirements were found. You can type them in instead.');
    res.json({ items });
  });
  app.post('/api/scan', upload, async (req, res) => {
    if (!apiKey) return res.status(503).json({ error: 'Scanning is not set up on this server yet.' });
    const checklist = readChecklist(req.body);
    const documents = await parseFiles(req.files);
    const results = await scan({ documents, checklist, apiKey, model, fetchImpl });
    res.json({ results, warnings: findSteeringText(documents), documents: documents.map((d) => d.name), scannedAt: new Date().toISOString() });
  });

  const base = '/PCIComplianceTracker/';
  app.use(base, express.static(fileURLToPath(new URL('../dist', import.meta.url))));
  app.get('/', (_, res) => res.redirect(base));

  app.use((err, _req, res, _next) => {
    if (err instanceof UserError) return res.status(400).json({ error: err.message });
    if (err instanceof multer.MulterError) return res.status(400).json({ error: 'Upload up to 10 files, 10 MB each.' });
    // Log the kind of failure only, never document text.
    console.error('request failed:', err?.name, /^AI /.test(err?.message) ? err.message : '');
    res.status(502).json({ error: 'The scan did not finish, so no results were produced. Try again.' });
  });
  return app;
}
