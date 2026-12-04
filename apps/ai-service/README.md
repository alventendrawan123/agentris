# Agentris AI Service

## Masalah yang diselesaikan model

Pak Tommy mencatat transaksi warung saat sempat, sehingga sebagian transaksi terlewat ketika warung sibuk. Model mengarahkan pesan chat Agentris ke alur yang sesuai lewat empat label `pemasukan`, `pengeluaran`, `rekap`, dan `di_luar_konteks`.

## Mulai cepat di Windows

Jalankan langkah berikut dari root repo di PowerShell. Panduan ini memakai Python 3.13.2.

1. **Siapkan lingkungan Python.** Masuk ke folder `ai-service`.

   ```powershell
   cd apps\ai-service
   ```

   Jika folder `venv` belum ada, buat dengan `python -m venv venv`. Lalu pasang dependensi.

   ```powershell
   .\venv\Scripts\python.exe -m pip install -r requirements.txt
   ```

   Perintah dalam panduan ini bisa dijalankan langsung dengan Python dari `venv`. Kalau ingin mengaktifkan `venv`, gunakan `.\venv\Scripts\Activate.ps1` di PowerShell atau `venv\Scripts\activate.bat` di CMD.

2. **Siapkan model hasil training.** Taruh `intent_model.joblib` dan `intent_config.json` dari satu proses training di `apps/ai-service/models/`. Jika paket model belum tersedia, kamu bisa membuat kedua file dengan [menjalankan ulang training](#menjalankan-ulang-training).

   Tautan unduh Google Drive akan ditambahkan setelah paket model dibagikan.

3. **Jalankan FastAPI.** Dari `apps/ai-service`, jalankan perintah berikut.

   ```powershell
   .\venv\Scripts\python.exe -m uvicorn app.main:app
   ```

   Jika `venv` sudah aktif, kamu juga bisa menjalankan `python -m uvicorn app.main:app`. API memuat model dan ambang konfirmasi saat mulai. Mulai ulang API setelah mengganti file model atau konfigurasi.

4. **Coba model lewat Swagger.** Buka dokumentasi interaktif, pilih `POST /classify`, klik **Try it out**, isi JSON, lalu klik **Execute**. [Buka Swagger lokal](http://127.0.0.1:8000/docs)

## Dokumentasi API

### `GET /health`

Mengembalikan `200 OK` dengan `{"status":"ok"}` saat proses API hidup. Untuk memastikan model siap, coba `POST /classify`.

### `POST /classify`

Kirim JSON dengan `Content-Type: application/json`. Kolom `text` berisi pesan asli sepanjang 1–500 karakter dan harus memuat karakter selain spasi.

```json
{
  "text": "laku soto ayam 3 porsi 30rb"
}
```

Contoh respons `200 OK` dari pengujian lokal dengan model v5 dan ambang 0,66.

```json
{
  "intent": "pemasukan",
  "confidence": 0.8963643744573315,
  "perlu_konfirmasi": false
}
```

Nilai `perlu_konfirmasi` menjadi `true` ketika `confidence` lebih rendah dari ambang di `models/intent_config.json`. Jika ambang gagal dimuat, API memakai nilai bawaan 0,60.

### Kode galat

Respons galat memuat `error.code` dan `error.message`.

| HTTP | `error.code` | Kondisi |
| :--- | :--- | :--- |
| `422` | `VALIDATION_ERROR` | Input tidak valid |
| `503` | `MODEL_NOT_READY` | Model belum berhasil dimuat |
| `500` | `INTERNAL_ERROR` | Klasifikasi gagal |

## Dataset dan preprocessing

### Sumber data dan pustaka

| Item | Sumber | Catatan |
| :--- | :--- | :--- |
| Dataset intent | [CSV dan panduan label](../../data-science/datasets/intent/README.md) | 840 pesan sintetis berdasarkan alur penggunaan Agentris |
| scikit-learn, pandas, NumPy, joblib | PyPI · [versi di requirements.txt](requirements.txt) | Pelatihan, pembacaan CSV, evaluasi ambang, dan penyimpanan model |
| FastAPI | PyPI · [versi di requirements.txt](requirements.txt) | REST API |

### Distribusi kelas dan penanganannya

| Label | Latih | Validasi | Uji | Total |
| :--- | ---: | ---: | ---: | ---: |
| `pemasukan` | 144 | 20 | 32 | 196 |
| `pengeluaran` | 144 | 20 | 32 | 196 |
| `rekap` | 144 | 20 | 32 | 196 |
| `di_luar_konteks` | 176 | 28 | 48 | 252 |
| **Total** | **608** | **88** | **144** | **840** |

Porsi `di_luar_konteks` lebih besar untuk mencakup pesan yang menyerupai transaksi warung. Macro F1 memberi setiap kelas bobot yang sama dalam evaluasi.

[Catatan pembagian data](../../data-science/datasets/intent/SPLIT.md).

### Normalisasi teks

Normalisasi dasar mengubah teks ke huruf kecil, mengganti angka seperti `20rb` dan `17.000` dengan token `nominal`, lalu merapikan simbol dan spasi. Varian v2 juga mengenali nominal yang ditulis dengan huruf, seperti `tujuh puluh dua ribu`. V3 mengenali pola tanggal, waktu, dan singkatan. V4 menambahkan token untuk istilah organisasi, topik matematika, dan nominal yang belum disebut. Pipeline TF-IDF memuat fungsi normalisasi yang sama saat pelatihan dan prediksi, sehingga API menerima teks mentah. [Kode preprocessing](app/preprocessing.py).

## Pelatihan dan evaluasi model

### Menjalankan ulang training

Dari `apps/ai-service`, jalankan perintah berikut di PowerShell. Evaluasi menggunakan Python 3.13.2 dan scikit-learn 1.9.1.

```powershell
.\venv\Scripts\python.exe training\train_intent.py
```

Training penuh menampilkan perbandingan macro F1 antarvarian, hasil pada data uji, laporan per kelas, dan daftar salah prediksi. Skrip menyimpan varian terpilih ke `models/intent_model.joblib` dan `models/intent_config.json`. Gunakan opsi `--compare-v3` untuk membandingkan kandidat memakai data latih dan validasi. [Skrip training](training/train_intent.py)

### Perbandingan model hingga v4

Kandidat dilatih pada 608 pesan sebelum augmentasi. Kolom `text` dipakai sebagai fitur dan `intent` sebagai label. Validasi silang memakai `StratifiedGroupKFold` dengan lima fold dan tiga pembagian berulang. Variasi dari satu `group_id` berada pada fold yang sama. Augmentasi membuat variasi singkatan dan salah ketik dari bagian latih di setiap fold.

Tuning v4 menguji `C` sebesar 1, 3, 10, dan 30 dengan dua pengaturan `sublinear_tf`. Dalam perbandingan ini, skrip memilih konfigurasi dari rata-rata macro F1 validasi silang dan macro F1 pada 88 pesan validasi. Jika rata-ratanya seri, skor validasi menentukan pilihan. Seluruh kandidat pada tabel memakai set uji yang sama. [Skrip training](training/train_intent.py).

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

### Hasil model v4 dan ambang konfirmasi

Setelah konfigurasi dipilih, model dilatih ulang pada gabungan 696 pesan latih dan validasi sebelum augmentasi. Model v4 memperoleh **macro F1 0,949** dan **akurasi 95,1%** pada 144 pesan uji, dengan 137 prediksi benar.

| Label | Precision | Recall | F1 | Jumlah pesan |
| :--- | ---: | ---: | ---: | ---: |
| `pemasukan` | 0,935 | 0,906 | 0,921 | 32 |
| `pengeluaran` | 0,935 | 0,906 | 0,921 | 32 |
| `rekap` | 0,970 | 1,000 | 0,985 | 32 |
| `di_luar_konteks` | 0,959 | 0,979 | 0,969 | 48 |

Pada 144 pesan uji yang sama, model final v2 sebelumnya mendapat macro F1 0,917. Eksperimen awal pada 48 pesan uji mendapat 0,852. Skor v4 menggambarkan kinerja pada pesan sintetis di benchmark yang telah ditinjau selama iterasi. Evaluasi pada pesan baru diperlukan untuk mengukur generalisasi.

Untuk model v4, training memilih ambang dari prediksi *out-of-fold* pada data latih, dengan batas konfirmasi bawaan 20% dari pesan. Ambang **0,65** menandai **18,9%** pesan pada prediksi *out-of-fold*. Pada set uji, ambang ini menandai **11,8% (17 dari 144 pesan)** dan menangkap **6 dari 7 prediksi yang salah**. Dari 127 pesan dengan confidence minimal 0,65, 126 diprediksi benar.

### Uji 10 pesan di luar konteks

Endpoint `/classify` mengembalikan HTTP 200, intent `di_luar_konteks`, dan `perlu_konfirmasi: false` untuk seluruh **10 dari 10** pesan dengan ID `SYN-LK-175` sampai `SYN-LK-179` dan `SYN-LK-186` sampai `SYN-LK-190`. Uji ini mencatat keluaran AI Service. Respons chat dan pemanggilan tool dicatat pada uji integrasi aplikasi. [Skenario dan hasil yang diharapkan](../../data-science/datasets/intent/SPLIT.md#uji-batas-konteks-aplikasi).

### Eksperimen arah uang v5

V5 memakai hasil normalisasi v4 dan menambahkan `ctx_uang_masuk` atau `ctx_uang_keluar` jika pola dalam klausa menunjukkan satu arah dari sudut pandang warung. Misalnya, dana yang dikembalikan pemasok ke kas warung mendapat penanda masuk. Kalimat seperti «Pembayarannya sudah lunas» tetap memakai hasil normalisasi v4.

Jalankan perbandingan dari `apps/ai-service`.

```powershell
.\venv\Scripts\python.exe training\train_intent.py --compare-v5
```

Kedua varian memakai `C=10`, `sublinear_tf=False`, augmentasi yang sama, dan pembagian *grouped CV* yang sama. Laporan terminal memuat Macro F1, jumlah prediksi `pemasukan` dan `pengeluaran` yang tertukar, dan metrik per kelas pada data validasi. Mode ini memakai data latih dan validasi serta hanya mencetak hasil.

| Varian | Macro F1 grouped CV | Macro F1 validasi | Arah uang tertukar (validasi) | F1 di luar konteks (validasi) |
| :--- | ---: | ---: | ---: | ---: |
| v4 | 0,885 | 0,929 | 3 | 0,947 |
| v5 | 0,889 | 0,931 | 2 | 0,931 |

Pada 88 pesan validasi, Macro F1 v5 naik dari 0,929 ke 0,931 dan kesalahan arah uang turun dari tiga menjadi dua. Satu pesan pengeluaran lain terbaca sebagai `di_luar_konteks`, sehingga kedua varian memperoleh akurasi yang sama, 93,2% (82 dari 88 pesan). Data validasi ini juga dipakai untuk meninjau aturan v5.

Berdasarkan perbandingan ini, v4 dipilih untuk deployment API. V5 tetap menjadi kandidat untuk diuji pada pesan baru.

## Fitur tambahan

### Model sentimen ulasan

Klasifikasi sentimen ulasan merupakan fitur tambahan pada Project Plan.
