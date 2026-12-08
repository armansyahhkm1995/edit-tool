import type { ToastType } from '../context/ToastContext';

export interface ToastCatalogEntry {
  id: string;
  module: string;
  type: ToastType;
  /** Label modul yang tampil di toast (jika ada). */
  toastModule?: string;
  message: string;
  trigger: string;
  /** true = sudah ada di UI; false = usulan untuk dibuat developer. */
  exists: boolean;
}

export const toastCatalog: ToastCatalogEntry[] = [
  // ===== Autentikasi =====
  { id: 'auth-1', module: 'Autentikasi', type: 'success', toastModule: 'Modul Autentikasi', message: 'Login berhasil sebagai Administrator: Cameron Newton', trigger: 'NIP/email dan kata sandi benar lalu tombol Masuk ditekan.', exists: true },
  { id: 'auth-2', module: 'Autentikasi', type: 'info', message: 'Anda telah berhasil keluar dari sistem.', trigger: 'Tombol Keluar di sidebar ditekan.', exists: true },
  { id: 'auth-3', module: 'Autentikasi', type: 'warning', toastModule: 'Modul Autentikasi', message: 'Sesi Anda akan berakhir dalam 2 menit. Simpan pekerjaan Anda.', trigger: 'Sisa waktu sesi tinggal 2 menit (idle timeout).', exists: false },
  { id: 'auth-4', module: 'Autentikasi', type: 'error', toastModule: 'Modul Autentikasi', message: 'Sesi Anda telah berakhir. Silakan masuk kembali.', trigger: 'API mengembalikan 401 saat pengguna sedang bekerja.', exists: false },
  { id: 'auth-5', module: 'Autentikasi', type: 'error', toastModule: 'Modul Autentikasi', message: 'Terlalu banyak percobaan masuk. Coba lagi dalam 5 menit.', trigger: 'Gagal login berturut-turut melewati batas (rate limit).', exists: false },
  { id: 'auth-6', module: 'Autentikasi', type: 'info', toastModule: 'Role Switcher', message: 'Beralih ke akun Administrator: Cameron Newton', trigger: 'Simulasi peran di header (khusus prototipe; dihapus di produksi).', exists: true },
  { id: 'auth-7', module: 'Autentikasi', type: 'info', toastModule: 'Role Switcher', message: 'Beralih ke akun Editor: Siti Rahmawati', trigger: 'Simulasi peran di header (khusus prototipe; dihapus di produksi).', exists: true },

  // ===== Daftar Draft / CMS =====
  { id: 'cms-1', module: 'Daftar Draft & CMS', type: 'info', message: 'Menghubungkan ke CMS RRI untuk sinkronisasi draft berita...', trigger: 'Tombol "Tarik Draft dari CMS" ditekan (proses berjalan).', exists: true },
  { id: 'cms-2', module: 'Daftar Draft & CMS', type: 'success', message: 'Berhasil menarik 3 draft berita terbaru dari CMS RRI', trigger: 'Sinkronisasi CMS selesai.', exists: true },
  { id: 'cms-3', module: 'Daftar Draft & CMS', type: 'warning', message: 'Tidak ada draft berita baru di CMS RRI.', trigger: 'Sinkronisasi selesai namun tidak ada draft baru.', exists: false },
  { id: 'cms-4', module: 'Daftar Draft & CMS', type: 'error', message: 'CMS RRI tidak merespons. Coba lagi beberapa saat.', trigger: 'Request ke CMS timeout atau mengembalikan 5xx.', exists: false },

  // ===== Pemeriksaan AI =====
  { id: 'ai-1', module: 'Pemeriksaan AI', type: 'info', toastModule: 'AI Engine', message: 'Memulai pemeriksaan AI pada draft berita...', trigger: 'Tombol "Periksa dengan AI" ditekan.', exists: true },
  { id: 'ai-2', module: 'Pemeriksaan AI', type: 'success', toastModule: 'Modul Analisis & Detail Draf', message: 'Analisis selesai. Hasil evaluasi tata bahasa, SEO, dan kemiripan telah dimuat', trigger: 'Seluruh aspek pemeriksaan selesai.', exists: true },
  { id: 'ai-3', module: 'Pemeriksaan AI', type: 'warning', toastModule: 'AI Engine', message: 'Pemeriksaan selesai sebagian. Aspek SEO & AI-Search belum dapat dimuat.', trigger: 'Salah satu aspek gagal tetapi aspek lain berhasil.', exists: false },
  { id: 'ai-4', module: 'Pemeriksaan AI', type: 'error', toastModule: 'AI Engine', message: 'Pemeriksaan AI melebihi batas waktu. Silakan coba lagi.', trigger: 'Proses melewati batas waktu (timeout).', exists: false },
  { id: 'ai-5', module: 'Pemeriksaan AI', type: 'error', toastModule: 'AI Engine', message: 'Layanan AI sedang tidak tersedia. Hubungi administrator.', trigger: 'Mesin AI tidak merespons / koneksi terputus.', exists: false },
  { id: 'ai-6', module: 'Pemeriksaan AI', type: 'warning', toastModule: 'AI Engine', message: 'Kuota pemeriksaan harian telah habis. Coba lagi besok.', trigger: 'Kuota pemeriksaan per hari terlampaui.', exists: false },
  { id: 'ai-7', module: 'Pemeriksaan AI', type: 'warning', toastModule: 'AI Engine', message: 'Draft berita terlalu pendek untuk diperiksa (minimal 100 kata).', trigger: 'Isi draft di bawah batas minimum.', exists: false },

  // ===== Riwayat =====
  { id: 'rw-1', module: 'Riwayat Pemeriksaan', type: 'success', message: 'Versi 2 (Terbaru) berhasil diaktifkan sebagai draft berita pemeriksaan aktif.', trigger: 'Pengguna mengaktifkan versi draft lain di halaman versi.', exists: true },
  { id: 'rw-2', module: 'Riwayat Pemeriksaan', type: 'warning', message: 'Harus ada minimal 1 versi draft berita pemeriksaan yang aktif.', trigger: 'Pengguna menonaktifkan satu-satunya versi aktif.', exists: true },
  { id: 'rw-3', module: 'Riwayat Pemeriksaan', type: 'success', message: 'Draft berita rekomendasi AI berhasil disalin ke clipboard', trigger: 'Tombol "Salin Draft Berita" ditekan.', exists: true },
  { id: 'rw-4', module: 'Riwayat Pemeriksaan', type: 'error', message: 'Gagal menyalin ke clipboard. Izinkan akses clipboard pada browser.', trigger: 'navigator.clipboard ditolak browser.', exists: false },

  // ===== Sumber Ditambahkan =====
  { id: 'sa-1', module: 'Sumber Ditambahkan', type: 'success', toastModule: 'Modul Sumber Ditambahkan', message: 'Sumber baru berhasil ditambahkan sebagai referensi pembanding AI', trigger: 'Simpan pada modal Tambah Sumber.', exists: true },
  { id: 'sa-2', module: 'Sumber Ditambahkan', type: 'success', toastModule: 'Modul Sumber Ditambahkan', message: 'Data sumber ditambahkan berhasil diperbarui', trigger: 'Simpan pada modal Ubah Sumber.', exists: true },
  { id: 'sa-3', module: 'Sumber Ditambahkan', type: 'success', toastModule: 'Modul Sumber Ditambahkan', message: 'Sumber berhasil dihapus. Domain ini tidak lagi dipakai sebagai referensi pembanding AI', trigger: 'Konfirmasi hapus sumber.', exists: true },
  { id: 'sa-4', module: 'Sumber Ditambahkan', type: 'error', toastModule: 'Modul Sumber Ditambahkan', message: 'Domain/URL detik.com sudah ada di daftar Sumber Ditambahkan.', trigger: 'Domain sudah ada pada daftar yang sama (duplikat).', exists: true },
  { id: 'sa-5', module: 'Sumber Ditambahkan', type: 'error', toastModule: 'Modul Sumber Ditambahkan', message: 'Domain/URL antaranews.com sudah terdaftar di Sumber Dikecualikan. Hapus dari sana terlebih dahulu.', trigger: 'Domain bentrok dengan daftar Sumber Dikecualikan.', exists: true },
  { id: 'sa-6', module: 'Sumber Ditambahkan', type: 'error', toastModule: 'Modul Sumber Ditambahkan', message: 'Format domain/URL tidak valid.', trigger: 'Input tidak berbentuk domain/URL yang sah.', exists: false },

  // ===== Sumber Dikecualikan =====
  { id: 'sd-1', module: 'Sumber Dikecualikan', type: 'success', toastModule: 'Modul Sumber Dikecualikan', message: 'Sumber dikecualikan baru berhasil ditambahkan ke daftar', trigger: 'Simpan pada modal Tambah Sumber Dikecualikan.', exists: true },
  { id: 'sd-2', module: 'Sumber Dikecualikan', type: 'success', toastModule: 'Modul Sumber Dikecualikan', message: 'Data sumber dikecualikan berhasil diperbarui', trigger: 'Simpan pada modal Ubah.', exists: true },
  { id: 'sd-3', module: 'Sumber Dikecualikan', type: 'success', toastModule: 'Modul Sumber Dikecualikan', message: 'Sumber dikecualikan berhasil dihapus. Domain ini akan kembali dihitung dalam skor kemiripan', trigger: 'Konfirmasi hapus.', exists: true },
  { id: 'sd-4', module: 'Sumber Dikecualikan', type: 'error', toastModule: 'Modul Sumber Dikecualikan', message: 'Domain/URL antaranews.com sudah ada di daftar Sumber Dikecualikan.', trigger: 'Duplikat pada daftar yang sama.', exists: true },
  { id: 'sd-5', module: 'Sumber Dikecualikan', type: 'error', toastModule: 'Modul Sumber Dikecualikan', message: 'Domain/URL detik.com sudah terdaftar di Sumber Ditambahkan. Hapus dari sana terlebih dahulu.', trigger: 'Bentrok dengan daftar Sumber Ditambahkan.', exists: true },

  // ===== Buku Gaya =====
  { id: 'bg-1', module: 'Buku Gaya Redaksi', type: 'success', toastModule: 'Modul Buku Gaya Redaksi', message: 'Buku Gaya versi tersebut berhasil diaktifkan sebagai referensi utama AI', trigger: 'Toggle aktif pada versi buku gaya.', exists: true },
  { id: 'bg-2', module: 'Buku Gaya Redaksi', type: 'error', toastModule: 'Buku Gaya Redaksi', message: 'Harus ada minimal 1 versi buku gaya yang aktif atau pilih yang lain', trigger: 'Menonaktifkan satu-satunya versi aktif.', exists: true },
  { id: 'bg-3', module: 'Buku Gaya Redaksi', type: 'success', toastModule: 'Modul Buku Gaya Redaksi', message: 'Dokumen Buku Gaya berhasil diunggah dan teks siap ditinjau', trigger: 'Unggah PDF selesai.', exists: true },
  { id: 'bg-4', module: 'Buku Gaya Redaksi', type: 'error', toastModule: 'Modul Buku Gaya Redaksi', message: 'Dokumen gagal diunggah. Pastikan file PDF berbasis teks dan berukuran maksimal 25 MB.', trigger: 'File bukan PDF, hasil pindai tanpa teks, atau melebihi 25 MB.', exists: false },
  { id: 'bg-5', module: 'Buku Gaya Redaksi', type: 'warning', toastModule: 'Modul Buku Gaya Redaksi', message: 'Mengaktifkan versi ini akan menggantikan Buku Gaya yang sedang aktif.', trigger: 'Peringatan sebelum mengganti versi aktif.', exists: false },

  // ===== Manajemen Pengguna =====
  { id: 'um-1', module: 'Manajemen Pengguna', type: 'success', toastModule: 'Modul Manajemen Pengguna', message: 'Pengguna baru berhasil ditambahkan ke dalam sistem', trigger: 'Simpan pada modal Tambah Pengguna.', exists: true },
  { id: 'um-2', module: 'Manajemen Pengguna', type: 'success', toastModule: 'Modul Manajemen Pengguna', message: 'Peran dan hak akses pengguna berhasil diperbarui', trigger: 'Simpan pada modal Edit Pengguna.', exists: true },
  { id: 'um-dup1', module: 'Manajemen Pengguna', type: 'error', toastModule: 'Modul Manajemen Pengguna', message: 'NIP 198804122015031001 sudah terdaftar pada pengguna lain.', trigger: 'Simpan pada modal Tambah/Edit Pengguna dengan NIP yang sudah dipakai.', exists: true },
  { id: 'um-dup2', module: 'Manajemen Pengguna', type: 'error', toastModule: 'Modul Manajemen Pengguna', message: 'Email admin123@rri.co.id sudah terdaftar pada pengguna lain.', trigger: 'Simpan pada modal Tambah/Edit Pengguna dengan email yang sudah dipakai.', exists: true },
  { id: 'um-3', module: 'Manajemen Pengguna', type: 'warning', toastModule: 'Modul Manajemen Pengguna', message: 'Pengguna Hendro Wijaya telah dinonaktifkan', trigger: 'Akun dinonaktifkan.', exists: true },
  { id: 'um-4', module: 'Manajemen Pengguna', type: 'success', toastModule: 'Modul Manajemen Pengguna', message: 'Pengguna Hendro Wijaya berhasil diaktifkan kembali', trigger: 'Akun diaktifkan kembali.', exists: true },
  { id: 'um-5', module: 'Manajemen Pengguna', type: 'success', toastModule: 'Modul Manajemen Pengguna', message: 'Pengguna Hendro Wijaya berhasil dihapus dari sistem', trigger: 'Konfirmasi hapus pengguna.', exists: true },
  { id: 'um-6', module: 'Manajemen Pengguna', type: 'error', toastModule: 'Modul Manajemen Pengguna', message: 'Tindakan ditolak: Anda tidak dapat menonaktifkan akun yang sedang digunakan', trigger: 'Admin menonaktifkan akunnya sendiri.', exists: true },
  { id: 'um-7', module: 'Manajemen Pengguna', type: 'error', toastModule: 'Modul Manajemen Pengguna', message: 'Tindakan ditolak: Anda tidak dapat menghapus akun yang sedang digunakan', trigger: 'Admin menghapus akunnya sendiri.', exists: true },
  { id: 'um-8', module: 'Manajemen Pengguna', type: 'error', toastModule: 'Modul Manajemen Pengguna', message: 'Email sudah digunakan oleh pengguna lain.', trigger: 'Email pada modal sudah terdaftar.', exists: false },

  // ===== Konfigurasi =====
  { id: 'kf-1', module: 'Konfigurasi Ambang Batas', type: 'success', toastModule: 'Modul Konfigurasi Ambang Batas', message: 'Konfigurasi ambang batas berhasil disimpan', trigger: 'Tombol Simpan ditekan.', exists: true },
  { id: 'kf-2', module: 'Konfigurasi Ambang Batas', type: 'info', message: 'Konfigurasi ambang batas dikembalikan ke pengaturan awal', trigger: 'Tombol "Reset ke Pengaturan Awal" ditekan.', exists: true },
  { id: 'kf-3', module: 'Konfigurasi Ambang Batas', type: 'error', toastModule: 'Modul Konfigurasi Ambang Batas', message: 'Nilai ambang batas tidak valid. Isi angka pada rentang yang diizinkan.', trigger: 'Input di luar rentang atau kosong.', exists: false },

  // ===== Sistem umum =====
  { id: 'sys-1', module: 'Sistem Umum', type: 'error', message: 'Anda tidak memiliki izin untuk melakukan tindakan ini.', trigger: 'API mengembalikan 403 pada aksi (bukan halaman).', exists: false },
  { id: 'sys-2', module: 'Sistem Umum', type: 'warning', message: 'Koneksi internet terputus. Perubahan belum tersimpan.', trigger: 'Browser mendeteksi offline saat pengguna bekerja.', exists: false },
  { id: 'sys-3', module: 'Sistem Umum', type: 'info', message: 'Koneksi pulih kembali.', trigger: 'Browser kembali online.', exists: false },
  { id: 'sys-4', module: 'Sistem Umum', type: 'error', message: 'Terjadi kesalahan pada server. Silakan coba lagi.', trigger: 'API mengembalikan 500 pada aksi.', exists: false },
];
