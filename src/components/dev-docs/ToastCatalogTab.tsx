import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, Play, Search } from 'lucide-react';
import { useToast, ToastType } from '../../context/ToastContext';
import { toastCatalog, ToastCatalogEntry } from '../../data/toastCatalog';

const TYPE_STYLE: Record<ToastType, { box: string; icon: React.ReactNode; label: string; chip: string }> = {
  success: { box: 'bg-emerald-50 border-emerald-200', icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />, label: 'Success', chip: 'bg-emerald-100 text-emerald-700' },
  error: { box: 'bg-red-50 border-red-200', icon: <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />, label: 'Error', chip: 'bg-red-100 text-red-700' },
  warning: { box: 'bg-amber-50 border-amber-200', icon: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />, label: 'Warning', chip: 'bg-amber-100 text-amber-700' },
  info: { box: 'bg-blue-50 border-blue-200', icon: <Info className="w-5 h-5 text-blue-600 shrink-0" />, label: 'Info', chip: 'bg-blue-100 text-blue-700' },
};

const TYPES: ToastType[] = ['success', 'error', 'warning', 'info'];

const ToastPreview: React.FC<{ entry: ToastCatalogEntry }> = ({ entry }) => {
  const s = TYPE_STYLE[entry.type];
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border shadow-sm ${s.box}`}>
      <div className="mt-0.5">{s.icon}</div>
      <div className="flex-1 text-sm">
        {entry.toastModule && (
          <p className="font-semibold text-xs text-slate-500 uppercase tracking-wider mb-0.5">{entry.toastModule}</p>
        )}
        <p className="font-medium text-slate-800 leading-snug">{entry.message}</p>
      </div>
      <span className="text-xs font-semibold px-2 py-1 text-slate-600">Tutup</span>
    </div>
  );
};

export const ToastCatalogTab: React.FC = () => {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'' | ToastType>('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | 'exists' | 'proposed'>('');

  const modules = useMemo(() => Array.from(new Set(toastCatalog.map((t) => t.module))), []);

  const filtered = toastCatalog.filter((t) => {
    if (typeFilter && t.type !== typeFilter) return false;
    if (moduleFilter && t.module !== moduleFilter) return false;
    if (statusFilter === 'exists' && !t.exists) return false;
    if (statusFilter === 'proposed' && t.exists) return false;
    const q = search.trim().toLowerCase();
    return !q || t.message.toLowerCase().includes(q) || t.trigger.toLowerCase().includes(q);
  });

  const grouped = modules
    .map((m) => ({ module: m, items: filtered.filter((t) => t.module === m) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3">
          <p className="text-xs text-slate-500">Total toast</p>
          <p className="text-xl font-bold text-slate-900">{toastCatalog.length}</p>
        </div>
        {TYPES.map((ty) => (
          <div key={ty} className="bg-white border border-slate-200 rounded-xl p-3">
            <p className="text-xs text-slate-500">{TYPE_STYLE[ty].label}</p>
            <p className="text-xl font-bold text-slate-900">{toastCatalog.filter((t) => t.type === ty).length}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pesan atau kondisi pemicu..."
            className="w-full h-9 pl-9 pr-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
          />
        </div>
        <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} className="h-9 px-3 text-sm border border-slate-200 rounded-lg bg-white">
          <option value="">Semua Modul</option>
          {modules.map((m) => (<option key={m} value={m}>{m}</option>))}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as '' | ToastType)} className="h-9 px-3 text-sm border border-slate-200 rounded-lg bg-white">
          <option value="">Semua Tipe</option>
          {TYPES.map((ty) => (<option key={ty} value={ty}>{TYPE_STYLE[ty].label}</option>))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as '' | 'exists' | 'proposed')} className="h-9 px-3 text-sm border border-slate-200 rounded-lg bg-white">
          <option value="">Semua Status</option>
          <option value="exists">Sudah ada di UI</option>
          <option value="proposed">Usulan</option>
        </select>
      </div>

      {grouped.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-xl py-12 text-center text-slate-500 text-sm">
          Tidak ada toast yang cocok dengan filter.
        </div>
      )}

      {grouped.map((g) => (
        <section key={g.module} className="space-y-3">
          <h3 className="text-sm font-bold text-slate-800">{g.module} <span className="text-slate-400 font-medium">({g.items.length})</span></h3>
          {g.items.map((entry) => (
            <div key={entry.id} className="bg-white border border-slate-200 rounded-xl p-4 grid lg:grid-cols-[1fr_minmax(0,1.1fr)] gap-4">
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full font-semibold ${TYPE_STYLE[entry.type].chip}`}>{TYPE_STYLE[entry.type].label}</span>
                  <span className={`px-2 py-0.5 rounded-full font-semibold ${entry.exists ? 'bg-slate-100 text-slate-700' : 'bg-violet-100 text-violet-700'}`}>
                    {entry.exists ? 'Sudah ada di UI' : 'Usulan'}
                  </span>
                </div>
                <p><span className="font-semibold text-slate-800">Kondisi pemicu: </span>{entry.trigger}</p>
                <button
                  type="button"
                  onClick={() => showToast(entry.message, entry.type, entry.toastModule)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> Uji Toast Ini
                </button>
              </div>
              <ToastPreview entry={entry} />
            </div>
          ))}
        </section>
      ))}
    </div>
  );
};
