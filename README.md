# RRI Editools — Portal Pemeriksa Naskah Redaksi

Portal Pemeriksa Naskah Redaksi Radio Republik Indonesia (RRI Editools) berbasis kecerdasan buatan (AI) untuk mendeteksi kemiripan naskah antar-media, evaluasi kepatuhan Buku Gaya Jurnalistik 2026, analisis indikasi AI, serta optimasi SEO & AI-Search.

---

## 🚀 Fitur Utama

1. **Autentikasi**
   - Login staf redaksi via NIP / Email dan kata sandi dengan proteksi Cloudflare Turnstile.
   - Tanpa verifikasi OTP/2FA (tidak ada SMTP). Pengguna langsung masuk ke Daftar Draft Berita.

2. **Daftar Draf Berita CMS (`DaftarDrafPage`)**
   - Sinkronisasi antrean draf berita dari CMS RRI.
   - Filter status CMS, pencarian instan, dan indikator status pemeriksaan AI (*Aman*, *Pelanggaran*, *Belum Diperiksa*).

3. **Detail Pemeriksaan Naskah Split-View (`DetailSplitViewPage`)**
   - **Panel Kiri:** Tampilan naskah berita (*read-only*) dengan penyorotan warna (*highlight boxes*) pada kalimat yang terindikasi kemiripan/pelanggaran.
   - **Panel Kanan:** Ringkasan skor kemiripan, kartu temuan AI terperinci (Kemiripan, Buku Gaya, SEO & AI-Search), tombol atribusi sumber, dan pencatatan keputusan editor (*Telah Diperbaiki*, *Diterima*, *Diabaikan*).

4. **Riwayat & Audit Pemeriksaan AI (`RiwayatPemeriksaanPage`)**
   - Catatan permanen seluruh aktivitas audit draf berita beserta riwayat versi (Versi 2 aktif / Versi 1 arsip).
   - Peninjauan kembali naskah masa lalu secara *read-only*.

5. **Sumber Ditambahkan (`SumberDitambahkanPage`)** — Admin & Editor
   - Daftar domain/URL portal berita lain yang dijadikan referensi pembanding AI saat memeriksa kemiripan.
   - Modal Tambah, Perbarui, dan Hapus. Domain yang sama tidak boleh ada di Sumber Dikecualikan dan Sumber Ditambahkan sekaligus.

   **Daftar Sumber Dikecualikan (`SumberPengecualianPage`)** — Admin & Editor
   - Pengelolaan domain berita terverifikasi (misal: Antara News) agar tidak menambah persentase plagiarisme draf.
   - Modal Tambah, Perbarui, dan Hapus sumber dikecualikan.

6. **Pengelolaan Buku Gaya Redaksi (`BukuGayaPage`)**
   - Pengunggahan dokumen panduan gaya redaksi format PDF (*Dropzone*).
   - Pengaktifan versi buku gaya aktif via toggle switch.
   - Peninjauan isi pasal & aturan Buku Gaya (Bab I, II, III) melalui modal interaktif.

7. **Manajemen Pengguna & Hak Akses (`ManajemenPenggunaPage`)**
   - 2 Kartu KPI: Total Akun Terdaftar dan Status Akun Aktif.
   - Pengaturan hak akses (Administrator / Editor).
   - Modal Tambah Pengguna (dengan Kata Sandi), Edit Data Pengguna, dan Nonaktifkan Akun.

8. **Audit Log Sistem & Rekam Jejak Keamanan (`AuditLogPage`)**
   - Mencatat seluruh interaksi Administrator dan Editor: login/logout, sinkronisasi CMS, pemeriksaan AI per aspek (kemiripan, deteksi AI, buku gaya, SEO & AI-Search), riwayat, buku gaya, sumber dikecualikan/ditambahkan, ambang batas, dan manajemen akun.

9. **Konfigurasi Ambang Batas (`KonfigurasiProviderPage`)**
   - Ambang batas Deteksi Kemiripan, Kepatuhan Buku Gaya, Optimasi SEO & AI-Search, dan Deteksi Penulisan AI.

   **Dokumentasi Developer (`DokumentasiDeveloperPage`)** — khusus developer (Admin)
   - Katalog Toast (success/warning/error/info) dan dokumentasi halaman Error & Empty state.

10. **Pusat Notifikasi (`NotifikasiPage`)**
    - Notifikasi aktivitas sistem terkelompok (Hari Ini & Kemarin).

---

## 🛠️ Teknologi yang Digunakan

- **Framework:** React 19 + TypeScript
- **Bundler:** Vite
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Design System:** Falah One (`blue/700` primary accents)

---

## 📦 Menjalankan Proyek Secara Lokal

1. **Clone repositori:**
   ```bash
   git clone https://github.com/armansyahhkm1995/edit-tool.git
   cd edit-tool
   ```

2. **Install dependensi:**
   ```bash
   npm install
   ```

3. **Jalankan development server:**
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan pada `http://localhost:5173`.

4. **Build untuk produksi:**
   ```bash
   npm run build
   ```

---

Hak Cipta © 2026 Radio Republik Indonesia (RRI).
