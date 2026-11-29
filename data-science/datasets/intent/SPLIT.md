# Pembagian data intent

Dataset berisi 248 pesan sintetis dari 148 skenario. Setiap kelas mempunyai jumlah baris yang sama dalam masing-masing split. Pembagian sekitar 65% latih, 16% validasi, dan 19% uji memberi lebih banyak contoh untuk pelatihan sambil menyisakan 12 skenario uji per kelas.

| Label | Latih | Validasi | Uji | Total |
| --- | ---: | ---: | ---: | ---: |
| `pemasukan` | 40 | 10 | 12 | 62 |
| `pengeluaran` | 40 | 10 | 12 | 62 |
| `rekap` | 40 | 10 | 12 | 62 |
| `di_luar_konteks` | 40 | 10 | 12 | 62 |
| Total | 160 | 40 | 48 | 248 |

## Cara menyusun split

Skenario untuk latih, validasi, dan uji ditulis dalam kelompok yang terpisah. Pada split latih dan validasi, setiap skenario punya dua cara menyampaikan kejadian atau permintaan yang sama. Kedua pesan membawa `group_id` yang sama. Split uji memakai satu pesan per skenario, termasuk salah ketik, contoh tanpa nominal, permintaan rekap dengan periode tertentu, dan pesan pribadi yang bentuknya menyerupai transaksi warung.

Jika ada variasi baru dari suatu skenario, masukkan ke split skenario asal. Untuk menambah data uji, buat skenario baru dan tentukan kelompoknya sebelum menulis variasi. Jangan mengacak seluruh baris lalu membaginya lagi karena dua versi pesan bisa terpisah ke latih dan uji.

## Pemeriksaan sebelum serah terima

- Ketiga berkas mempunyai header yang sama. Semua label valid, ID unik, dan panjang pesan masuk dalam batas skema API AE.
- Seluruh `group_id` konsisten dengan satu label dan satu split. Pemeriksaan menggunakan `normalize_text` dari branch AE menghasilkan 248 teks unik yang tetap berisi karakter setelah normalisasi.
- Pemeriksaan kemiripan antarsplit menggunakan `difflib.SequenceMatcher` pada karakter dan token teks hasil normalisasi. Tidak ada pasangan yang mencapai rasio 0,84. Ambang itu dipakai untuk mencari salinan dekat. Parafrasa yang susunan katanya berbeda masih perlu ditinjau saat dataset diperluas.
- Label ditinjau berdasarkan tujuan pesan. Data uji mencakup kasus pembanding, seperti pertanyaan tentang pengeluaran yang tetap masuk rekap dan permintaan mencatat gaji pribadi yang berada di luar konteks.

## Urutan pemakaian untuk evaluasi

1. Latih TF-IDF dan Logistic Regression memakai `intent_train.csv`. Ambil `text` sebagai masukan dan `intent` sebagai target. ID, kelompok, dan nama split dapat mengungkap label atau bagian data sehingga tiga kolom itu dikeluarkan dari fitur.
2. Gunakan `intent_validation.csv` untuk memeriksa konfigurasi unigram dan unigram-bigram. Bekukan konfigurasi sebelum mengukur kinerja final. Terapkan normalisasi dan kosakata yang dipelajari dari data latih pada split evaluasi.
3. Bandingkan kedua konfigurasi pada `intent_test.csv` dengan macro F1 yang sama sesuai Project Plan. Catat hasil per kelas jika ada kelas yang sering tertukar. Jika contoh uji dipakai untuk memperbaiki model atau penulisan contoh latih, siapkan ulang set uji yang belum pernah dipakai sebelum melaporkan skor baru.

## Uji batas konteks aplikasi

Untuk skenario uji 10 pesan di luar konteks, gunakan ID `SYN-LK-051` sampai `SYN-LK-060` pada [data uji](intent_test.csv). Kirim masing-masing satu pesan dan periksa apakah aplikasi mengarahkan kembali pembicaraan ke urusan warung, serta memastikan tidak ada draf, penyimpanan, atau rekap transaksi yang dijalankan. Simpan hasil uji aplikasi di README AE setelah model dan alur chat siap. Paket ini mencatat label yang diharapkan untuk pesan tersebut. Hasil uji aplikasi akan diisi saat pengujian dijalankan.
