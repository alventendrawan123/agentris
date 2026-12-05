# Dataset sentimen Agentris — V5

Dataset klasifikasi sentimen biner (`positif`, `negatif`) untuk Soto Batok & Penyetan Pak Tris. Menu sasaran: soto ayam/sapi, penyetan (ayam, nila, lele), nasi goreng, roti, donat/donut, teh dan jeruk. Aspek pengalaman makan meliputi rasa, harga, porsi, pelayanan, tempat dan pesan antar. Tidak semua ulasan perlu menyebut nama menu; ulasan umum yang berkaitan dengan pengalaman makan tetap dipertahankan.

## Isi dan penggunaan

- `sentiment_train.csv`: 1.000 baris (500 positif, 500 negatif). 200 publik SmSA dan 800 sintetis; proporsi sintetis 80%, termasuk variasi skenario berkelompok. Ini keputusan kompromi karena data publik negatif yang sesuai domain sangat terbatas, bukan bukti bahwa model akan lebih baik.
- `sentiment_validation.csv` dan `sentiment_test.csv`: masing-masing 100 ulasan utuh publik, 50 per kelas. Masing-masing 2 ulasan per kelas menyebut istilah menu sasaran/terkait; sisanya ulasan umum makanan dan pelayanan. Tidak ditulis ulang dan tidak diberi lokasi baru.
- `sentiment_external_test.csv`: 50 ulasan aktual (43 Google Maps, 7 GoFood; 49 positif, 1 negatif), dipertahankan dari paket sebelumnya.
- `sentiment_challenge_test.csv`: 40 skenario sintetis independen (20 positif, 20 negatif), dipertahankan.
- `excluded_actual_reviews.csv`: satu ulasan dikeluarkan karena pengulas belum mencoba makanan.
- `public_provenance.csv`: audit ID, sumber, label asli, teks sumber lengkap, dan status full/excerpt. Bukan fitur model atau data tambahan.
- `SPLIT.md` dan `validation_report.json`: metode split dan hasil validasi aktual V5.

Total pengembangan 1.200, total bersama external/challenge 1.290. File pengujian aktual dan challenge tidak berubah. ZIP revisi berisi tiga CSV yang diganti, dokumentasi, dan provenance; pertahankan file lain dari versi sebelumnya.

## Skema CSV

`id,text,sentiment,source,rating,group_id,split` (UTF-8, koma). Gunakan **text** sebagai fitur dan **sentiment** sebagai target. `id` unik; `group_id` menandai rekaman atau keluarga variasi skenario. Group ID boleh berulang dalam satu split, tetapi tidak boleh tersebar antarsplit. Rating kosong untuk publik/sintetis, bukan input model. Sumber: `public_smsa`, `synthetic`, `google_maps`, `gofood`, `synthetic_challenge`.

## Metode revisi dan provenance

Ulasan publik dari kandidat SmSA 1.800 baris dan rekaman publik dalam tiga CSV terbaru diseleksi menggunakan filter kata kunci domain/lokasi, serta pengecekan indikasi sentimen. Pada train, 68 ulasan publik dipakai utuh dan 132 berupa kutipan kontigu verbatim dari ulasan sumber dengan indikasi label asli; tidak ada nama menu/kota yang ditukar. Kutipan dapat kehilangan konteks, sehingga harus ditinjau manusia sebelum pelatihan final. Validation/test seluruhnya ulasan utuh. Label sumber dipetakan dari positive/negative, tidak dianotasi ulang secara independen. Pemilihan ulang dilakukan sebelum evaluasi final; jika model sebelumnya telah dilatih/diseleksi pada dataset lama, retrain dan siapkan holdout baru yang tidak pernah memengaruhi pemilihan model.

Sintetis lama yang relevan dipertahankan dan tambahan disusun dengan skenario berpasangan positif/negatif pada menu yang sama. Keluarga template diberi group ID yang sama, semuanya berada di train. Bukan ulasan pelanggan nyata. Karena proporsi sintetis tinggi, bandingkan baseline publik saja dengan gabungan publik+sintetis, gunakan learning curve dan evaluasi real-world sebelum mengklaim performa.

## Sumber dan atribusi

