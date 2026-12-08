import type { ErrorStateCode } from '../pages/ErrorStatePage';

export interface ErrorCatalogEntry {
  code: ErrorStateCode;
  name: string;
  trigger: string;
  action: string;
  /** true = sudah dipasang di alur UI; false = tersedia sebagai halaman namun belum dipanggil. */
  wired: boolean;
}

export const errorCatalog: ErrorCatalogEntry[] = [
  { code: 401, name: 'Sesi Berakhir', trigger: 'Token/sesi kedaluwarsa atau tidak valid saat memanggil API.', action: 'Arahkan ke halaman Login.', wired: false },
  { code: 403, name: 'Akses Ditolak', trigger: 'Editor membuka halaman khusus Administrator (Buku Gaya, Manajemen Pengguna, Konfigurasi, Dokumentasi Developer, Audit Log).', action: 'Kembali ke Daftar Draft Berita.', wired: true },
  { code: 404, name: 'Draft Berita Tidak Ditemukan', trigger: 'Draft dihapus atau ditarik dari antrean CMS.', action: 'Kembali ke Daftar Draft Berita.', wired: false },
  { code: 429, name: 'Permintaan Terlalu Sering', trigger: 'Batas permintaan terlampaui.', action: 'Muat ulang setelah menunggu.', wired: false },
  { code: 500, name: 'Terjadi Kesalahan pada Sistem', trigger: 'Galat internal server yang tidak tertangani.', action: 'Muat ulang laman / hubungi administrator.', wired: false },
  { code: 502, name: 'Gagal Terhubung ke Portal RRI', trigger: 'Server CMS (rri.co.id) tidak merespons pengiriman data.', action: 'Muat ulang laman.', wired: false },
  { code: 503, name: 'Koneksi Mesin AI Terputus', trigger: 'Tidak ada respons dari mesin AI.', action: 'Kembali ke beranda; hubungi Admin.', wired: false },
  { code: 'offline', name: 'Tidak Ada Koneksi Internet', trigger: 'Perangkat pengguna offline.', action: 'Coba lagi setelah jaringan pulih.', wired: false },
];

export interface EmptyCatalogEntry {
  id: string;
  module: string;
  title: string;
  message: string;
  trigger: string;
  exists: boolean;
}

export const emptyCatalog: EmptyCatalogEntry[] = [
  { id: 'e1', module: 'Daftar Draft Berita', title: 'Tidak ada draft berita', message: 'Tidak ada draft berita yang cocok', trigger: 'Pencarian/filter tidak menghasilkan baris.', exists: true },
  { id: 'e2', module: 'Daftar Draft Berita', title: 'Belum ada draft dari CMS', message: 'Belum ada draft berita. Tarik draft dari CMS RRI untuk memulai.', trigger: 'Tidak ada draft sama sekali.', exists: false },
  { id: 'e3', module: 'Riwayat Pemeriksaan', title: 'Riwayat kosong', message: 'Riwayat pemeriksaan tidak ditemukan', trigger: 'Filter tidak menghasilkan riwayat.', exists: true },
  { id: 'e4', module: 'Sumber Dikecualikan', title: 'Daftar kosong', message: 'Tidak ada sumber dikecualikan', trigger: 'Daftar kosong atau pencarian tanpa hasil.', exists: true },
  { id: 'e5', module: 'Sumber Ditambahkan', title: 'Daftar kosong', message: 'Belum ada sumber ditambahkan', trigger: 'Daftar kosong atau pencarian tanpa hasil.', exists: true },
  { id: 'e6', module: 'Manajemen Pengguna', title: 'Pengguna tidak ditemukan', message: 'Pengguna tidak ditemukan', trigger: 'Pencarian/filter tanpa hasil.', exists: true },
  { id: 'e7', module: 'Audit Log', title: 'Log tidak ditemukan', message: 'Log tidak ditemukan', trigger: 'Pencarian/filter tanpa hasil.', exists: true },
  { id: 'e8', module: 'Buku Gaya (modal isi)', title: 'Aturan tidak cocok', message: 'Tidak ada aturan yang cocok dengan kata kunci "Contoh".', trigger: 'Kata kunci tidak cocok dengan pasal manapun.', exists: true },
  { id: 'e9', module: 'Temuan (tab Kemiripan)', title: 'Tidak ada temuan', message: 'Tidak ada temuan dengan kategori ini.', trigger: 'Filter tingkat/kategori tidak menghasilkan temuan.', exists: true },
  { id: 'e10', module: 'Temuan (tab Buku Gaya)', title: 'Tidak ada pelanggaran', message: 'Tidak ada temuan dengan kategori ini.', trigger: 'Filter tingkat tidak menghasilkan temuan.', exists: true },
  { id: 'e11', module: 'Temuan (tab SEO & AI-Search)', title: 'Tidak ada usulan', message: 'Tidak ada temuan dengan kategori ini.', trigger: 'Filter tingkat tidak menghasilkan temuan.', exists: true },
];
