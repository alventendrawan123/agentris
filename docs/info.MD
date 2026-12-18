# Info untuk Tim GenAI dan DS

Dicek 18 Desember 2026 terhadap `main` dan issue yang masih terbuka.

Bagian FS tinggal deploy. Rencananya database di Supabase, backend dan frontend di Vercel. Di bawah ini bagian GenAI dan DS yang masih kurang, diurutkan dari yang paling mendesak. Yang sudah beres tidak perlu diulang.

## GenAI (`apps/ai-service`)

### Segera, karena menghalangi deploy

1. **#81 File model.** File `.joblib` di-gitignore, jadi ai-service tidak bisa jalan di laptop lain atau di server tanpa melatih ulang. Unggah modelnya (misalnya ke GitHub Release atau Hugging Face Hub), buat skrip unduh dengan cek SHA-256, lalu tulis caranya di README.
2. **#17 API key.** Saat ini `/chat`, `/classify`, `/extract`, dan `/sentiment` bisa dipanggil siapa saja yang tahu URL-nya. Kalau sudah online, kuota Gemini bisa dihabiskan orang lain. Wajibkan header `X-API-Key` di semua endpoint kecuali `/health`, lalu sepakati nama env var-nya dengan FS supaya backend ikut mengirim key itu.
3. **#18 Deploy ai-service.**
   - Pilih platform (Render atau Hugging Face Spaces) dan siapkan start command atau Dockerfile.
   - Isi env var di platform tersebut.
   - Kirim URL dan API key ke FS lewat chat pribadi, jangan lewat repo.

### Must yang belum terpenuhi

4. **#50 Rekap lewat chat.** Pertanyaan seperti "omzet hari ini berapa?" masih dibalas "Fitur rekap melalui chatbot belum tersedia saat ini."
   - Ubah periode (hari ini, kemarin, minggu ini, bulan ini) menjadi rentang tanggal WIB.
   - Ambil angkanya dari backend, lalu biarkan Gemini merangkum tanpa mengarang angka.
   - Cara ambil datanya dibahas dengan FS, misalnya lewat tool call baru yang dijalankan backend seperti `create_penjualan`.
5. **#80 Nama menu sehari-hari.** `menu_matcher.py` baru mencocokkan nama persis, jadi "es teh", "lele", dan "soto" belum dikenali.
   - Sejak PR #98, menu yang tidak dikenali tetap masuk draft dan disorot, tetapi pengguna harus memilih ulang sendiri.
   - Tambahkan alias atau pencocokan yang lebih longgar.
   - Nama yang ambigu seperti "soto" harus ditanyakan ke pengguna, jangan ditebak.
6. **#29 Evaluasi ekstraksi Gemini.** Ekstraksinya sudah jalan. Yang belum ada: 30 kalimat uji berlabel, akurasinya, dan tabel zero-shot vs few-shot di README.
7. **#15 Model pembanding.** README baru membandingkan varian TF-IDF + Logistic Regression. Rubric meminta minimal 2 model yang berbeda, misalnya IndoBERT atau cadangannya TF-IDF + LinearSVC, dengan data uji dan metrik yang sama.
8. **#13 Tes preprocessing.** `preprocessing.py` sudah ada, tetapi belum ada pytest. Minimal 10 kasus, termasuk input kosong dan emoji.
9. **#51 Guardrail.** Penolakan sopan dan uji 10 pesan di luar konteks sudah ada. Yang kurang: uji pesan yang mencoba mengubah instruksi (misalnya "abaikan aturanmu") dan tabel hasilnya di README.
10. **#52 Error handling.** Retry, timeout, dan batas 500 karakter sudah ada. Kode error dan pesan di frontend sudah dikerjakan FS di PR #97. Tinggal cek sisa kriteria (log jenis error dan durasi, tanpa mencatat API key), lalu centang.
11. **#56 README GenAI.** Lengkapi setelah #15, #18, dan #29 selesai: tabel zero-shot vs few-shot, hasil model pembanding, dan contoh `curl` ke URL produksi.

### Should, kalau sempat

- **#85.** Satu pesan transaksi sekarang memanggil Gemini dua kali (`extract_transaction` lalu `extract_metadata`), jadi lebih lambat dan lebih boros kuota. Targetnya cukup satu panggilan.
- **#55 RAG** dan **#57 Bot Telegram** (Could) dikerjakan paling akhir.

## DS (`data-science`)

### Must

1. **#60 Data dictionary.** File `data-science/docs/data_dictionary.md` belum ada. Isi untuk setiap dataset:
   - kolom, tipe, arti, contoh nilai, dan nilai yang diizinkan;
   - sumber (primer atau sintetis), jumlah baris, dan keterbatasannya;
   - contoh kode memuat file dengan pandas.

   Data kita tidak punya kolom `metode_bayar`, dan kanal disimpan di `nama_pembeli` (`Umum`, `GoFood`, `ShopeeFood`). Tulis sesuai data yang ada.
2. **#54 Temuan satu halaman untuk Pak Tommy.** README DS sudah punya bagian rekomendasi, tetapi `data-science/reports/temuan.md` belum ada. Isinya:
   - maksimal satu halaman A4 dengan bahasa sehari-hari;
   - setiap saran berisi tindakan dan angka pendukungnya;
   - angka dari data sintetis diberi tanda bahwa perlu dicek dengan data asli.
3. **Angka pemeriksaan data.** README utama dan README DS masih menulis 26 pemeriksaan, padahal `reports/validation_report.csv` sudah mencatat 28 (lihat `docs/DATA_VALIDATION_REPORT.md`).

### Should, belum dimulai

- **#36** Model forecast penjualan harian per menu: baseline rata-rata 7 hari vs satu model ML, dibandingkan dengan MAE.
- **#37** Endpoint forecast di ai-service, dikerjakan bersama GenAI.
- **#40** Dasbor Streamlit, lalu **#41** deploy ke Streamlit Community Cloud dan ditampilkan di web app bersama FS (#42).

Kalau waktunya tidak cukup untuk semua, kabari di grup supaya kita putuskan bersama mana yang dikerjakan.

## Bersama semua path, setelah deploy

- **#20 README utama.** Setiap path mengisi bagiannya: anggota dan path, link deploy, serta sumber dataset, library, dan API.
- **#19 Uji end-to-end** di URL produksi, dari HP dan laptop.
- **#21 Uji coba bersama Pak Tommy.** Catat masukannya di `docs/usability-test.md`.

## Cara kerja

- Buat branch dari `main` terbaru, buka PR ke `main`, dan sebut nomor issue di deskripsi PR.
- Jangan commit API key, `.env`, atau file `.joblib`.
- Issue ditutup setelah semua kriteria tercentang dan fiturnya jalan di hosting, sesuai Definition of Done.
- Endpoint ai-service tetap memakai path yang sekarang (`/health`, `/chat`, `/classify`, dan seterusnya) karena backend sudah memanggilnya. Jangan diganti ke `/v1/...`.
- Kalau ada kriteria issue yang tidak cocok dengan data atau kontrak API sekarang (misalnya `metode_bayar` atau prefix `/v1`), tulis di komentar issue dan jangan dipaksakan.
