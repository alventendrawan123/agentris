# Pembagian dataset sentimen Agentris — v2

Seed: 42. Total pengembangan 1.200; total termasuk pengujian tambahan 1.290.

| Split | Positif | Negatif | Publik | Sintetis | Aktual | Total |
|---|---:|---:|---:|---:|---:|---:|
| train | 500 | 500 | 800 | 200 | 0 | 1000 |
| validation | 50 | 50 | 100 | 0 | 0 | 100 |
| test | 50 | 50 | 100 | 0 | 0 | 100 |
| external_test | 49 | 1 | 0 | 0 | 50 | 50 |
| challenge_test | 20 | 20 | 0 | 40 | 0 | 40 |
| Subtotal pengembangan | 600 | 600 | 1000 | 200 | 0 | 1200 |
| Total | 669 | 621 | 1000 | 240 | 50 | 1290 |

## Metode

1. Ambil sumber SmSA dari tiga split asli melalui GitHub. Saring label biner dan kata kunci kuliner, hilangkan kemungkinan kontak/tautan dan duplikasi teks; simpan 1.100 kandidat positif dan 700 kandidat negatif.
2. Saring kembali domain menggunakan konteks makanan/tempat makan dan kata evaluatif. Beri prioritas konteks kuliner yang lebih kuat. Pemeriksaan ini otomatis, tidak menjamin semua teks relevan atau labelnya sempurna.
3. Setelah penyaringan, tersedia 966 positif dan 502 negatif. Pilih 500 per kelas dengan prioritas domain dan seed 42. Lakukan deduplikasi teks normalisasi dan pengelompokan kemiripan karakter sebelum split.
4. Dari 1.000 data publik, tempatkan 800 ke train, 100 ke validation, 100 ke test secara berimbang. Ini split khusus Agentris, bukan benchmark resmi IndoNLU.
5. Tambahkan 200 ulasan sintetis hanya pada train. External dan challenge dipertahankan terpisah, tidak digunakan untuk pemilihan model.

## Validasi

- ID, group_id, teks setelah normalisasi unik. Label dan split sesuai skema. Seluruh teks/label publik cocok dengan kandidat yang diambil dari sumber.
- Pemeriksaan character n-gram cosine (2–5) memakai ambang 0,88. Skor maksimum antarsplit: 0.4666. Ini bukan jaminan bebas parafrasa semantik.
- Review manual domain/label dan verifikasi transkripsi GoFood masih diperlukan sebelum serah terima final.
- External test 49 positif/1 negatif, tanpa penyeimbangan; challenge test 20 positif/20 negatif hanya untuk robustness.
- Jika menggunakan test untuk memperbaiki model, siapkan set uji baru yang independen.
