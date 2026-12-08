import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Upload, FileText, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { ImportedPdfDraft, readPdfArticle } from '../../utils/importPdf';

interface ImportDraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (items: ImportedPdfDraft[]) => void;
}

export const ImportDraftModal: React.FC<ImportDraftModalProps> = ({ isOpen, onClose, onImport }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<ImportedPdfDraft[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);

  if (!isOpen) return null;

  const reset = () => {
    setItems([]);
    setErrors([]);
    setLoading(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    setLoading(true);
    const ok: ImportedPdfDraft[] = [];
    const bad: string[] = [];
    for (const f of list) {
      try {
        ok.push(await readPdfArticle(f));
      } catch (e) {
        bad.push(`${f.name}: ${e instanceof Error ? e.message : 'File tidak dapat dibaca.'}`);
      }
    }
    setItems((prev) => [...prev, ...ok]);
    setErrors(bad);
    setLoading(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleImport = () => {
    if (items.length === 0) return;
    onImport(items);
    handleClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={handleClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
        <div className="p-5 border-b border-slate-100 flex items-start justify-between shrink-0">
          <div>
            <h2 className="text-base font-bold text-slate-900">Impor Draft Berita dari PDF</h2>
            <p className="text-xs text-slate-500 mt-1">
              Unggah file PDF artikel. Judul dan isi artikel dibaca langsung dari PDF lalu ditambahkan ke Daftar Draft Berita.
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
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              dragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) handleFiles(e.target.files);
              }}
            />
            {loading ? (
              <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-700">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" /> Membaca file PDF...
              </div>
            ) : (
              <>
                <Upload className="w-7 h-7 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 mt-2">Klik atau seret file PDF ke sini</p>
                <p className="text-xs text-slate-500 mt-1">
                  PDF dengan teks terbaca (maks. 25 MB per file). Boleh memilih lebih dari satu file.
                </p>
              </>
            )}
          </div>

          {errors.length > 0 && (
            <div className="space-y-1.5">
              {errors.map((er) => (
                <div key={er} className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{er}</span>
                </div>
              ))}
            </div>
          )}

          {items.length > 0 && (
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> {items.length} artikel siap diimpor
              </span>
              <ul className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {items.map((it, i) => (
                  <li key={`${it.fileName}-${i}`} className="p-3 flex items-start gap-3">
                    <FileText className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 leading-snug">{it.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{it.fileName}</p>
                      <p className="text-xs text-slate-500">
                        {it.pages} halaman · {it.paragraphs.length} paragraf · {it.words} kata
                      </p>
                    </div>
                    <button
                      type="button"
                      title="Hapus dari daftar"
                      onClick={() => setItems((prev) => prev.filter((_, k) => k !== i))}
                      className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="w-full sm:w-auto justify-center px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={items.length === 0 || loading}
            className="w-full sm:w-auto justify-center px-4 py-2 text-xs font-semibold text-white bg-[#1866EF] rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Impor {items.length > 0 ? `${items.length} Draft` : 'Draft'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
