import React from 'react';
import { useApp } from '../context/AppContext';
import { CMSDraft } from '../types';
import { mockCheckHistory } from '../data/mockData';
import {
  FileText,
  Clock,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  RotateCw,
  ArrowRight,
  ShieldCheck,
  Search,
  BookOpen,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Users,
} from 'lucide-react';

export const RingkasanPage: React.FC = () => {
  const { drafts, setActiveDraft, setCurrentPage, pullNewDraftsFromCMS, currentUser } = useApp();

  // Metrics calculation
  const totalDrafts = drafts.length;
  const reviewDrafts = drafts.filter(
    (d) => d.cmsStatus === 'Review' || d.cmsStatus === 'Menunggu Review'
  );
  const pendingOrDraft = drafts.filter(
    (d) => d.cmsStatus === 'Draft' || d.cmsStatus === 'Draf' || d.cmsStatus === 'Pending'
  );
  const publishedDrafts = drafts.filter(
    (d) => d.cmsStatus === 'Publish' || d.cmsStatus === 'Terbit'
  );

  // Priority drafts (top 5 drafts that are in review or have findings)
  const priorityDrafts = drafts.slice(0, 5);

  // Recent inspection history (top 4 items)
  const recentHistory = mockCheckHistory.slice(0, 4);

  const handleOpenDraft = (draft: CMSDraft) => {
    setActiveDraft(draft);
    setCurrentPage('detail-draf');
  };

  const handleOpenHistory = () => {
    setCurrentPage('riwayat-pemeriksaan');
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-7 animate-fade-in">
      {/* Top Welcome / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-blue-700 tracking-tight">
              Ringkasan Pemeriksaan Draft Berita
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[#1866EF] border border-blue-200">
              Live CMS Monitor
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
            Selamat datang kembali, <strong className="text-slate-800">{currentUser.name}</strong> ({currentUser.role === 'admin' ? 'Administrator Redaksi' : 'Editor Berita'}). Pantau status 4 pilar analisis AI, antrean draft prioritas, dan riwayat pemeriksaan secara berkala.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
          <button
            onClick={() => setCurrentPage('daftar-draf')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            <span>Semua Draft</span>
          </button>
          <button
            onClick={pullNewDraftsFromCMS}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#1866EF] hover:bg-blue-700 text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Tarik CMS</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Drafts */}
        <div className="bg-white p-4.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Total Draft Tersinkron</p>
            <p className="text-2xl font-bold text-slate-900">{totalDrafts}</p>
            <p className="text-[11px] text-slate-400">Terhubung ke CMS RRI</p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1866EF] shrink-0">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Menunggu Review */}
        <div className="bg-white p-4.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Menunggu Review</p>
            <p className="text-2xl font-bold text-amber-600">{reviewDrafts.length}</p>
            <p className="text-[11px] text-amber-600/80 font-medium">Prioritas pemeriksaan hari ini</p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Perlu Revisi / Tindak Lanjut */}
        <div className="bg-white p-4.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Perlu Tindak Lanjut</p>
            <p className="text-2xl font-bold text-purple-600">{pendingOrDraft.length}</p>
            <p className="text-[11px] text-slate-400">Draft atau Revisi Jurnalis</p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4: Telah Terbit */}
        <div className="bg-white p-4.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Draft Telah Terbit</p>
            <p className="text-2xl font-bold text-emerald-600">{publishedDrafts.length}</p>
            <p className="text-[11px] text-emerald-600/80 font-medium">Lolos kurasi & Buku Gaya</p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 4 AI Pillars Health Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Status 4 Pilar Pemeriksaan AI Redaksi
            </h2>
            <p className="text-xs text-slate-500">
              Kondisi kesehatan naskah berdasarkan verifikasi algoritma AI terpasang
            </p>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Semua Sistem AI Aktif
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Pilar 1: Kemiripan */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1866EF] flex items-center justify-center font-bold text-xs">
                  <Search className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800">Kemiripan Konten</h3>
                  <p className="text-[11px] text-slate-400">Web & Sindikasi</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Aman
              </span>
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900">18.4%</span>
                <span className="text-[11px] text-slate-500">Ambang: &lt; 25%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
                <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '18.4%' }} />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              48 draft dalam ambang aman rendah. Tidak ada indikasi pelanggaran hak cipta berat.
            </p>
          </div>

          {/* Pilar 2: Deteksi AI */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800">Deteksi AI Gen</h3>
                  <p className="text-[11px] text-slate-400">Integritas Jurnalis</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Aman
              </span>
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900">12.0%</span>
                <span className="text-[11px] text-slate-500">Ambang: &lt; 30%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
                <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '12%' }} />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Didominasi penulisan manusia asli (human-written). Naskah mempertahankan sentuhan jurnalisme RRI.
            </p>
          </div>

          {/* Pilar 3: Buku Gaya */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xs">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800">Buku Gaya Redaksi</h3>
                  <p className="text-[11px] text-slate-400">Edisi 2026 (Aktif)</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                3 Temuan
              </span>
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900">94.2%</span>
                <span className="text-[11px] text-slate-500">Kepatuhan EBI</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
                <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: '94.2%' }} />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Temuan umum: verba tutur kutipan langsung (Bab V.7) dan penulisan lambang persen huruf.
            </p>
          </div>

          {/* Pilar 4: SEO & AI-Search */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-xs">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800">SEO & AI-Search</h3>
                  <p className="text-[11px] text-slate-400">Google & Perplexity</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                Optimal
              </span>
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-slate-900">82.5</span>
                <span className="text-[11px] text-slate-500">Skor Indexing</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
                <div className="bg-teal-500 h-1.5 rounded-full" style={{ width: '82.5%' }} />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Struktur judul, ringkasan 5W+1H, serta entitas kata kunci memenuhi standar mesin pencari LLM.
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Section: Antrean Prioritas Draft & Riwayat Pemeriksaan */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column (2 spans): Antrean Prioritas Draft Berita */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Antrean Prioritas Draft Berita
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Draft naskah terbaru yang memerlukan verifikasi dan persetujuan editor
              </p>
            </div>
            <button
              onClick={() => setCurrentPage('daftar-draf')}
              className="text-xs font-semibold text-[#1866EF] hover:text-blue-800 inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Lihat Semua Draft ({totalDrafts})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {priorityDrafts.map((draft) => (
              <div
                key={draft.id}
                onClick={() => handleOpenDraft(draft)}
                className="p-4 sm:px-5 hover:bg-blue-50/40 transition-colors cursor-pointer group flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      {draft.artCode}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        draft.cmsStatus === 'Review' || draft.cmsStatus === 'Menunggu Review'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : draft.cmsStatus === 'Publish' || draft.cmsStatus === 'Terbit'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {draft.cmsStatus}
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-slate-500 font-medium truncate">
                      {draft.journalist}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-900 group-hover:text-[#1866EF] transition-colors line-clamp-1">
                    {draft.title}
                  </h3>

                  <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-0.5">
                    <span>Kemiripan: <strong className="text-slate-700">{draft.similarityScore}% ({draft.similarityLevel})</strong></span>
                    <span>•</span>
                    <span>AI Gen: <strong className="text-slate-700">{draft.aiDetectionScore}% ({draft.aiDetectionLevel})</strong></span>
                    <span>•</span>
                    <span>{draft.wordCount} kata</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenDraft(draft);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 group-hover:bg-[#1866EF] text-[#1866EF] group-hover:text-white text-xs font-semibold transition-all shadow-xs"
                  >
                    <span>Periksa Split-View</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
            <button
              onClick={() => setCurrentPage('daftar-draf')}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Buka modul Daftar Draft Berita untuk memfilter berdasarkan status atau kata kunci</span>
              <ArrowRight className="w-3 h-3 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Right Column (1 span): Riwayat Pemeriksaan Terkini */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden space-y-4">
          <div className="p-5 pb-0 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Riwayat Pemeriksaan AI
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Audit pemeriksaan terakhir
              </p>
            </div>
            <button
              onClick={handleOpenHistory}
              className="text-xs font-semibold text-[#1866EF] hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Semua Riwayat</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="px-5 divide-y divide-slate-100">
            {recentHistory.map((item) => (
              <div
                key={item.id}
                onClick={handleOpenHistory}
                className="py-3.5 hover:bg-slate-50/80 transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                    {item.draftArtCode}
                  </span>
                  <span className="text-slate-400">{item.time}</span>
                </div>

                <h4 className="text-xs font-semibold text-slate-800 line-clamp-1 hover:text-[#1866EF] transition-colors">
                  {item.draftTitle}
                </h4>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Pemeriksa: <strong className="text-slate-700">{item.triggerBy}</strong></span>
                  <span className="text-slate-400 font-mono text-[10px]">{item.version}</span>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-100">
                    Kemiripan: {item.similarityScore}
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-100">
                    Buku Gaya: {item.styleGuideScore}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-slate-50 border-t border-slate-100">
            <button
              onClick={handleOpenHistory}
              className="w-full py-2 px-3 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-xs font-semibold text-slate-700 hover:text-[#1866EF] transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span>Buka Log Riwayat Lengkap</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
