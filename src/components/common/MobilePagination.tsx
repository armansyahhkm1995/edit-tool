import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface MobilePaginationProps {
  /** Teks ringkasan, mis. "Menampilkan 1-5 dari 42 data". */
  summary: string;
  totalPages: number;
  /** Bila diisi, komponen dikontrol dari luar; bila tidak, halaman disimpan lokal (prototipe). */
  page?: number;
  onPageChange?: (page: number) => void;
  perPageOptions?: number[];
}

/**
 * Paginasi khusus layar kecil (format mengikuti Aintelligence).
 * Saat daftar kartu lebih panjang dari layar, paginasi muncul sebagai bottom bar yang menempel
 * di bawah layar; saat posisi aslinya (di akhir daftar) sudah terlihat, bar itu menghilang.
 */
export const MobilePagination: React.FC<MobilePaginationProps> = ({
  summary,
  totalPages,
  page,
  onPageChange,
  perPageOptions = [10, 25, 50],
}) => {
  const [localPage, setLocalPage] = useState(1);
  const inlineRef = useRef<HTMLDivElement>(null);
  const [belowFold, setBelowFold] = useState(false);

  const current = page ?? localPage;
  const go = (p: number) => {
    const next = Math.min(Math.max(1, p), totalPages);
    if (onPageChange) onPageChange(next);
    else setLocalPage(next);
  };
  const numbers = Array.from(new Set([1, 2, 3, totalPages].filter((n) => n >= 1 && n <= totalPages)));

  useEffect(() => {
    const el = inlineRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setBelowFold(!entry.isIntersecting && entry.boundingClientRect.top > 0),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const controls = (
    <div className="flex items-center justify-between gap-2">
      <div className="relative shrink-0">
        <select
          aria-label="Jumlah baris per halaman"
          className="appearance-none h-9 bg-slate-50 border border-slate-200 text-slate-800 font-medium rounded-lg pl-2.5 pr-7 cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {perPageOptions.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>
      <div className="flex items-center gap-1 min-w-0">
        <button
          type="button"
          aria-label="Halaman sebelumnya"
          disabled={current === 1}
          onClick={() => go(current - 1)}
          className="w-8 h-9 shrink-0 flex items-center justify-center border border-slate-200 rounded-lg text-slate-700 active:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {numbers.map((n, i) => (
          <React.Fragment key={n}>
            {i > 0 && n - numbers[i - 1] > 1 && <span className="px-0.5 text-slate-400">...</span>}
            <button
              type="button"
              onClick={() => go(n)}
              className={`w-7 h-9 shrink-0 rounded-lg font-bold flex items-center justify-center cursor-pointer ${
                n === current ? 'bg-[#1866EF] text-white shadow-2xs' : 'text-slate-700 active:bg-slate-100'
              }`}
            >
              {n}
            </button>
          </React.Fragment>
        ))}
        <button
          type="button"
          aria-label="Halaman berikutnya"
          disabled={current === totalPages}
          onClick={() => go(current + 1)}
          className="w-8 h-9 shrink-0 flex items-center justify-center border border-slate-200 rounded-lg text-slate-700 active:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Posisi asli: di akhir daftar */}
      <div ref={inlineRef} className="sm:hidden p-4 border-t border-slate-200 bg-white space-y-2.5 text-xs text-slate-600">
        <p>{summary}</p>
        {controls}
      </div>

      {/* Bottom bar: muncul selama posisi asli belum terlihat di layar */}
      {belowFold &&
        createPortal(
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 shadow-[0_-4px_12px_rgba(15,23,42,0.08)] px-4 py-2.5 text-xs text-slate-600">
          <p className="mb-1.5 text-[11px] text-slate-500">{summary}</p>
          {controls}
        </div>,
        document.body
      )}
    </>
  );
};
