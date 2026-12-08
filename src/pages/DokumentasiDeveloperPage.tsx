import React, { useState } from 'react';
import { ToastCatalogTab } from '../components/dev-docs/ToastCatalogTab';
import { ErrorEmptyTab } from '../components/dev-docs/ErrorEmptyTab';

type DocTab = 'toast' | 'error';

export const DokumentasiDeveloperPage: React.FC = () => {
  const [tab, setTab] = useState<DocTab>('toast');

  const tabClass = (active: boolean) =>
    `px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer transition-colors ${
      active ? 'bg-[#1866EF] text-white' : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-blue-700 tracking-tight">Dokumentasi Developer</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
          Menu khusus tim developer (bukan untuk klien; dihapus di produksi). Memetakan seluruh toast,
          halaman error, dan empty state yang mungkin muncul di Editools. Label &quot;Usulan&quot; berarti belum ada di UI.
        </p>
      </div>

      <div className="inline-flex gap-1 bg-white border border-slate-200 rounded-xl p-1">
        <button type="button" onClick={() => setTab('toast')} className={tabClass(tab === 'toast')}>Katalog Toast</button>
        <button type="button" onClick={() => setTab('error')} className={tabClass(tab === 'error')}>Error & Empty Page</button>
      </div>

      {tab === 'toast' ? <ToastCatalogTab /> : <ErrorEmptyTab />}
    </div>
  );
};
