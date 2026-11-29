# Pembagian data intent

Dataset berisi 568 pesan sintetis dari 324 skenario. Perluasan menambah 288 pesan latih dan menyediakan set uji baru. Keempat label tetap seimbang di setiap split.

| Label | Latih | Validasi | Uji | Total |
| --- | ---: | ---: | ---: | ---: |
| `pemasukan` | 112 | 10 | 20 | 142 |
| `pengeluaran` | 112 | 10 | 20 | 142 |
| `rekap` | 112 | 10 | 20 | 142 |
| `di_luar_konteks` | 112 | 10 | 20 | 142 |
| Total | 448 | 40 | 80 | 568 |

## Cara menyusun split

Skenario untuk latih, validasi, dan uji ditulis dalam kelompok yang terpisah. Pada split latih dan validasi, setiap skenario punya dua cara menyampaikan kejadian atau permintaan yang sama. Kedua pesan membawa `group_id` yang sama. Split uji memakai satu pesan per skenario, termasuk salah ketik, contoh tanpa nominal, permintaan rekap dengan periode tertentu, dan pesan pribadi yang bentuknya menyerupai transaksi warung.

Jika ada variasi baru dari suatu skenario, masukkan ke split skenario asal. Untuk menambah data uji, buat skenario baru dan tentukan kelompoknya sebelum menulis variasi. Jangan mengacak seluruh baris lalu membaginya lagi karena dua versi pesan bisa terpisah ke latih dan uji.

Validasi tetap memakai 40 pesan yang sama, yaitu 10 per label. Dengan acuan yang tetap, AE bisa membandingkan pilihan konfigurasi setelah data latih diperluas. Set uji baru dipisahkan untuk evaluasi akhir setelah konfigurasi dipilih.

## Pemeriksaan sebelum serah terima

- Ketiga berkas mempunyai header yang sama. Semua label valid, ID unik, dan panjang pesan masuk dalam batas skema API AE.
- Seluruh `group_id` konsisten dengan satu label dan satu split. Pemeriksaan menggunakan `normalize_text` dari branch AE menghasilkan 568 teks unik yang tetap berisi karakter setelah normalisasi.
- Pemeriksaan kemiripan pada teks hasil normalisasi membantu mencari salinan dekat antarsplit. Varian baru yang memakai skenario sama tetap mengikuti split skenario asal.
- Label ditinjau berdasarkan tujuan pesan. Data uji mencakup kasus pembanding, seperti pertanyaan tentang pengeluaran yang tetap masuk rekap dan permintaan mencatat gaji pribadi yang berada di luar konteks. Contoh latih tambahan juga mencakup saldo warung yang bertambah setelah pesanan dibayar.

## Urutan pemakaian untuk evaluasi

1. Latih TF-IDF dan Logistic Regression memakai `intent_train.csv`. Ambil `text` sebagai masukan dan `intent` sebagai target. ID, kelompok, dan nama split dapat mengungkap label atau bagian data sehingga tiga kolom itu dikeluarkan dari fitur.
2. Gunakan `intent_validation.csv` untuk memeriksa konfigurasi unigram dan unigram-bigram. Bekukan konfigurasi sebelum mengukur kinerja final. Terapkan normalisasi dan kosakata yang dipelajari dari data latih pada split evaluasi.
3. Bandingkan kedua konfigurasi pada `intent_test.csv` dengan macro F1 yang sama sesuai Project Plan. Catat hasil per kelas jika ada kelas yang sering tertukar. Jika contoh uji dipakai untuk memperbaiki model atau penulisan contoh latih, siapkan ulang set uji yang belum pernah dipakai sebelum melaporkan skor baru.

## Uji batas konteks aplikasi

Untuk skenario uji 10 pesan di luar konteks, gunakan ID `SYN-LK-175` sampai `SYN-LK-179` untuk pesan yang menyerupai transaksi dan `SYN-LK-186` sampai `SYN-LK-190` untuk topik umum. [Data uji](intent_test.csv). Kirim masing-masing satu pesan dan periksa apakah aplikasi mengarahkan kembali pembicaraan ke urusan warung, serta memastikan tidak ada draf, penyimpanan, atau rekap transaksi yang dijalankan. Simpan hasil uji aplikasi di README AE setelah model dan alur chat siap. Paket ini mencatat label yang diharapkan untuk pesan tersebut. Hasil uji aplikasi akan diisi saat pengujian dijalankan.
