import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  History,
  ExternalLink,
} from 'lucide-react';
import { CMSDraft, FindingCategory, FindingItem, CheckHistoryItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { DRAFT_VERSIONS_DATA } from './riwayatData';
import { DetailTabBar } from '../detail-split/DetailTabBar';
import { DetailFindingsColumn } from '../detail-split/DetailFindingsColumn';
import { DetailArticleColumn } from '../detail-split/DetailArticleColumn';
import { MobilePaneSwitch, MobilePane } from '../detail-split/MobilePaneSwitch';
import { BukuGayaTextModal } from '../modals/BukuGayaTextModal';

interface RiwayatSplitDetailViewProps {
  activeDraft: CMSDraft;
  activeVersionId: string;
  onOpenVersions: () => void;
  onBackToHistory: () => void;
  selectedHistory?: CheckHistoryItem | null;
}

export const RiwayatSplitDetailView: React.FC<RiwayatSplitDetailViewProps> = ({
  activeDraft,
  activeVersionId,
  onOpenVersions,
  onBackToHistory,
  selectedHistory,
}) => {
  const { styleGuides } = useApp();
  const [activeTab, setActiveTab] = useState<FindingCategory>('kemiripan');
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<MobilePane>('temuan');
  const [seoSubFilter, setSeoSubFilter] = useState<'Semua' | 'SEO' | 'AI-Search'>('Semua');
  const [isStyleGuideModalOpen, setIsStyleGuideModalOpen] = useState(false);

  const activeStyleGuide = styleGuides.find((sg) => sg.isActive) || styleGuides[0];

  const currentActiveVer =
    DRAFT_VERSIONS_DATA.find((v) => v.id === activeVersionId) || DRAFT_VERSIONS_DATA[0];

  // Reset selected finding when active tab changes
  useEffect(() => {
    setSelectedFindingId(null);
  }, [activeTab]);

  // Counts for tabs
  const kemiripanCount = activeDraft.findings.filter((f) => f.category === 'kemiripan').length;
  const bukuGayaCount = activeDraft.findings.filter((f) => f.category === 'buku_gaya').length;
  const seoCount = activeDraft.findings.filter((f) => f.category === 'seo').length;

  // Filtered findings for active tab
  const currentTabFindings = activeDraft.findings.filter((f) => {
    if (f.category !== activeTab) return false;
    if (activeTab === 'seo') {
      if (seoSubFilter === 'SEO') return f.code.startsWith('Temuan #SEO');
      if (seoSubFilter === 'AI-Search') return f.code.startsWith('Temuan #AIS');
    }
    return true;
  });

  // Handle clicking a finding -> smoothly scroll to and highlight relevant text in article panel
  const handleFindingClick = (finding: FindingItem) => {
    setSelectedFindingId(finding.id);
    let targetId = `art-p-${finding.paragraphIndex ?? 1}`;
    if (finding.id === 'f-seo-1') {
      targetId = 'art-p-1';
    } else if (
      finding.id === 'f-seo-2' ||
      finding.id === 'f-seo-4' ||
      finding.id === 'f-ais-1'
    ) {
      targetId = 'art-p-1-lead';
    }
    if (window.matchMedia('(max-width: 1023px)').matches) {
      setMobilePane('naskah');
    }
    setTimeout(() => {
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  const displayTitle = selectedHistory?.draftTitle || activeDraft.title;
  const displayTime = selectedHistory?.time || activeDraft.updatedAt;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-5 animate-fade-in">
      {/* Back navigation */}
      <div className="flex items-center">
        <button
          type="button"
          onClick={onBackToHistory}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors py-1 px-1 rounded-lg hover:bg-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Riwayat Pemeriksaan</span>
        </button>
      </div>

      {/* Title & Metadata Header Card */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <h1 className="text-xl font-bold text-blue-700 leading-snug">
            {displayTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Wartawan: <span className="font-semibold text-slate-700">{activeDraft.journalist}</span>{' '}
            · Waktu Ubah:{' '}
            <span className="font-semibold text-slate-700">{displayTime} WIB</span> ·
            Status CMS:{' '}
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              {activeDraft.cmsStatus}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          {/* Versioning tertiary button on the left of Buka di CMS */}
          <button
            type="button"
            onClick={onOpenVersions}
            className="h-10 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 rounded-lg transition-colors cursor-pointer shadow-2xs flex flex-col items-start justify-center text-left shrink-0"
            title="Lihat Riwayat Versi Pemeriksaan"
          >
            <div className="flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-[#1866EF]" />
              <span className="text-xs font-bold text-slate-900">{currentActiveVer.version}</span>
              <span className="px-1.5 py-0.2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[9px] font-semibold">
                Aktif
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-normal leading-tight">
              {currentActiveVer.isAI
                ? 'Dibuat oleh AI Assistant'
                : `Disunting oleh ${currentActiveVer.createdBy.split(' (')[0]} (${currentActiveVer.createdAt.split(' WIB')[0]})`}
            </span>
          </button>

          <a
            href="https://rri.co.id/cms"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs h-10"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Buka di CMS</span>
          </a>
        </div>
      </div>

      {/* AI Status Indicators Bar - Metric Cards (Kemiripan, Deteksi AI, Buku Gaya, SEO & AI-Search) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {/* Card 1: Kemiripan */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between shadow-2xs min-h-[115px] sm:min-h-[125px] transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-900 uppercase tracking-wider">
              Kemiripan
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
              Selesai
            </span>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-emerald-900 tracking-tight">
              18.4%
            </div>
            <div className="text-[11px] text-emerald-700/90 mt-1">
              Ambang batas &lt; 20% (Aman)
            </div>
          </div>
        </div>

        {/* Card 2: Deteksi AI */}
        <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between shadow-2xs min-h-[115px] sm:min-h-[125px] transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-900 uppercase tracking-wider">
              Deteksi AI
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
              Aman
            </span>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-blue-900 tracking-tight">
              12%
            </div>
            <div className="text-[11px] text-blue-700/90 mt-1">
              Indikasi teks manusiawi dominan
            </div>
          </div>
        </div>

        {/* Card 3: Buku Gaya */}
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between shadow-2xs min-h-[115px] sm:min-h-[125px] transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-900 uppercase tracking-wider">
              Buku Gaya
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
              Tinjauan
            </span>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-amber-900 tracking-tight">
              {bukuGayaCount} Temuan
            </div>
            <div className="text-[11px] text-amber-700/90 mt-1">
              Kepatuhan pedoman redaksi RRI
            </div>
          </div>
        </div>

        {/* Card 4: SEO & AI-Search */}
        <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between shadow-2xs min-h-[115px] sm:min-h-[125px] transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-900 uppercase tracking-wider">
              SEO & AI-Search
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-300">
              Optimasi
            </span>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-purple-900 tracking-tight">
              {seoCount} Usulan
            </div>
            <div className="text-[11px] text-purple-700/90 mt-1">
              Visibilitas mesin telusur & LLM
            </div>
          </div>
        </div>
      </div>

      {/* TAB NAVIGATION: SAMA SEPERTI DI DETAIL DRAFT BERITA */}
      <DetailTabBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setSelectedFindingId(null);
        }}
        kemiripanCount={kemiripanCount}
        bukuGayaCount={bukuGayaCount}
        seoCount={seoCount}
      />

      <MobilePaneSwitch pane={mobilePane} onChange={setMobilePane} findingsCount={currentTabFindings.length} />

      {/* MAIN SPLIT-VIEW: KIRI = DAFTAR TEMUAN (5 COLS), KANAN = DRAFT BERITA (7 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <DetailFindingsColumn
          activeTab={activeTab}
          currentTabFindings={currentTabFindings}
          selectedFindingId={selectedFindingId}
          onFindingClick={handleFindingClick}
          activeStyleGuideName={activeStyleGuide?.filename || 'Pedoman Standar Redaksi RRI 2026 (v2.4)'}
          onOpenStyleGuideModal={() => setIsStyleGuideModalOpen(true)}
          seoSubFilter={seoSubFilter}
          setSeoSubFilter={setSeoSubFilter}
          totalSeoCount={seoCount}
          isRiwayat={true}
          className={mobilePane === 'naskah' ? 'hidden lg:flex' : ''}
        />

        <DetailArticleColumn
          activeTab={activeTab}
          selectedFindingId={selectedFindingId}
          className={mobilePane === 'temuan' ? 'hidden lg:flex' : ''}
        />
      </div>

      {/* Modal Buku Gaya */}
      <BukuGayaTextModal
        isOpen={isStyleGuideModalOpen}
        onClose={() => setIsStyleGuideModalOpen(false)}
        styleGuide={activeStyleGuide}
      />
    </div>
  );
};
