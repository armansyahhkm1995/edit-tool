import React, { useState } from 'react';
import { ErrorStatePage } from '../../pages/ErrorStatePage';
import { errorCatalog, emptyCatalog } from '../../data/errorCatalog';

export const ErrorEmptyTab: React.FC = () => {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800">Halaman Error ({errorCatalog.length})</h3>
        <p className="text-xs text-slate-500">Error non-toast yang menggantikan seluruh halaman. Pratinjau memakai komponen asli ErrorStatePage.</p>
        {errorCatalog.map((e) => {
          const key = String(e.code);
          return (
            <div key={key} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900"><span className="font-mono text-slate-500">{e.code === 'offline' ? 'OFFLINE' : e.code}</span> · {e.name}</p>
                  <p className="text-xs text-slate-600 mt-1"><span className="font-semibold text-slate-800">Pemicu: </span>{e.trigger}</p>
                  <p className="text-xs text-slate-600"><span className="font-semibold text-slate-800">Aksi: </span>{e.action}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${e.wired ? 'bg-slate-100 text-slate-700' : 'bg-violet-100 text-violet-700'}`}>
                    {e.wired ? 'Sudah dipakai di alur' : 'Halaman siap, belum dipasang'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpen(open === key ? null : key)}
                    className="h-8 px-3 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    {open === key ? 'Tutup Pratinjau' : 'Lihat Pratinjau'}
                  </button>
                </div>
              </div>
              {open === key && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl">
                  <ErrorStatePage code={e.code} compact />
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800">Empty State ({emptyCatalog.length})</h3>
        <p className="text-xs text-slate-500">Tampilan saat data kosong atau hasil pencarian/filter tidak ditemukan.</p>
        <div className="grid md:grid-cols-2 gap-3">
          {emptyCatalog.map((e) => (
            <div key={e.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">{e.module}</p>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${e.exists ? 'bg-slate-100 text-slate-700' : 'bg-violet-100 text-violet-700'}`}>
                  {e.exists ? 'Sudah ada di UI' : 'Usulan'}
                </span>
              </div>
              <div className="border border-dashed border-slate-200 rounded-lg py-6 text-center text-slate-500">
                <p className="font-semibold text-slate-700 text-sm">{e.message}</p>
                <p className="text-xs mt-1">Coba sesuaikan kata kunci pencarian atau filter</p>
              </div>
              <p className="text-xs text-slate-600"><span className="font-semibold text-slate-800">Pemicu: </span>{e.trigger}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
