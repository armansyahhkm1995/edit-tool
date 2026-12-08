import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Upload, FileSpreadsheet, Download, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  ImportedDraftRow,
  ParsedImportRow,
  TEMPLATE_CSV,
  mapRows,
  readImportFile,
} from '../../utils/importDrafts';

interface ImportDraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (rows: ImportedDraftRow[], fileName: string) => void;
}

export const ImportDraftModal: React.FC<ImportDraftModalProps> = ({ isOpen, onClose, onImport }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState<ParsedImportRow[]>([]);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  if (!isOpen) return null;

  const reset = () => {
    setFileName('');
    setRows([]);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFile = async (file: File) => {
    reset();
    setFileName(file.name);
    try {
      const raw = await readImportFile(file);
      const result = mapRows(raw);
      if (result.missing.length) {
        setError(`Kolom wajib tidak ditemukan: ${result.missing.join(', ')}. Pastikan baris pertama berisi nama kolom.`);
      } else if (result.rows.length === 0) {
        setError('File tidak berisi data. Isi minimal satu baris di bawah nama kolom.');
      } else {
        setRows(result.rows);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'File tidak dapat dibaca.');
    }
  };

  const downloadTemplate = () => {
    const blob = new Blob([TEMPLATE_CSV], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_import_draft_berita.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const valid = rows.filter((r) => r.data);
  const invalid = rows.filter((r) => r.error);

  const handleImport = () => {
    if (valid.length === 0) return;
    onImport(valid.map((r) => r.data!), fileName);
    handleClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={handleClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
        <div className="p-5 border-b border-slate-100 flex items-start justify-between shrink-0">
          <div>
            <h2 className="text-base font-bold text-slate-900">Impor Draft Berita dari File</h2>
            <p className="text-xs text-slate-500 mt-1">
              Unggah file CSV atau Excel (.xlsx) berisi daftar draft berita. Data akan ditambahkan ke Daftar Draft Berita.
            </p>
          </div>
          <button
            onClick={handleClose}
            title="Tutup"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handleFile(f);
            }}
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              dragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
            {fileName ? (
              <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-800">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                {fileName}
              </div>
            ) : (
              <>
                <Upload className="w-7 h-7 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 mt-2">Klik atau seret file ke sini</p>
                <p className="text-xs text-slate-500 mt-1">Format yang didukung: .csv dan .xlsx</p>
              </>
            )}
          </div>

          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
            <p className="font-semibold text-slate-800">Kolom yang dibutuhkan (baris pertama = nama kolom):</p>
            <p>
              <b>Judul Draft Berita</b>, <b>Editor</b>, <b>Satuan Kerja</b>, <b>Status Artikel</b> (Draft / Pending / Review / Publish),{' '}
              <b>Waktu Dibuat</b> (contoh: 08 Des 2026 09:30)
            </p>
            <button
              type="button"
              onClick={downloadTemplate}
              className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Unduh template CSV
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {rows.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" /> {valid.length} baris siap diimpor
                </span>
                {invalid.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-red-600">
                    <AlertCircle className="w-4 h-4" /> {invalid.length} baris dilewati
                  </span>
                )}
              </div>
              <div className="border border-slate-200 rounded-lg overflow-x-auto max-h-56 overflow-y-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 sticky top-0">
                    <tr>
                      <th className="px-3 py-2">Baris</th>
                      <th className="px-3 py-2">Judul</th>
                      <th className="px-3 py-2">Editor | Satker</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Waktu Dibuat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((r) =>
                      r.data ? (
                        <tr key={r.line}>
                          <td className="px-3 py-2 text-slate-400">{r.line}</td>
                          <td className="px-3 py-2 max-w-[220px] truncate" title={r.data.title}>{r.data.title}</td>
                          <td className="px-3 py-2 whitespace-nowrap">{r.data.editor} | {r.data.unit}</td>
                          <td className="px-3 py-2">{r.data.status}</td>
                          <td className="px-3 py-2 whitespace-nowrap">{r.data.createdAt}</td>
                        </tr>
                      ) : (
                        <tr key={r.line} className="bg-red-50/60">
                          <td className="px-3 py-2 text-slate-400">{r.line}</td>
                          <td className="px-3 py-2 text-red-600" colSpan={4}>Dilewati: {r.error}</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 flex justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={valid.length === 0}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1866EF] rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Impor {valid.length > 0 ? `${valid.length} Draft` : 'Draft'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
