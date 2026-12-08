import { readSheet } from 'read-excel-file/browser';
import type { ArticleStatus } from '../types';

export interface ImportedDraftRow {
  title: string;
  editor: string;
  unit: string;
  status: ArticleStatus;
  createdAt: string;
}

export interface ParsedImportRow {
  line: number;
  data?: ImportedDraftRow;
  error?: string;
}

export const TEMPLATE_HEADERS = [
  'Judul Draft Berita',
  'Editor',
  'Satuan Kerja',
  'Status Artikel',
  'Waktu Dibuat',
];

export const TEMPLATE_CSV =
  '\uFEFF' +
  TEMPLATE_HEADERS.join(',') +
  '\n' +
  [
    '"Contoh: Pemkab Gelar Musrenbang 2027, Warga Diajak Terlibat"',
    'Siti Rahmawati',
    'RRI Jakarta',
    'Review',
    '08 Des 2026 09:30',
  ].join(',') +
  '\n';

const COLUMN_ALIASES: Record<keyof ImportedDraftRow, string[]> = {
  title: ['judul', 'judul draft berita', 'judul draft', 'judul berita', 'title'],
  editor: ['editor', 'nama editor', 'penulis', 'jurnalis', 'author'],
  unit: ['satuan kerja', 'satker', 'unit kerja', 'unit', 'work unit'],
  status: ['status', 'status artikel', 'status article'],
  createdAt: ['waktu dibuat', 'waktu', 'tanggal dibuat', 'tanggal', 'created at', 'created'],
};

const STATUS_ALIASES: Record<string, ArticleStatus> = {
  draft: 'Draft',
  draf: 'Draft',
  pending: 'Pending',
  'menunggu review': 'Review',
  review: 'Review',
  publish: 'Publish',
  published: 'Publish',
  terbit: 'Publish',
};

const norm = (s: unknown) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

/** Parser CSV sederhana (mendukung tanda kutip, koma/titik koma, BOM). */
export const parseCsv = (text: string): string[][] => {
  const src = text.replace(/^\uFEFF/, '');
  const firstLine = src.split(/\r?\n/, 1)[0] ?? '';
  const delim = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
};

const formatDate = (d: Date) =>
  d
    .toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
    .replace('.', ':')
    .replace(/(\d{4}) /, '$1, ');

const cellToText = (v: unknown): string => {
  if (v instanceof Date) return formatDate(v);
  return String(v ?? '').trim();
};

export const readImportFile = async (file: File): Promise<string[][]> => {
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv')) return parseCsv(await file.text());
  if (name.endsWith('.xlsx')) {
    const rows = await readSheet(file);
    return rows.map((r) => r.map(cellToText));
  }
  throw new Error('Format file tidak didukung. Gunakan file .csv atau .xlsx.');
};

export const mapRows = (rows: string[][]): { rows: ParsedImportRow[]; missing: string[] } => {
  const clean = rows.filter((r) => r.some((c) => String(c ?? '').trim() !== ''));
  if (clean.length === 0) return { rows: [], missing: [] };
  const header = clean[0].map(norm);
  const idx = {} as Record<keyof ImportedDraftRow, number>;
  const missing: string[] = [];
  (Object.keys(COLUMN_ALIASES) as Array<keyof ImportedDraftRow>).forEach((k) => {
    idx[k] = header.findIndex((h) => COLUMN_ALIASES[k].includes(h));
  });
  if (idx.title < 0) missing.push('Judul Draft Berita');
  if (idx.editor < 0) missing.push('Editor');
  if (idx.unit < 0) missing.push('Satuan Kerja');
  if (idx.status < 0) missing.push('Status Artikel');
  if (idx.createdAt < 0) missing.push('Waktu Dibuat');
  if (missing.length) return { rows: [], missing };

  const out: ParsedImportRow[] = clean.slice(1).map((r, i) => {
    const line = i + 2;
    const get = (k: keyof ImportedDraftRow) => cellToText(r[idx[k]]);
    const errors: string[] = [];
    const title = get('title');
    const editor = get('editor');
    const unit = get('unit');
    const createdAt = get('createdAt');
    const status = STATUS_ALIASES[norm(get('status'))];
    if (!title) errors.push('judul kosong');
    if (!editor) errors.push('editor kosong');
    if (!unit) errors.push('satuan kerja kosong');
    if (!status) errors.push('status harus Draft, Pending, Review, atau Publish');
    if (!createdAt) errors.push('waktu dibuat kosong');
    if (errors.length) return { line, error: errors.join('; ') };
    return { line, data: { title, editor, unit, status, createdAt } };
  });
  return { rows: out, missing: [] };
};
