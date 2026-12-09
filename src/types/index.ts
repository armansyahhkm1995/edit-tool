export type UserRole = 'admin' | 'editor';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  nip?: string;
  status: 'active' | 'inactive';
}

export type ArticleStatus = 'Draft' | 'Pending' | 'Publish' | 'Review';
export type CMSStatus = 'Menunggu Review' | 'Draf' | 'Terbit' | ArticleStatus;
export type CheckStatus = 'Belum Diperiksa' | 'Aman' | 'Pelanggaran';
export type FindingSeverity = 'Tinggi' | 'Sedang' | 'Rendah';
export type FindingCategory = 'kemiripan' | 'buku_gaya' | 'seo';

export interface FindingItem {
  id: string;
  code: string; // e.g. "Temuan #KMP-01"
  category: FindingCategory;
  severity: FindingSeverity;
  title: string;
  matchedSnippet: string;
  similarityPercent?: number;
  matchedSource?: string;
  aiIndication?: string;
  ruleViolated?: string;
  recommendation: string;
  paragraphIndex?: number;
}

export interface CMSDraft {
  id: string;
  artCode: string; // e.g. "ART-8942"
  title: string;
  journalist: string;
  cmsStatus: CMSStatus;
  checkStatus: CheckStatus;
  violationCount?: number;
  updatedAt: string;
  wordCount: number;
  paragraphCount: number;
  contentParagraphs: Array<{
    id: number;
    text: string;
    matchedFindingId?: string;
    similarityPercent?: number;
    matchedSource?: string;
  }>;
  similarityScore: number;
  similarityLevel: 'Rendah' | 'Sedang' | 'Tinggi';
  aiDetectionScore: number;
  aiDetectionLevel: 'Aman' | 'Waspada' | 'Tinggi';
  findings: FindingItem[];
  /** True setelah "Periksa dengan AI" dijalankan; pemeriksaan hanya boleh sekali per draft. */
  aiChecked?: boolean;
}

export interface CheckHistoryItem {
  id: string;
  draftId: string;
  draftArtCode: string;
  draftTitle: string;
  version: string;
  time: string;
  triggerBy: string;
  similarityScore: string;
  similarityLevel: 'Rendah' | 'Sedang' | 'Tinggi';
  findingsCount: number;
  editor?: string;
  styleGuideCount?: number;
  styleGuideScore?: string;
  styleGuideLevel?: 'Aman' | 'Sedang' | 'Tinggi';
  aiDetectionCount?: number;
  aiDetectionScore?: string;
  aiDetectionLevel?: 'Aman' | 'Sedang' | 'Tinggi';
  seoAiCount?: number;
  seoAiScore?: string;
  seoAiLevel?: 'Optimal' | 'Cukup' | 'Rendah';
  articleStatus?: ArticleStatus;
}

export interface WhitelistSource {
  id: string;
  domain: string;
  type: 'Domain' | 'URL';
  addedBy: string;
  addedAt: string;
  reason: string;
  status: 'active' | 'inactive';
}

export interface StyleGuideVersion {
  id: string;
  version: string;
  filename: string;
  uploadedBy: string;
  uploadedAt: string;
  isActive: boolean;
  pageCount: number;
  lineCount: number;
  articles: Array<{
    chapter: string;
    content: string;
  }>;
}

export interface AIProviderConfig {
  similarityThreshold: number;
  styleGuideThreshold: number;
  seoThreshold: number;
  aiSearchThreshold: number;
  aiDetectionThreshold: number;
}

export type AuditCategory =
  | 'Login'
  | 'Sinkronisasi CMS'
  | 'Draft berita'
  | 'Pemeriksaan kemiripan'
  | 'Pemeriksaan deteksi AI'
  | 'Pemeriksaan buku gaya'
  | 'Pemeriksaan SEO & AI-Search'
  | 'Riwayat pemeriksaan'
  | 'Buku gaya'
  | 'Sumber dikecualikan'
  | 'Sumber ditambahkan'
  | 'Konfigurasi ambang batas'
  | 'Manajemen akun';

/** Daftar kategori aktivitas (dipakai filter Audit Log). */
export const AUDIT_CATEGORIES: AuditCategory[] = [
  'Login',
  'Sinkronisasi CMS',
  'Draft berita',
  'Pemeriksaan kemiripan',
  'Pemeriksaan deteksi AI',
  'Pemeriksaan buku gaya',
  'Pemeriksaan SEO & AI-Search',
  'Riwayat pemeriksaan',
  'Buku gaya',
  'Sumber dikecualikan',
  'Sumber ditambahkan',
  'Konfigurasi ambang batas',
  'Manajemen akun',
];

export interface AuditLogItem {
  id: string;
  timestamp: string;
  timezone: string;
  userName: string;
  userRole: 'Administrator' | 'Editor' | 'Tidak diketahui';
  category: AuditCategory;
  detail: string;
  ip: string;
}

export interface NotificationItem {
  id: string;
  section: 'Hari Ini' | 'Kemarin';
  title: string;
  time: string;
  status: 'success' | 'warning' | 'error' | 'info';
  isRead: boolean;
}
