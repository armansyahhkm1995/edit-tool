import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { ImportedPdfDraft } from '../utils/importPdf';
import {
  User,
  CMSDraft,
  AuditCategory,
  WhitelistSource,
  StyleGuideVersion,
  AIProviderConfig,
  AuditLogItem,
  NotificationItem,
  CheckHistoryItem,
} from '../types';
import {
  mockUsers,
  mockDefaultDraft,
  mockDrafts,
  mockWhitelist,
  mockAddedSources,
  mockStyleGuideVersions,
  mockAIConfig,
  mockAuditLogs,
  mockNotifications,
  mockCheckHistory,
} from '../data/mockData';
import { useToast } from './ToastContext';

interface AuditActor {
  name: string;
  role: AuditLogItem['userRole'];
  ip: string;
}

const ADMIN_IP = '10.20.4.118';
const EDITOR_IP = '10.20.4.102';
const UNKNOWN_IP = '192.168.1.55';

/** Normalisasi domain/URL agar perbandingan tidak terpengaruh protokol, www, huruf besar, atau garis miring akhir. */
const normalizeSource = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/+$/, '');

interface LoginResult {
  ok: boolean;
  error?: string;
}

interface AppContextType {
  currentUser: User;
  isAuthenticated: boolean;
  currentPage: string;
  drafts: CMSDraft[];
  checkHistory: CheckHistoryItem[];
  activeDraft: CMSDraft;
  activeTab: 'kemiripan' | 'buku_gaya' | 'seo';
  selectedFindingId: string | null;
  whitelist: WhitelistSource[];
  addedSources: WhitelistSource[];
  styleGuides: StyleGuideVersion[];
  users: User[];
  aiConfig: AIProviderConfig;
  auditLogs: AuditLogItem[];
  notifications: NotificationItem[];
  isAiAnalyzing: boolean;
  setCurrentUser: (user: User) => void;
  switchRole: (role: 'admin' | 'editor') => void;
  setCurrentPage: (page: string) => void;
  setActiveDraft: (draft: CMSDraft) => void;
  setActiveTab: (tab: 'kemiripan' | 'buku_gaya' | 'seo') => void;
  setSelectedFindingId: (id: string | null) => void;
  runAiInspection: (draftId: string) => void;
  /** Admin boleh menghapus semua draft; Editor hanya draft miliknya sendiri. */
  canDeleteDraft: (draft: CMSDraft) => boolean;
  /** Menghapus draft beserta seluruh Riwayat Pemeriksaan miliknya. */
  deleteDraft: (id: string) => void;
  /** Pemeriksaan AI hanya boleh dijalankan satu kali per draft. */
  hasAiChecked: (draft: CMSDraft) => boolean;
  addWhitelist: (domain: string, reason: string) => boolean;
  updateWhitelist: (id: string, domain: string, reason: string) => boolean;
  deleteWhitelist: (id: string) => void;
  addAddedSource: (domain: string, reason: string) => boolean;
  updateAddedSource: (id: string, domain: string, reason: string) => boolean;
  deleteAddedSource: (id: string) => void;
  setActiveStyleGuide: (id: string) => void;
  uploadStyleGuide: (filename: string) => void;
  /** Menghapus versi Buku Gaya; versi yang sedang aktif tidak boleh dihapus. */
  deleteStyleGuide: (id: string) => void;
  addUser: (name: string, email: string, nip: string, role: 'admin' | 'editor', password: string) => boolean;
  updateUser: (id: string, name: string, email: string, nip: string, role: 'admin' | 'editor', password?: string) => boolean;
  deleteUser: (id: string) => void;
  toggleUserStatus: (id: string) => void;
  updateAIConfig: (config: Partial<AIProviderConfig>) => void;
  pullNewDraftsFromCMS: () => void;
  /** Menambahkan draft dari file PDF artikel (pengganti sementara sinkronisasi CMS). */
  importDrafts: (items: ImportedPdfDraft[]) => void;
  login: (identifier: string, password: string) => LoginResult;
  logout: () => void;
  /** Mencatat aktivitas pengguna aktif ke Audit Log. */
  logActivity: (category: AuditCategory, detail: string) => void;
}

