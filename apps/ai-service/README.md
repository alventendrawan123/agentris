## Masalah yang diselesaikan model

Pak Tommy mencatat transaksi warung saat sempat, sehingga sebagian transaksi terlewat ketika warung sibuk. Model mengarahkan pesan chat Agentris ke alur yang sesuai lewat empat label `pemasukan`, `pengeluaran`, `rekap`, dan `di_luar_konteks`.

## Sumber data dan pustaka

| Item | Sumber | Catatan |
| :--- | :--- | :--- |
| Dataset intent | [CSV dan panduan label](../../data-science/datasets/intent/README.md) | 840 pesan sintetis berdasarkan alur penggunaan Agentris |
| scikit-learn, pandas, NumPy, joblib | PyPI · [versi di requirements.txt](requirements.txt) | Pelatihan, pembacaan CSV, evaluasi ambang, dan penyimpanan model |
| FastAPI | PyPI · [versi di requirements.txt](requirements.txt) | REST API |

## Preprocessing

Normalisasi dasar mengubah teks ke huruf kecil, mengganti angka seperti `20rb` dan `17.000` dengan token `nominal`, lalu merapikan simbol dan spasi. Varian v2 juga mengenali nominal yang ditulis dengan huruf, seperti `tujuh puluh dua ribu`. V3 mengenali pola tanggal, waktu, dan singkatan. V4 menambahkan token untuk istilah organisasi, topik matematika, dan nominal yang belum disebut. Pipeline TF-IDF memuat fungsi normalisasi yang sama saat pelatihan dan prediksi, sehingga API menerima teks mentah. [Kode preprocessing](app/preprocessing.py).

## Perbandingan model

Kandidat dilatih pada 608 pesan sebelum augmentasi. Kolom `text` dipakai sebagai fitur dan `intent` sebagai label. Validasi silang memakai `StratifiedGroupKFold` dengan lima fold dan tiga pembagian berulang. Variasi dari satu `group_id` berada pada fold yang sama. Augmentasi membuat variasi singkatan dan salah ketik dari bagian latih di setiap fold.

Tuning v4 menguji `C` sebesar 1, 3, 10, dan 30 dengan dua pengaturan `sublinear_tf`. Skrip memilih konfigurasi dari rata-rata macro F1 validasi silang dan macro F1 pada 88 pesan validasi. Jika rata-ratanya seri, skor validasi menentukan pilihan. Seluruh kandidat pada tabel memakai set uji yang sama. [Skrip training](training/train_intent.py).

| Konfigurasi | Macro F1 CV per skenario | Macro F1 validasi | Macro F1 uji sebelum latih ulang |
| :--- | ---: | ---: | ---: |
| TF-IDF unigram + Logistic Regression | 0,849 | 0,828 | 0,877 |
| TF-IDF unigram–bigram + Logistic Regression | 0,847 | 0,818 | 0,869 |
| v2 angka-huruf | 0,849 | 0,841 | 0,875 |
| v2 + n-gram karakter | 0,874 | 0,865 | 0,930 |
| v2 + n-gram karakter + augmentasi | 0,875 | 0,876 | 0,909 |
| v2 + n-gram karakter (bobot 0,5) | 0,862 | 0,865 | 0,909 |
| v3 + n-gram karakter + augmentasi | 0,871 | 0,887 | 0,910 |
| v4 + n-gram karakter + augmentasi (`C=1`) | 0,878 | 0,906 | 0,942 |
| v4 + n-gram karakter + augmentasi + `sublinear_tf` (`C=1`) | 0,881 | 0,916 | 0,949 |
| v4 + n-gram karakter + augmentasi (`C=3`) | 0,882 | 0,929 | 0,942 |
| v4 + n-gram karakter + augmentasi + `sublinear_tf` (`C=3`) | 0,882 | 0,929 | 0,949 |
| **v4 + n-gram karakter + augmentasi (`C=10`)** | **0,885** | **0,929** | 0,942 |
| v4 + n-gram karakter + augmentasi + `sublinear_tf` (`C=10`) | 0,881 | 0,929 | 0,949 |
| v4 + n-gram karakter + augmentasi (`C=30`) | 0,884 | 0,929 | 0,942 |
| v4 + n-gram karakter + augmentasi + `sublinear_tf` (`C=30`) | 0,883 | 0,929 | 0,942 |

Varian **v4 dengan `C=10`** mendapat rata-rata skor pemilihan tertinggi. Pipeline memakai TF-IDF kata unigram–bigram, n-gram karakter 2–5 dengan `char_wb`, dan Logistic Regression.

### Hasil model final

Setelah konfigurasi dipilih, model dilatih ulang pada gabungan 696 pesan latih dan validasi sebelum augmentasi. Model final memperoleh **macro F1 0,949** dan **akurasi 95,1%** pada 144 pesan uji, dengan 137 prediksi benar.

