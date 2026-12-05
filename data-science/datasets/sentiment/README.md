# Dataset analisis sentimen Agentris — v2 (1.200 data pengembangan)

Dataset untuk klasifikasi teks ulasan kuliner menjadi `positif` dan `negatif` sesuai Project Plan A26-CS193. Paket ini menggantikan paket baseline 490 baris **sebelum** pemodelan; jangan membandingkan skor versi lama dengan skor versi baru tanpa menggunakan test set yang sama.

**Status:** CSV sudah tersedia dan lolos pemeriksaan struktur/duplikasi. Label SmSA mengikuti anotasi sumber. Penyaringan domain otomatis dan peninjauan awal tidak menggantikan validasi manusia oleh DS dan AE; periksa ulasan campuran, ketepatan domain, dan transkripsi GoFood sebelum membekukan dataset.

## File

- `sentiment_train.csv`: 1.000 baris (800 publik, 200 sintetis).
- `sentiment_validation.csv`: 100 baris publik.
- `sentiment_test.csv`: 100 baris publik.
- `sentiment_external_test.csv`: 50 ulasan aktual (43 Google Maps, 7 GoFood); bukan bagian dari 1.200 data pengembangan.
- `sentiment_challenge_test.csv`: 40 skenario sintetis independen; bukan bagian dari 1.200 data pengembangan.
- `excluded_actual_reviews.csv`: satu ulasan dikeluarkan karena pengulas belum mencoba makanan. Jangan digunakan untuk model atau statistik kepuasan.
- `SPLIT.md`: metode pembagian dan distribusi.
- `validation_report.json`: pemeriksaan otomatis.

## Kamus data

Seluruh CSV modeling menggunakan header `id,text,sentiment,source,rating,group_id,split` dengan encoding UTF-8 dan delimiter koma. Hanya `text` sebagai fitur dan `sentiment` sebagai target.

| Kolom | Keterangan |
|---|---|
| id | ID unik; SMSA-TR/VA/TE menyimpan split asal dan nomor baris sumber; SYN = sintetis latih; GM/GF = ulasan aktual; CHL = challenge. |
| text | Teks ulasan, mempertahankan ejaan sumber. |
| sentiment | `positif` atau `negatif`. |
| source | `public_smsa`, `synthetic`, `google_maps`, `gofood`, `synthetic_challenge`. |
| rating | Bintang aktual jika tersedia, kosong untuk data lain; bukan fitur model. |
| group_id | ID rekaman/skenario; unik, tidak ada kelompok yang tersebar ke split lain. |
| split | `train`, `validation`, `test`, `external_test`, `challenge_test`. |

## Sumber dan atribusi

1. SmSA (IndoNLU): https://github.com/IndoNLP/indonlu/tree/master/dataset/smsa_doc-sentiment-prosa ; lisensi dataset tercantum CC BY-SA 4.0 di https://huggingface.co/datasets/SEACrowd/smsa/blob/main/README.md . Lisensi: https://creativecommons.org/licenses/by-sa/4.0/ . Referensi: Purwarianti & Crisdayanti (2019), *Improving Bi-LSTM Performance for Indonesian Sentiment Analysis Using Paragraph Vector*, DOI 10.1109/ICAICTA.2019.8904199; Wilie et al. (2020), *IndoNLU: Benchmark and Resources for Evaluating Indonesian Natural Language Understanding*, https://aclanthology.org/2020.aacl-main.85/ . Perubahan: penyaringan domain, penghapusan duplikasi, pembagian ulang, dan pemetaan label positive/negative menjadi positif/negatif. Bagian publik/adaptasinya didistribusikan sesuai CC BY-SA 4.0 dengan atribusi; hak pihak ketiga tetap berlaku.
2. Kandidat SmSA yang ditransfer dari GitHub (1.800 baris) disimpan sebagai sumber terpisah di https://docs.google.com/spreadsheets/d/12vLnyIb2k7JKGIFmNNQNA0ms-YhI1W5af1zC8vWKaeg/edit . Bukan dataset model final. Teks dan label dari 1.000 baris terpilih diperiksa kesamaannya dengan kandidat tersebut. ID menyimpan baris asal untuk audit.
3. Data sintetis: 200 skenario awal buatan AI (100 positif, 100 negatif); 40 skenario challenge (20 positif, 20 negatif), disusun terpisah dari latih. Bukan ulasan pelanggan sungguhan.
4. Google Maps: https://docs.google.com/spreadsheets/d/1VWnXZ9t_SvwBlZvXYZkfOdQsIDdD9mRatdJ_r2bPomw/edit ; 44 ulasan berteks, satu dikeluarkan. GoFood: screenshot dari pengguna, 7 ulasan berbeda, enam positif dan satu negatif. Nama akun/foto/balasan pemilik tidak disimpan. Pengguna menyatakan izin penggunaan tersedia, tetapi hak platform/redistribusi tidak diperiksa independen. Jangan mengunggah ulasan aktual ke repo publik tanpa izin yang sesuai. Data aktual bukan bagian dari lisensi SmSA.

## Pedoman labeling dan evaluasi

`positif`: pujian, kepuasan, atau rekomendasi dominan. `negatif`: ketidakpuasan atau keluhan dominan. Sentimen campuran ditinjau berdasarkan makna keseluruhan; jika ambigu, sisihkan. Rating tidak menentukan label secara otomatis. Label data publik dipertahankan dari sumber, dan label aktual/sintetis merupakan anotasi awal.

Fit TF-IDF dan model hanya pada train; gunakan validation untuk memilih konfigurasi. Setelah konfigurasi dibekukan, laporkan macro F1, precision, recall per kelas, support, dan confusion matrix pada test, external test, dan challenge test secara terpisah. External test memiliki 49 positif dan 1 negatif; baseline selalu positif mendapat accuracy 98% dan recall negatif 0. Challenge test tidak menggantikan pengujian pelanggan nyata. Dashboard kepuasan hanya menggunakan data aktual. Ukuran dataset tidak menjamin bebas underfitting/overfitting; periksa learning curve dan gap performa train/validation.