- SmSA/IndoNLU: https://github.com/IndoNLP/indonlu/tree/master/dataset/smsa_doc-sentiment-prosa ; lisensi yang tercantum pada https://huggingface.co/datasets/SEACrowd/smsa/blob/main/README.md adalah CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). Atribusi: Purwarianti & Crisdayanti (2019), DOI 10.1109/ICAICTA.2019.8904199; Wilie et al. (2020), https://aclanthology.org/2020.aacl-main.85/ . Perubahan: subset, kutipan latih, deduplikasi, pembagian ulang, pemetaan label. Bagian SmSA dan adaptasinya mengikuti lisensi yang berlaku. Lisensi/hak pihak ketiga belum diverifikasi ulang pada revisi ini.
- Kandidat 1.800: https://docs.google.com/spreadsheets/d/12vLnyIb2k7JKGIFmNNQNA0ms-YhI1W5af1zC8vWKaeg/edit ; beberapa rekaman berasal dari CSV publik versi sebelumnya. Laporan mencatat pemeriksaan kesamaan terhadap file sumber lokal, bukan unduh ulang korpus.
- Ulasan Google Maps/GoFood dikumpulkan pengguna pada versi sebelumnya; izin redistribusi perlu dipastikan. Jangan publikasikan data aktual tanpa hak yang sesuai. Ulasan sintetis dan SmSA tidak dipakai untuk statistik kepuasan pelanggan Pak Tris.

## Cara penggunaan dataset

Panduan ini bersifat framework-agnostic. AI Engineer dapat memilih metode dan framework modeling sesuai kebutuhan proyek.

### 1. Instalasi library

```bash
python -m pip install pandas
```

### 2. Memuat dataset

Jalankan kode dari folder dataset `sentiment/`, atau sesuaikan `DATA_DIR` dengan lokasi folder tersebut.

```python
from pathlib import Path
import pandas as pd

DATA_DIR = Path(".")

train = pd.read_csv(DATA_DIR / "sentiment_train.csv", encoding="utf-8")
val = pd.read_csv(DATA_DIR / "sentiment_validation.csv", encoding="utf-8")
test = pd.read_csv(DATA_DIR / "sentiment_test.csv", encoding="utf-8")
external_test = pd.read_csv(DATA_DIR / "sentiment_external_test.csv", encoding="utf-8")
challenge_test = pd.read_csv(DATA_DIR / "sentiment_challenge_test.csv", encoding="utf-8")
```

### 3. Menentukan fitur dan target

```python
X_train, y_train = train["text"], train["sentiment"]
X_val, y_val = val["text"], val["sentiment"]
X_test, y_test = test["text"], test["sentiment"]
X_external, y_external = external_test["text"], external_test["sentiment"]
X_challenge, y_challenge = challenge_test["text"], challenge_test["sentiment"]
```

Gunakan hanya `text` sebagai fitur model dan `sentiment` sebagai target klasifikasi. Kolom metadata tidak digunakan sebagai fitur; `source` dapat digunakan untuk analisis performa berdasarkan sumber atau eksperimen baseline, dan `group_id` untuk menjaga pemisahan kelompok jika melakukan cross-validation pada train.

### 4. Encoding label (opsional)

Jika framework membutuhkan label numerik, gunakan pemetaan yang konsisten pada semua split:

```python
label_mapping = {"negatif": 0, "positif": 1}

y_train_num = y_train.map(label_mapping)
y_val_num = y_val.map(label_mapping)
y_test_num = y_test.map(label_mapping)
y_external_num = y_external.map(label_mapping)
y_challenge_num = y_challenge.map(label_mapping)
```

Pemetaan ini dapat digunakan kembali saat inference: `0` berarti negatif dan `1` berarti positif.

### 5. Alur penggunaan dataset

1. Tinjau label dan kutipan latih sebelum pelatihan final. Gunakan training set untuk melatih model. Untuk baseline publik saja, pilih baris `source == "public_smsa"` dari training set.
2. Gunakan validation set untuk pemilihan model dan hyperparameter.
3. Gunakan test set untuk evaluasi setelah konfigurasi model ditetapkan.
4. Gunakan external test untuk pengujian terhadap ulasan aktual pelanggan Pak Tris.
5. Gunakan challenge test untuk pengujian skenario sintetis independen, termasuk bahasa informal, negasi, dan sentimen campuran.

Lakukan fitting preprocessing yang mempelajari parameter dari data (misalnya vocabulary, TF-IDF, atau tokenizer yang dilatih sendiri) hanya pada training set. Terapkan transformasi yang sama ke seluruh split evaluasi dan inference. Jangan memasukkan validation, test, external test, atau challenge test ke pelatihan maupun augmentasi. Jika melakukan cross-validation dalam training set, gunakan pembagian berbasis `group_id` dan lakukan fitting preprocessing pada bagian latih setiap fold.

## Evaluasi

Fit preprocessing, TF-IDF, dan model pada train saja. Pilih konfigurasi menggunakan validation; test digunakan setelah konfigurasi dibekukan. Laporkan macro F1, precision, recall, support, dan confusion matrix untuk masing-masing test, external test, challenge secara terpisah. External test timpang: prediksi selalu positif memberi akurasi 98%, recall negatif 0. Ulasan publik menu-spesifik negatif terbatas, sehingga test umum tidak menggantikan evaluasi khusus domain. Hasil audit teknis bukan bukti akurasi model atau jaminan tidak ada kemiripan semantik.