| Label | Precision | Recall | F1 | Jumlah pesan |
| :--- | ---: | ---: | ---: | ---: |
| `pemasukan` | 0,935 | 0,906 | 0,921 | 32 |
| `pengeluaran` | 0,935 | 0,906 | 0,921 | 32 |
| `rekap` | 0,970 | 1,000 | 0,985 | 32 |
| `di_luar_konteks` | 0,959 | 0,979 | 0,969 | 48 |

Pada 144 pesan uji yang sama, model final v2 sebelumnya mendapat macro F1 0,917. Eksperimen awal pada 48 pesan uji mendapat 0,852. Skor v4 menggambarkan kinerja pada pesan sintetis di benchmark yang telah ditinjau selama iterasi. Evaluasi pada pesan baru diperlukan untuk mengukur generalisasi.

### Ambang konfirmasi intent

Training memilih ambang dari prediksi *out-of-fold* pada data latih, dengan batas konfirmasi bawaan 20% dari pesan. Ambang **0,65** menandai **18,9%** pesan pada prediksi *out-of-fold*. Pada set uji, ambang ini menandai **11,8% (17 dari 144 pesan)** dan menangkap **6 dari 7 prediksi yang salah**. Dari 127 pesan dengan confidence minimal 0,65, 126 diprediksi benar.

### Menjalankan ulang eksperimen

Dari `apps/ai-service`, aktifkan lingkungan Python sesuai [panduan proyek](../../docs/START.md#3-ae--ai-service-appsai-service), lalu jalankan perintah berikut. Evaluasi di atas memakai Python 3.13.2 dan scikit-learn 1.9.1.

```bash
python -m pip install -r requirements.txt
python training/train_intent.py
```

Training penuh menghasilkan `models/intent_model.joblib` dan `models/intent_config.json`. Gunakan `python training/train_intent.py --compare-v3` untuk membandingkan kandidat memakai data latih dan validasi.

## Menjalankan API klasifikasi

Dari `apps/ai-service` dengan lingkungan Python aktif, jalankan `python -m uvicorn app.main:app`. Layanan memuat `models/intent_model.joblib` dan ambang dari `models/intent_config.json` saat proses dimulai. Jika ambang gagal dimuat, API menggunakan nilai bawaan 0,60. Restart layanan setelah mengganti artefak.

Buka `http://127.0.0.1:8000/docs` untuk mencoba `POST /classify`. Kirim JSON dengan kolom `text` berisi pesan asli sepanjang 1–500 karakter. Respons memuat `intent`, `confidence`, dan `perlu_konfirmasi`. Nilai `perlu_konfirmasi` adalah `true` saat confidence lebih rendah dari ambang. `GET /health` memeriksa apakah layanan hidup.

Respons galat memuat `error.code` dan `error.message`. `POST /classify` mengembalikan `422 VALIDATION_ERROR` untuk input tidak valid, `503 MODEL_NOT_READY` jika model gagal dimuat, atau `500 INTERNAL_ERROR` jika klasifikasi gagal.

## Distribusi kelas dan penanganannya

| Label | Latih | Validasi | Uji | Total |
| :--- | ---: | ---: | ---: | ---: |
| `pemasukan` | 144 | 20 | 32 | 196 |
| `pengeluaran` | 144 | 20 | 32 | 196 |
| `rekap` | 144 | 20 | 32 | 196 |
| `di_luar_konteks` | 176 | 28 | 48 | 252 |
| **Total** | **608** | **88** | **144** | **840** |

Porsi `di_luar_konteks` lebih besar untuk mencakup pesan yang menyerupai transaksi warung. Macro F1 memberi setiap kelas bobot yang sama dalam evaluasi.

[Catatan pembagian data](../../data-science/datasets/intent/SPLIT.md).

## Uji pesan di luar konteks (10 pesan)

Endpoint `/classify` mengembalikan HTTP 200, intent `di_luar_konteks`, dan `perlu_konfirmasi: false` untuk seluruh **10 dari 10** pesan dengan ID `SYN-LK-175` sampai `SYN-LK-179` dan `SYN-LK-186` sampai `SYN-LK-190`. Uji ini mencatat keluaran AI Service. Respons chat dan pemanggilan tool dicatat pada uji integrasi aplikasi. [Skenario dan hasil yang diharapkan](../../data-science/datasets/intent/SPLIT.md#uji-batas-konteks-aplikasi).

## Model sentimen ulasan

Klasifikasi sentimen ulasan merupakan fitur tambahan pada Project Plan.

## Unduh model

Paket model berisi `intent_model.joblib` dan `intent_config.json` dari satu run training. Untuk menjalankannya, tempatkan keduanya di `apps/ai-service/models` dan gunakan versi dependensi di [requirements.txt](requirements.txt).

Tautan Google Drive untuk pengumpulan diisi setelah paket model dibagikan.
