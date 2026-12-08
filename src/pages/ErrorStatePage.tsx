import React from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldAlert,
  FileQuestion,
  Hourglass,
  ServerOff,
  WifiOff,
  LockKeyhole,
  Bug,
  ArrowLeft,
  RotateCw,
} from 'lucide-react';

export type ErrorStateCode = 401 | 403 | 404 | 429 | 500 | 502 | 503 | 'offline';

interface ErrorStatePageProps {
  code: ErrorStateCode;
  /** Mode pratinjau (Dokumentasi Developer): tanpa tautan simulator dan tombol aksi tidak berpindah halaman. */
  compact?: boolean;
}

export const ErrorStatePage: React.FC<ErrorStatePageProps> = ({ code, compact = false }) => {
  const { setCurrentPage } = useApp();

  const getErrorContent = () => {
    switch (code) {
      case 401:
        return {
          icon: <LockKeyhole className="w-12 h-12 text-amber-600" />,
          title: 'Sesi Berakhir',
          description: 'Sesi Anda telah berakhir atau tidak valid. Silakan masuk kembali untuk melanjutkan.',
          actionLabel: 'Masuk Kembali',
          actionIcon: <ArrowLeft className="w-4 h-4" />,
          onClick: () => setCurrentPage('daftar-draf'),
        };
      case 500:
        return {
          icon: <Bug className="w-12 h-12 text-red-600" />,
          title: 'Terjadi Kesalahan pada Sistem',
          description: 'Editools mengalami gangguan internal. Silakan coba lagi beberapa saat atau hubungi administrator.',
          actionLabel: 'Muat Ulang Laman',
          actionIcon: <RotateCw className="w-4 h-4" />,
          onClick: () => window.location.reload(),
        };
      case 'offline':
        return {
          icon: <WifiOff className="w-12 h-12 text-slate-600" />,
          title: 'Tidak Ada Koneksi Internet',
          description: 'Perangkat Anda sedang offline. Periksa jaringan lalu coba lagi.',
          actionLabel: 'Coba Lagi',
          actionIcon: <RotateCw className="w-4 h-4" />,
          onClick: () => window.location.reload(),
        };
      case 403:
        return {
          icon: <ShieldAlert className="w-12 h-12 text-red-600" />,
          title: 'Akses Ditolak',
          description: 'Halaman ini khusus untuk Administrator. Anda saat ini masuk sebagai Editor.',
          actionLabel: 'Kembali ke Daftar Draft Berita',
          actionIcon: <ArrowLeft className="w-4 h-4" />,
          onClick: () => {
            setCurrentPage('daftar-draf');
          },
        };
      case 404:
        return {
          icon: <FileQuestion className="w-12 h-12 text-amber-600" />,
          title: 'Draft Berita Tidak Ditemukan',
          description:
            'Draft berita ini mungkin telah dihapus atau ditarik dari antrean CMS utama.',
          actionLabel: 'Kembali ke Daftar Draft Berita',
          actionIcon: <ArrowLeft className="w-4 h-4" />,
          onClick: () => setCurrentPage('daftar-draf'),
        };
      case 429:
        return {
          icon: <Hourglass className="w-12 h-12 text-amber-600" />,
          title: 'Permintaan Terlalu Sering',
          description:
            'Anda telah melampaui jumlah permintaan maksimum. Harap tunggu sejenak sebelum mencoba lagi.',
          actionLabel: 'Muat Ulang Laman',
          actionIcon: <RotateCw className="w-4 h-4" />,
          onClick: () => window.location.reload(),
        };
      case 502:
        return {
          icon: <ServerOff className="w-12 h-12 text-red-600" />,
          title: 'Gagal Terhubung ke Portal RRI',
          description:
            'Analisis draft berita selesai, namun server CMS (rri.co.id) tidak merespons pengiriman data',
          actionLabel: 'Muat Ulang Laman',
          actionIcon: <RotateCw className="w-4 h-4" />,
          onClick: () => window.location.reload(),
        };
      case 503:
      default:
        return {
          icon: <WifiOff className="w-12 h-12 text-red-600" />,
          title: 'Koneksi Mesin AI Terputus',
          description:
            'Sistem tidak mendapat respons dari mesin AI. Harap hubungi Admin untuk mengecek status layanan.',
          actionLabel: 'Kembali ke Beranda',
          actionIcon: <ArrowLeft className="w-4 h-4" />,
          onClick: () => setCurrentPage('daftar-draf'),
        };
    }
  };

  const raw = getErrorContent();
  const content = compact ? { ...raw, onClick: () => undefined } : raw;

  return (
    <div className={`${compact ? 'py-4' : 'min-h-[70vh] p-6'} flex items-center justify-center animate-fade-in`}>
      <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 shadow-sm max-w-lg w-full text-center space-y-5">
        <div className="w-20 h-20 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center mx-auto shadow-2xs">
          {content.icon}
        </div>

        <div>
          <span className="text-xs font-bold text-slate-400 font-mono tracking-wider uppercase">
            Kode Galat: {code === 'offline' ? 'OFFLINE' : code}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">{content.title}</h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed max-w-md mx-auto">
            {content.description}
          </p>
        </div>

        <div className="pt-3">
          <button
            onClick={content.onClick}
            className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#1866EF] hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm"
          >
            {content.actionIcon}
            <span>{content.actionLabel}</span>
          </button>
        </div>

        {!compact && (
          <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-400">
            <span>Pratinjau Status Galat:</span>
            {([401, 403, 404, 429, 500, 502, 503] as const).map((c, i) => (
              <React.Fragment key={c}>
                {i > 0 && <span>•</span>}
                <button
                  onClick={() => setCurrentPage(`error-${c}`)}
                  className="hover:text-blue-600 underline font-mono"
                >
                  {c}
                </button>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
