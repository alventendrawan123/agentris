## Masalah yang diselesaikan model

Pak Tommy mencatat transaksi warung saat sempat, sehingga sebagian transaksi terlewat ketika warung sibuk. Model mengarahkan pesan chat Agentris ke alur yang sesuai lewat empat label `pemasukan`, `pengeluaran`, `rekap`, dan `di_luar_konteks`.

## Sumber data dan pustaka

| Item | Sumber | Catatan |
| :--- | :--- | :--- |
| Dataset intent | [CSV dan panduan label](../../data-science/datasets/intent/README.md) | 840 pesan sintetis pada dataset terbaru. Eksperimen historis menggunakan 248 pesan sintetis. |
| scikit-learn, pandas, joblib | PyPI · [versi di requirements.txt](requirements.txt) | Pelatihan, pembacaan CSV, dan penyimpanan model |
| FastAPI | PyPI · [versi di requirements.txt](requirements.txt) | REST API |

## Preprocessing

Normalisasi dasar mengubah teks ke huruf kecil, mengganti angka seperti `20rb` dan `17.000` dengan token `nominal`, lalu merapikan simbol dan spasi. Varian v2 juga mengenali nominal yang ditulis dengan huruf, seperti `tujuh puluh dua ribu`. Fungsi normalisasi disimpan di dalam pipeline TF-IDF bersama model Logistic Regression, sehingga prediksi dapat menerima teks mentah. [Kode preprocessing](app/preprocessing.py).

## Perbandingan model

Semua kandidat memakai 160 pesan latih dari tim Data Science sebelum augmentasi. Kedua baseline memakai normalisasi dasar dan pengaturan Logistic Regression yang sama. Kolom `text` dipakai sebagai fitur dan `intent` sebagai label.

Pemilihan memakai macro F1 pada 40 pesan validasi. Ketika skor validasi seri, rata-rata macro F1 dari validasi silang per skenario menjadi pembeda. Validasi silang memakai lima fold dengan tiga pembagian berulang pada 160 pesan latih. Variasi dari satu `group_id` berada pada fold yang sama. Augmentasi membuat variasi singkatan dan salah ketik dari bagian data yang digunakan untuk melatih model pada setiap fold. Setelah konfigurasi dipilih, kandidat dievaluasi pada 48 pesan uji yang sama.

| Konfigurasi | Macro F1 validasi silang | Macro F1 validasi | Macro F1 uji lama sebelum latih ulang |
| :--- | ---: | ---: | ---: |
| TF-IDF unigram + Logistic Regression | 0,863 | 0,923 | 0,783 |
| TF-IDF unigram–bigram + Logistic Regression | 0,851 | 0,926 | 0,810 |
| Unigram–bigram + normalisasi angka-huruf (v2) | 0,853 | 0,950 | 0,833 |
| v2 + n-gram karakter | 0,885 | 0,925 | 0,855 |
| v2 + n-gram karakter + augmentasi | 0,874 | 0,950 | 0,876 |
| **v2 + n-gram karakter (bobot 0,5)** | **0,881** | **0,950** | 0,852 |

Varian **v2 dengan bobot fitur karakter 0,5** menyamai skor validasi tertinggi dan mendapat skor validasi silang terbaik di antara kandidat yang seri. Varian terpilih memakai TF-IDF kata unigram–bigram, n-gram karakter 2–5, dan Logistic Regression. [Skrip training](training/train_intent.py).

### Hasil model final

Setelah konfigurasi dipilih, model dilatih ulang pada 200 pesan latih dan validasi dari tim Data Science, lalu disimpan sebagai `models/intent_model.joblib`. Model final mendapat **macro F1 0,852** pada set uji lama dengan 41 dari 48 prediksi benar.

| Label | Precision | Recall | F1 | Jumlah pesan |
| :--- | ---: | ---: | ---: | ---: |
| `pemasukan` | 0,889 | 0,667 | 0,762 | 12 |
| `pengeluaran` | 0,706 | 1,000 | 0,828 | 12 |
| `rekap` | 0,923 | 1,000 | 0,960 | 12 |
| `di_luar_konteks` | 1,000 | 0,750 | 0,857 | 12 |

Empat pesan `pemasukan` terbaca sebagai `pengeluaran` dan tiga pesan `di_luar_konteks` diarahkan ke intent lain. Set uji lama berisi pesan sintetis dan sudah diperiksa pada iterasi sebelumnya. Gunakan skornya sebagai pembanding historis. Konfirmasi target 0,95 memerlukan set uji baru dengan skenario dan label yang disiapkan secara independen.

### Menjalankan ulang eksperimen

Dari `apps/ai-service`, aktifkan lingkungan Python sesuai [panduan proyek](../../docs/START.md#3-ae--ai-service-appsai-service), lalu jalankan perintah berikut. Evaluasi di atas memakai Python 3.13.2 dan scikit-learn 1.9.1.

```bash
python -m pip install -r requirements.txt
python training/train_intent.py
```

## Menjalankan API klasifikasi

Dari `apps/ai-service` dengan lingkungan Python aktif, jalankan `python -m uvicorn app.main:app`. Layanan memuat `models/intent_model.joblib` saat proses dimulai. Buat artefak dengan perintah training di atas dan versi scikit-learn yang sama dengan layanan. Restart layanan setelah mengganti file model.

Buka `http://127.0.0.1:8000/docs` untuk mencoba `POST /classify`. Kirim JSON dengan kolom `text` berisi pesan asli sepanjang 1–500 karakter. Respons memuat `intent` dan `confidence`, yaitu probabilitas dari model untuk label terpilih. `GET /health` memeriksa apakah layanan hidup.

Respons galat memuat `error.code` dan `error.message`. `POST /classify` mengembalikan `422 VALIDATION_ERROR` untuk input tidak valid, `503 MODEL_NOT_READY` jika model gagal dimuat, atau `500 INTERNAL_ERROR` jika klasifikasi gagal.

## Distribusi kelas dan penanganannya

Dataset terbaru berisi 608 pesan latih, 88 validasi, dan 144 uji. Kelas di luar konteks memiliki 176 pesan latih, 28 validasi, dan 48 uji. Masing-masing kelas lain memiliki 144 pesan latih, 20 validasi, dan 32 uji.

Eksperimen historis menggunakan 40 pesan latih, 10 pesan validasi, dan 12 pesan uji untuk setiap label, dengan total 248 pesan. Pembagian data eksperimen seimbang dan setiap skenario dikelompokkan berdasarkan `group_id`.

[Catatan pembagian data](../../data-science/datasets/intent/SPLIT.md).

## Uji pesan di luar konteks (10 pesan)
Gunakan SYN-LK-175 sampai SYN-LK-179 dan SYN-LK-186 sampai SYN-LK-190 dari data uji. [Skenario dan hasil yang diharapkan](../../data-science/datasets/intent/SPLIT.md#uji-batas-konteks-aplikasi).

## Model sentimen ulasan
TODO

## Unduh model
TODO tautan Google Drive
