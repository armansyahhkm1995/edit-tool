import React from 'react';
import { X } from 'lucide-react';
import { CMSDraft } from '../../types';

interface DeleteDraftModalProps {
  isOpen: boolean;
  draft: CMSDraft | null;
  /** Jumlah riwayat pemeriksaan yang ikut terhapus. */
  historyCount: number;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteDraftModal: React.FC<DeleteDraftModalProps> = ({
  isOpen,
  draft,
  historyCount,
  onClose,
  onConfirm,
}) => {
  if (!isOpen || !draft) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="relative bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-6 animate-fade-in z-10 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-base sm:text-lg font-bold text-[#EF4444]">Hapus Draft Berita</h2>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-sm text-slate-700 leading-relaxed space-y-2">
          <p>
            Apakah Anda yakin ingin menghapus draft berita{' '}
            <span className="font-semibold text-slate-900">{draft.title}</span>?
          </p>
          <p>
            Seluruh data Riwayat Pemeriksaan
            {historyCount > 0 ? ` (${historyCount} riwayat)` : ''} milik draft ini juga akan ikut terhapus. Tindakan
            ini tidak dapat dibatalkan.
          </p>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end items-stretch sm:items-center gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto justify-center px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="w-full sm:w-auto justify-center px-5 py-2 text-sm font-semibold text-white bg-[#EF4444] hover:bg-red-700 rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            Ya, Hapus Draft
          </button>
        </div>
      </div>
    </div>
  );
};
