/** Membaca file PDF artikel di peramban dan mengambil judul serta paragraf teksnya. */

export interface ImportedPdfDraft {
  fileName: string;
  title: string;
  paragraphs: string[];
  pages: number;
  words: number;
}

const MAX_SIZE = 25 * 1024 * 1024;

interface Line {
  y: number;
  size: number;
  text: string;
}

export async function readPdfArticle(file: File): Promise<ImportedPdfDraft> {
  if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
    throw new Error('Format file tidak didukung. Gunakan file PDF.');
  }
  if (file.size > MAX_SIZE) {
    throw new Error('Ukuran file melebihi 25 MB.');
  }

  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data });
  let pdf;
  try {
    pdf = await task.promise;
  } catch {
    throw new Error('File PDF tidak dapat dibaca atau rusak.');
  }

  const lines: Line[] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const rows = new Map<number, { size: number; parts: { x: number; s: string }[] }>();
    for (const it of content.items) {
      if (!('str' in it) || !it.str.trim()) continue;
      const x = it.transform[4];
      const y = Math.round(it.transform[5]);
      const key = [...rows.keys()].find((k) => Math.abs(k - y) <= 2) ?? y;
      const row = rows.get(key) ?? { size: 0, parts: [] };
      row.size = Math.max(row.size, Math.abs(it.transform[3]));
      row.parts.push({ x, s: it.str });
      rows.set(key, row);
    }
    [...rows.entries()]
      .sort((a, b) => b[0] - a[0])
      .forEach(([y, row]) => {
        row.parts.sort((a, b) => a.x - b.x);
        lines.push({
          y: y - p * 100000,
          size: row.size,
          text: row.parts.map((q) => q.s).join(' ').replace(/\s+/g, ' ').trim(),
        });
      });
  }
  const pages = pdf.numPages;
  await task.destroy();

  const filled = lines.filter((l) => l.text);
  if (filled.length === 0) {
    throw new Error('PDF tidak berisi teks yang dapat dibaca (kemungkinan hasil scan gambar).');
  }

  // Judul: baris berhuruf terbesar di awal dokumen (digabung bila berurutan)
  const head = filled.slice(0, 8);
  const maxSize = Math.max(...head.map((l) => l.size));
  const titleIdx: number[] = [];
  for (let i = 0; i < head.length; i++) {
    if (Math.abs(head[i].size - maxSize) < 0.6) titleIdx.push(i);
    else if (titleIdx.length) break;
  }
  const baseName = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
  const title = (titleIdx.map((i) => filled[i].text).join(' ').trim() || baseName).slice(0, 200);

  // Paragraf: pisahkan bila jarak antarbaris lebih besar dari jarak normal
  const bodyLines = filled.filter((_, i) => !titleIdx.includes(i));
  const gaps = bodyLines
    .slice(1)
    .map((l, i) => Math.abs(bodyLines[i].y - l.y))
    .filter((g) => g > 0 && g < 60)
    .sort((a, b) => a - b);
  const normal = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 14;
  const paragraphs: string[] = [];
  let cur = '';
  bodyLines.forEach((l, i) => {
    const gap = i === 0 ? 0 : Math.abs(bodyLines[i - 1].y - l.y);
    if (cur && gap > normal * 1.45) {
      paragraphs.push(cur.trim());
      cur = '';
    }
    cur += (cur ? ' ' : '') + l.text;
  });
  if (cur.trim()) paragraphs.push(cur.trim());

  const words = paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
  return { fileName: file.name, title, paragraphs, pages, words };
}
