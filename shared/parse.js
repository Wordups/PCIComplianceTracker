import { splitSections } from './text.js';

export class UserError extends Error {}
const MAX_PAGES = 400;

const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

// Runs on the server and in the browser. buffer is a Buffer or Uint8Array.
// The readers load on demand so the page stays small until a file is chosen.
export async function parseFile({ originalname, buffer }) {
  const name = originalname;
  const ext = name.toLowerCase().split('.').pop();
  let sections;
  try {
    if (ext === 'pdf') {
      const { extractText, getDocumentProxy } = await import('unpdf');
      const pdf = await getDocumentProxy(new Uint8Array(buffer));
      if (pdf.numPages > MAX_PAGES) throw new UserError(`${name} has more than ${MAX_PAGES} pages.`);
      const { text } = await extractText(pdf, { mergePages: false });
      sections = text.map((t, i) => ({ label: `Page ${i + 1}`, text: t.trim() })).filter((s) => s.text);
    } else if (ext === 'docx') {
      const mammoth = (await import('mammoth')).default;
      const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
      const { value } = await mammoth.convertToHtml({ buffer, arrayBuffer }, { convertImage: mammoth.images.imgElement(async () => ({ src: '' })) });
      const md = value
        .replace(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gs, (_, h) => `\n# ${decode(h).replace(/\s+/g, ' ')}\n`)
        .replace(/<li[^>]*>/g, '\n- ').replace(/<\/(p|li|tr)>|<br\s*\/?>/g, '\n').replace(/<\/t[dh]>/g, ' ');
      sections = splitSections(decode(md));
    } else if (ext === 'txt' || ext === 'md') {
      sections = splitSections(new TextDecoder().decode(buffer));
    } else throw new UserError(`${name} is not supported. Use PDF, DOCX, TXT or MD.`);
  } catch (e) {
    if (e instanceof UserError) throw e;
    throw new UserError(`${name} could not be read. It may be damaged or password protected.`);
  }
  if (!sections.length) throw new UserError(`${name} has no readable text. If it is a scan, run text recognition (OCR) on it first.`);
  return { name, sections };
}

export async function parseFiles(files) {
  if (!files?.length) throw new UserError('Upload at least one document.');
  const used = new Map();
  const out = [];
  for (const f of files) {
    const doc = await parseFile(f);
    const n = (used.get(doc.name) ?? 0) + 1;
    used.set(doc.name, n);
    out.push(n > 1 ? { ...doc, name: `${doc.name} (${n})` } : doc);
  }
  return out;
}