const ADMIN_ONLY_PAGES = [
  'buku-gaya',
  'manajemen-pengguna',
  'konfigurasi-provider',
  'dokumentasi-developer',
  'audit-log',
];

const stripPassword = (user: User): User => {
  const { password: _password, ...rest } = user;
  return rest;
};

const formatNow = () =>
  new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { showToast } = useToast();

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('rri_editools_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return mockUsers[1]; // Siti Rahmawati (Editor) - akses minimal sebelum login
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('rri_editools_auth') === 'true';
  });

  const [currentPage, setCurrentPage] = useState<string>(() => {
    const saved = localStorage.getItem('rri_editools_page');
    // Halaman Ringkasan sudah dihapus; sesi lama yang tersimpan diarahkan ke Daftar Draft Berita
    if (!saved || saved === 'ringkasan') return 'daftar-draf';
    return saved;
  });

  const [drafts, setDrafts] = useState<CMSDraft[]>(mockDrafts);
  const [checkHistory, setCheckHistory] = useState<CheckHistoryItem[]>(mockCheckHistory);
  const [activeDraft, setActiveDraft] = useState<CMSDraft>(mockDefaultDraft);
  const [activeTab, setActiveTab] = useState<'kemiripan' | 'buku_gaya' | 'seo'>('kemiripan');
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>('f-kmp-1');
  const [whitelist, setWhitelist] = useState<WhitelistSource[]>(mockWhitelist);
  const [addedSources, setAddedSources] = useState<WhitelistSource[]>(mockAddedSources);
  const [styleGuides, setStyleGuides] = useState<StyleGuideVersion[]>(mockStyleGuideVersions);
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [aiConfig, setAiConfig] = useState<AIProviderConfig>(mockAIConfig);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(mockAuditLogs);
  const [notifications, setNotifications] = useState<NotificationItem[]>(mockNotifications);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('rri_editools_user', JSON.stringify(stripPassword(currentUser)));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('rri_editools_auth', isAuthenticated ? 'true' : 'false');
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem('rri_editools_page', currentPage);
  }, [currentPage]);

  const currentActor = (): AuditActor => ({
    name: currentUser.name,
    role: currentUser.role === 'admin' ? 'Administrator' : 'Editor',
    ip: currentUser.role === 'admin' ? ADMIN_IP : EDITOR_IP,
  });

  const writeAuditLog = (category: AuditCategory, detail: string, actor: AuditActor = currentActor()) => {
    const newLog: AuditLogItem = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: formatNow(),
      timezone: 'Asia/Jakarta (WIB)',
      userName: actor.name,
      userRole: actor.role,
      category,
      detail,
      ip: actor.ip,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const logActivity = (category: AuditCategory, detail: string) => writeAuditLog(category, detail);

  const switchRole = (role: 'admin' | 'editor') => {
    if (role === 'admin') {
      const admin = users.find((u) => u.role === 'admin') || mockUsers[0];
      setCurrentUser(stripPassword(admin));
      localStorage.setItem('rri_editools_user', JSON.stringify(stripPassword(admin)));
      showToast(`Beralih ke akun Administrator: ${admin.name}`, 'info', 'Role Switcher');
    } else {
      const editor = users.find((u) => u.role === 'editor') || mockUsers[1];
      setCurrentUser(stripPassword(editor));
      localStorage.setItem('rri_editools_user', JSON.stringify(stripPassword(editor)));
      // Pastikan editor langsung diarahkan keluar jika sedang di halaman admin
      if (ADMIN_ONLY_PAGES.includes(currentPage)) {
        setCurrentPage('daftar-draf');
        localStorage.setItem('rri_editools_page', 'daftar-draf');
      }
      showToast(`Beralih ke akun Editor: ${editor.name}`, 'info', 'Role Switcher');
    }
  };

  const login = (identifier: string, password: string): LoginResult => {
    const clean = identifier.trim().toLowerCase();
    const user = users.find(
      (u) => u.email.toLowerCase() === clean || (u.nip && u.nip.toLowerCase() === clean)
    );

    if (!user || !user.password || user.password !== password) {
      writeAuditLog(
        'Login',
        `Gagal masuk: NIP/email atau kata sandi salah (${identifier.trim() || 'kosong'})`,
        { name: identifier.trim() || 'Tidak diketahui', role: 'Tidak diketahui', ip: UNKNOWN_IP }
      );
      return { ok: false, error: 'NIP/email atau kata sandi salah.' };
    }
    if (user.status !== 'active') {
      writeAuditLog('Login', 'Gagal masuk: akun dinonaktifkan', {
        name: user.name,
        role: user.role === 'admin' ? 'Administrator' : 'Editor',
        ip: UNKNOWN_IP,
      });
      return { ok: false, error: 'Akun Anda dinonaktifkan. Hubungi administrator.' };
    }

    const safeUser = stripPassword(user);
    setCurrentUser(safeUser);
    setIsAuthenticated(true);
    setCurrentPage('daftar-draf');
    localStorage.setItem('rri_editools_user', JSON.stringify(safeUser));
    localStorage.setItem('rri_editools_auth', 'true');
    localStorage.setItem('rri_editools_page', 'daftar-draf');

    writeAuditLog(
      'Login',
      `Berhasil masuk ke Editools menggunakan ${clean === user.email.toLowerCase() ? 'email' : 'NIP'}`,
      {
        name: user.name,
        role: user.role === 'admin' ? 'Administrator' : 'Editor',
        ip: user.role === 'admin' ? ADMIN_IP : EDITOR_IP,
      }
    );
    showToast(
      `Login berhasil sebagai ${user.role === 'admin' ? 'Administrator' : 'Editor'}: ${user.name}`,
      'success',
      'Modul Autentikasi'
    );
    return { ok: true };
  };

  const logout = () => {
    writeAuditLog('Login', 'Keluar dari Editools');
    setIsAuthenticated(false);
    localStorage.removeItem('rri_editools_auth');
    localStorage.removeItem('rri_editools_user');
    localStorage.removeItem('rri_editools_page');
    // Reset default user ke editor agar tidak ada sisa hak akses admin
    const defaultEditor = users.find((u) => u.role === 'editor') || mockUsers[1];
    setCurrentUser(stripPassword(defaultEditor));
    setCurrentPage('daftar-draf');
    showToast('Anda telah berhasil keluar dari sistem.', 'info');
  };

  const hasAiChecked = (draft: CMSDraft) => !!draft.aiChecked || draft.checkStatus !== 'Belum Diperiksa';

  const isDraftOwner = (draft: CMSDraft) =>
    draft.journalist.split('|')[0].trim().toLowerCase() === currentUser.name.trim().toLowerCase();

  const canDeleteDraft = (draft: CMSDraft) => currentUser.role === 'admin' || isDraftOwner(draft);

  const deleteDraft = (id: string) => {
    const target = drafts.find((d) => d.id === id);
    if (!target) return;
    if (!canDeleteDraft(target)) {
      showToast('Tindakan ditolak: Editor hanya dapat menghapus draft berita miliknya sendiri', 'error', 'Modul Daftar Draft');
      return;
    }
    const removedHistory = checkHistory.filter((h) => h.draftId === id).length;
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    setCheckHistory((prev) => prev.filter((h) => h.draftId !== id));
    logActivity(
      'Draft berita',
      `Menghapus draft berita ${target.artCode} - ${target.title.substring(0, 40)}${target.title.length > 40 ? '...' : ''} beserta ${removedHistory} riwayat pemeriksaannya`
    );
    showToast(
      removedHistory > 0
        ? `Draft berita dan ${removedHistory} riwayat pemeriksaannya berhasil dihapus`
        : 'Draft berita berhasil dihapus',
      'success',
      'Modul Daftar Draft'
    );
  };

  const runAiInspection = (draftId: string) => {
    if (hasAiChecked(activeDraft)) {
      showToast('Draft ini sudah pernah diperiksa AI. Pemeriksaan hanya dapat dijalankan satu kali.', 'warning', 'AI Engine');
      return;
    }
    const actor = currentActor();
    setIsAiAnalyzing(true);
    showToast('Memulai pemeriksaan AI pada draft berita...', 'info', 'AI Engine');

    setTimeout(() => {
      setIsAiAnalyzing(false);
      const result: Partial<CMSDraft> = {
        checkStatus: 'Pelanggaran',
        similarityScore: 18.4,
        similarityLevel: 'Rendah',
        aiDetectionScore: 12,
        aiDetectionLevel: 'Aman',
        aiChecked: true,
      };
      setActiveDraft((prev) => ({ ...prev, ...result }));
      setDrafts((prev) => prev.map((d) => (d.id === draftId ? { ...d, ...result } : d)));

      const ref = `${activeDraft.artCode} - ${activeDraft.title.substring(0, 40)}...`;
      const count = (cat: 'kemiripan' | 'buku_gaya' | 'seo') =>
        activeDraft.findings.filter((f) => f.category === cat).length;
      writeAuditLog('Pemeriksaan kemiripan', `Menjalankan pemeriksaan kemiripan pada ${ref} (skor 18.4%, ${count('kemiripan')} temuan)`, actor);
      writeAuditLog('Pemeriksaan deteksi AI', `Menjalankan pemeriksaan deteksi penulisan AI pada ${ref} (skor 12%)`, actor);
      writeAuditLog('Pemeriksaan buku gaya', `Menjalankan pemeriksaan kepatuhan Buku Gaya pada ${ref} (${count('buku_gaya')} pelanggaran)`, actor);
      writeAuditLog('Pemeriksaan SEO & AI-Search', `Menjalankan pemeriksaan SEO & AI-Search pada ${ref} (${count('seo')} usulan)`, actor);

      showToast(
        'Analisis selesai. Hasil evaluasi tata bahasa, SEO, dan kemiripan telah dimuat',
        'success',
        'Modul Analisis & Detail Draf'
      );
    }, 1500);
  };

  const importDrafts = (items: ImportedPdfDraft[]) => {
    const base = Date.now();
    const actor = currentActor();
    const now = new Date();
    const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const pad = (n: number) => String(n).padStart(2, '0');
    const stamp = `${pad(now.getDate())} ${bulan[now.getMonth()]} ${now.getFullYear()}, ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const created: CMSDraft[] = items.map((it, i) => ({
      id: `draft-imp-${base}-${i}`,
      artCode: `ART-${String(base + i).slice(-5)}`,
      title: it.title,
      journalist: actor.name,
      cmsStatus: 'Draft',
      checkStatus: 'Belum Diperiksa',
      updatedAt: stamp,
      wordCount: it.words,
      paragraphCount: it.paragraphs.length,
      contentParagraphs: it.paragraphs.map((text, k) => ({ id: k + 1, text })),
      similarityScore: 0,
      similarityLevel: 'Rendah',
      aiDetectionScore: 0,
      aiDetectionLevel: 'Aman',
      findings: [],
    }));
    setDrafts((prev) => [...created.reverse(), ...prev]);
    const names = items.map((it) => it.fileName).join(', ');
    logActivity('Sinkronisasi CMS', `Mengimpor ${items.length} draft berita dari file PDF: ${names}`);
    showToast(`Berhasil mengimpor ${items.length} draft berita dari file PDF`, 'success', 'Modul Daftar Draft');
  };

  const pullNewDraftsFromCMS = () => {
    const actor = currentActor();
    showToast('Menghubungkan ke CMS RRI untuk sinkronisasi draft berita...', 'info');
    setTimeout(() => {
      writeAuditLog('Sinkronisasi CMS', 'Menarik 3 draft berita terbaru dari CMS RRI', actor);
      showToast('Berhasil menarik 3 draft berita terbaru dari CMS RRI', 'success');
    }, 1200);
  };

  /**
   * Domain/URL tidak boleh berada di dua daftar sekaligus (Sumber Dikecualikan dan Sumber Ditambahkan),
   * dan tidak boleh ganda dalam daftar yang sama. Mengembalikan true bila lolos.
   */
  const validateSource = (
    domain: string,
    target: 'whitelist' | 'added',
    ignoreId?: string
  ): boolean => {
    const key = normalizeSource(domain);
    const sameList = target === 'whitelist' ? whitelist : addedSources;
    const otherList = target === 'whitelist' ? addedSources : whitelist;
    const otherName = target === 'whitelist' ? 'Sumber Ditambahkan' : 'Sumber Dikecualikan';
    const thisName = target === 'whitelist' ? 'Sumber Dikecualikan' : 'Sumber Ditambahkan';
    const moduleName = target === 'whitelist' ? 'Modul Sumber Dikecualikan' : 'Modul Sumber Ditambahkan';

    if (sameList.some((item) => item.id !== ignoreId && normalizeSource(item.domain) === key)) {
      showToast(`Domain/URL ${domain} sudah ada di daftar ${thisName}.`, 'error', moduleName);
      return false;
    }
    if (otherList.some((item) => normalizeSource(item.domain) === key)) {
      showToast(
        `Domain/URL ${domain} sudah terdaftar di ${otherName}. Hapus dari sana terlebih dahulu.`,
        'error',
        moduleName
      );
      return false;
    }
    return true;
  };

  const createSource = (domain: string, reason: string): WhitelistSource => ({
    id: `src-${Date.now()}`,
    domain,
    type: domain.includes('/') ? 'URL' : 'Domain',
    addedBy: `${currentUser.name} | RRI Jakarta`,
    addedAt: formatNow(),
    reason,
    status: 'active',
  });

  const addWhitelist = (domain: string, reason: string): boolean => {
    if (!validateSource(domain, 'whitelist')) return false;
    setWhitelist((prev) => [createSource(domain, reason), ...prev]);
    logActivity('Sumber dikecualikan', `Menambahkan sumber dikecualikan: ${domain}`);
    showToast(
      'Sumber dikecualikan baru berhasil ditambahkan ke daftar',
      'success',
      'Modul Sumber Dikecualikan'
    );
    return true;
  };

  const updateWhitelist = (id: string, domain: string, reason: string): boolean => {
    if (!validateSource(domain, 'whitelist', id)) return false;
    setWhitelist((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, domain, reason, type: domain.includes('/') ? 'URL' : 'Domain' }
          : item
      )
    );
    logActivity('Sumber dikecualikan', `Memperbarui sumber dikecualikan: ${domain}`);
    showToast('Data sumber dikecualikan berhasil diperbarui', 'success', 'Modul Sumber Dikecualikan');
    return true;
  };

  const deleteWhitelist = (id: string) => {
    const target = whitelist.find((item) => item.id === id);
    setWhitelist((prev) => prev.filter((item) => item.id !== id));
    logActivity('Sumber dikecualikan', `Menghapus sumber dikecualikan: ${target?.domain ?? id}`);
    showToast(
      'Sumber dikecualikan berhasil dihapus. Domain ini akan kembali dihitung dalam skor kemiripan',
      'success',
      'Modul Sumber Dikecualikan'
    );
  };

  const addAddedSource = (domain: string, reason: string): boolean => {
    if (!validateSource(domain, 'added')) return false;
    setAddedSources((prev) => [createSource(domain, reason), ...prev]);
    logActivity('Sumber ditambahkan', `Menambahkan sumber referensi pembanding AI: ${domain}`);
    showToast(
      'Sumber baru berhasil ditambahkan sebagai referensi pembanding AI',
      'success',
      'Modul Sumber Ditambahkan'
    );
    return true;
  };

  const updateAddedSource = (id: string, domain: string, reason: string): boolean => {
    if (!validateSource(domain, 'added', id)) return false;
    setAddedSources((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, domain, reason, type: domain.includes('/') ? 'URL' : 'Domain' }
          : item
      )
    );
    logActivity('Sumber ditambahkan', `Memperbarui sumber referensi pembanding AI: ${domain}`);
    showToast('Data sumber ditambahkan berhasil diperbarui', 'success', 'Modul Sumber Ditambahkan');
    return true;
  };

  const deleteAddedSource = (id: string) => {
    const target = addedSources.find((item) => item.id === id);
    setAddedSources((prev) => prev.filter((item) => item.id !== id));
    logActivity(
      'Sumber ditambahkan',
      `Menghapus sumber referensi pembanding AI: ${target?.domain ?? id}`
    );
    showToast(
      'Sumber berhasil dihapus. Domain ini tidak lagi dipakai sebagai referensi pembanding AI',
      'success',
      'Modul Sumber Ditambahkan'
    );
  };

  const setActiveStyleGuide = (id: string) => {
    const target = styleGuides.find((sg) => sg.id === id);
    logActivity('Buku gaya', `Mengaktifkan Buku Gaya ${target?.version ?? ''} (${target?.filename ?? id}) sebagai referensi utama AI`);
    setStyleGuides((prev) =>
      prev.map((sg) => ({
        ...sg,
        isActive: sg.id === id,
      }))
    );
    showToast(
      'Buku Gaya versi tersebut berhasil diaktifkan sebagai referensi utama AI',
      'success',
      'Modul Buku Gaya Redaksi'
    );
  };

  const uploadStyleGuide = (filename: string) => {
    const newVersionNum = `v2.${styleGuides.length + 2}`;
    const newSg: StyleGuideVersion = {
      id: `sg-${Date.now()}`,
      version: newVersionNum,
      filename,
      uploadedBy: currentUser.name,
      uploadedAt: new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }) + ' WIB',
      isActive: false,
      pageCount: 52,
      lineCount: 1540,
      articles: [
        {
          chapter: 'BAB I: PENDAHULUAN & STANDAR KOSAKATA TERKINI',
          content: 'Pedoman revisi tata bahasa dan akronim media publik digital tahun 2026.',
        },
      ],
    };
    setStyleGuides((prev) => [newSg, ...prev]);
    logActivity('Buku gaya', `Mengunggah Buku Gaya ${filename} (${newVersionNum})`);
    showToast(
      'Dokumen Buku Gaya berhasil diunggah dan teks siap ditinjau',
      'success',
      'Modul Buku Gaya Redaksi'
    );
  };

  const deleteStyleGuide = (id: string) => {
    const target = styleGuides.find((sg) => sg.id === id);
    if (!target) return;
    if (target.isActive) {
      showToast(
        'Versi Buku Gaya yang sedang aktif tidak dapat dihapus. Aktifkan versi lain terlebih dahulu',
        'error',
        'Modul Buku Gaya Redaksi'
      );
      return;
    }
    setStyleGuides((prev) => prev.filter((sg) => sg.id !== id));
    logActivity('Buku gaya', `Menghapus Buku Gaya ${target.version} (${target.filename})`);
    showToast('Versi Buku Gaya berhasil dihapus', 'success', 'Modul Buku Gaya Redaksi');
  };

  /** NIP dan email harus unik karena keduanya dipakai untuk login. */
  const validateUserIdentity = (email: string, nip: string, ignoreId?: string): boolean => {
    const others = users.filter((u) => u.id !== ignoreId);
    if (nip && others.some((u) => u.nip === nip)) {
      showToast(`NIP ${nip} sudah terdaftar pada pengguna lain.`, 'error', 'Modul Manajemen Pengguna');
      return false;
    }
    if (email && others.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      showToast(`Email ${email} sudah terdaftar pada pengguna lain.`, 'error', 'Modul Manajemen Pengguna');
      return false;
    }
    return true;
  };

  const addUser = (name: string, email: string, nip: string, role: 'admin' | 'editor', password: string) => {
    if (!validateUserIdentity(email, nip)) return false;
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name,
      email,
      password,
      role,
      nip,
      status: 'active',
    };
    setUsers((prev) => [...prev, newUser]);
    logActivity('Manajemen akun', `Menambahkan pengguna baru: ${name} (${role === 'admin' ? 'Administrator' : 'Editor'})`);
    showToast('Pengguna baru berhasil ditambahkan ke dalam sistem', 'success', 'Modul Manajemen Pengguna');
    return true;
  };

  const updateUser = (
    id: string,
    name: string,
    email: string,
    nip: string,
    role: 'admin' | 'editor',
    password?: string
  ) => {
    if (!validateUserIdentity(email, nip, id)) return false;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, name, email, nip, role, ...(password ? { password } : {}) } : u
      )
    );
    logActivity('Manajemen akun', `Memperbarui data pengguna: ${name} (${role === 'admin' ? 'Administrator' : 'Editor'})${password ? ', kata sandi diubah' : ''}`);
    showToast('Peran dan hak akses pengguna berhasil diperbarui', 'success', 'Modul Manajemen Pengguna');
    return true;
  };

  const toggleUserStatus = (id: string) => {
    if (id === currentUser.id) {
      showToast(
        'Tindakan ditolak: Anda tidak dapat menonaktifkan akun yang sedang digunakan',
        'error',
        'Modul Manajemen Pengguna'
      );
      return;
    }
    const target = users.find((u) => u.id === id);
    const nextStatus = target?.status === 'active' ? 'inactive' : 'active';
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: nextStatus } : u
      )
    );
    logActivity('Manajemen akun', `${nextStatus === 'inactive' ? 'Menonaktifkan' : 'Mengaktifkan kembali'} akun pengguna: ${target?.name ?? id}`);
    if (nextStatus === 'inactive') {
      showToast(`Pengguna ${target?.name || ''} telah dinonaktifkan`, 'warning', 'Modul Manajemen Pengguna');
    } else {
      showToast(`Pengguna ${target?.name || ''} berhasil diaktifkan kembali`, 'success', 'Modul Manajemen Pengguna');
    }
  };

  const deleteUser = (id: string) => {
    if (id === currentUser.id) {
      showToast(
        'Tindakan ditolak: Anda tidak dapat menghapus akun yang sedang digunakan',
        'error',
        'Modul Manajemen Pengguna'
      );
      return;
    }
    const target = users.find((u) => u.id === id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
    logActivity('Manajemen akun', `Menghapus akun pengguna: ${target?.name ?? id}`);
    showToast(
      `Pengguna ${target?.name || ''} berhasil dihapus dari sistem`,
      'success',
      'Modul Manajemen Pengguna'
    );
  };

  const updateAIConfig = (config: Partial<AIProviderConfig>) => {
    const changes: string[] = [];
    const diff = (
      label: string,
      key: keyof AIProviderConfig,
      unit: string
    ) => {
      const next = config[key];
      if (next !== undefined && next !== aiConfig[key]) {
        changes.push(`Mengubah ambang batas ${label} dari ${aiConfig[key]}${unit} menjadi ${next}${unit}`);
      }
    };
    diff('Deteksi Kemiripan (Plagiarisme)', 'similarityThreshold', '%');
    diff('Kepatuhan Buku Gaya Editorial', 'styleGuideThreshold', ' pelanggaran');
    diff('Optimasi SEO & AI-Search', 'seoThreshold', ' skor');
    diff('Deteksi Penulisan AI', 'aiDetectionThreshold', '%');

    setAiConfig((prev) => ({ ...prev, ...config }));
    if (changes.length === 0) {
      logActivity('Konfigurasi ambang batas', 'Menyimpan konfigurasi ambang batas tanpa perubahan nilai');
    } else {
      changes.forEach((c) => logActivity('Konfigurasi ambang batas', c));
    }
    showToast(
      'Konfigurasi ambang batas berhasil disimpan',
      'success',
      'Modul Konfigurasi Ambang Batas'
    );
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        currentPage,
        drafts,
        checkHistory,
        activeDraft,
        activeTab,
        selectedFindingId,
        whitelist,
        addedSources,
        styleGuides,
        users,
        aiConfig,
        auditLogs,
        notifications,
        isAiAnalyzing,
        setCurrentUser,
        switchRole,
        setCurrentPage,
        setActiveDraft,
        setActiveTab,
        setSelectedFindingId,
        runAiInspection,
        canDeleteDraft,
        deleteDraft,
        hasAiChecked,
        addWhitelist,
        updateWhitelist,
        deleteWhitelist,
        addAddedSource,
        updateAddedSource,
        deleteAddedSource,
        setActiveStyleGuide,
        uploadStyleGuide,
        deleteStyleGuide,
        addUser,
        updateUser,
        deleteUser,
        toggleUserStatus,
        updateAIConfig,
        pullNewDraftsFromCMS,
        importDrafts,
        login,
        logout,
        logActivity,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
