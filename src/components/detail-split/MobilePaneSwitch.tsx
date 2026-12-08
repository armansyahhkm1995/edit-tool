import React from 'react';
import { ListChecks, FileText } from 'lucide-react';

export type MobilePane = 'temuan' | 'naskah';

interface MobilePaneSwitchProps {
  pane: MobilePane;
  onChange: (pane: MobilePane) => void;
  findingsCount: number;
}

/** Pengalih panel Temuan / Naskah — hanya tampil di layar kecil (di bawah lg). */
export const MobilePaneSwitch: React.FC<MobilePaneSwitchProps> = ({ pane, onChange, findingsCount }) => (
  <div className="lg:hidden sticky top-16 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2 bg-[#F8FAFC]/95 backdrop-blur">
    <div className="grid grid-cols-2 gap-1 p-1 bg-white border border-slate-200 rounded-xl shadow-xs">
      <button
        type="button"
        onClick={() => onChange('temuan')}
        className={`py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
          pane === 'temuan' ? 'bg-[#1866EF] text-white shadow-sm' : 'text-slate-600'
        }`}
      >
        <ListChecks className="w-4 h-4" />
        Temuan ({findingsCount})
      </button>
      <button
        type="button"
        onClick={() => onChange('naskah')}
        className={`py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
          pane === 'naskah' ? 'bg-[#1866EF] text-white shadow-sm' : 'text-slate-600'
        }`}
      >
        <FileText className="w-4 h-4" />
        Naskah Berita
      </button>
    </div>
  </div>
);
