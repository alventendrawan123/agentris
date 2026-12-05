# Pembagian dataset sentimen Agentris V5

| Split | Positif | Negatif | Publik | Sintetis | Aktual | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| train | 500 | 500 | 200 | 800 | 0 | 1000 |
| validation | 50 | 50 | 100 | 0 | 0 | 100 |
| test | 50 | 50 | 100 | 0 | 0 | 100 |
| external_test | 49 | 1 | 0 | 0 | 50 | 50 |
| challenge_test | 20 | 20 | 0 | 40 | 0 | 40 |
| Total | 669 | 621 | 400 | 840 | 50 | 1290 |

## Metode

1. Seleksi ulasan publik utuh untuk validation/test, masing-masing 50 per kelas, 2 per kelas menyebut istilah menu sasaran/terkait. Ulasan umum relevan mengisi sisanya; tidak ada sintetis. Rekaman dari validation/test input terbaru tidak dipindahkan ke train.
2. Seleksi 100 ulasan publik per kelas untuk train; 68 utuh dan 132 kutipan kontigu asli. Lihat `public_provenance.csv`. Tambahkan 400 sintetis per kelas; keluarga template dikelompokkan dan berada di train saja. Urutan diacak dengan seed 42.
3. Pertahankan external/challenge test dan catatan eksklusi versi sebelumnya.
4. Periksa kolom, ID, teks normalisasi, pemisahan group_id, sumber dan label, serta kemiripan antarsplit.

## Validasi

- Tidak ada ID atau teks normalisasi ganda; group_id tidak tersebar ke split lain. Group ID dapat berulang dalam train untuk keluarga skenario sintetis.
- Maksimum cosine similarity antarsplit: 0.5104, ambang 0,88, TF-IDF char n-gram 2–5, sublinear_tf=True, NFKC/lowercase/punctuation-to-space.
- Pemeriksaan kata kunci: train 631 ulasan menyebut menu terkait (positif 331, negatif 300); validation/test masing-masing 4 (2/2). Tidak ditemukan Bandung atau istilah yang tercantum di screened_terms pada tiga CSV.
- Tidak ada perubahan jumlah atau skema. Komposisi publik:sintetis train berubah dari 600:400 ke 200:800 karena filter lebih ketat. Ini meningkatkan relevansi tetapi meningkatkan risiko bias sintetis; wajib tinjau label dan kutipan serta uji baseline publik.
- Sumber teks/label dicocokkan terhadap kandidat lokal dan CSV sebelumnya, bukan pemeriksaan seluruh korpus ulang. Validasi bukan jaminan bebas kebocoran semantik. Model belum dilatih.
