## Masalah yang diselesaikan model
(Pak Tommy mencatat lewat chat. Model menentukan apakah pesan itu catat pemasukan, catat pengeluaran, rekap, atau di luar konteks. TODO: lengkapi.)

## Sumber data dan pustaka
| Item | Sumber | Catatan |
| :--- | :--- | :--- |
| Dataset intent | [CSV dan panduan label](../../data-science/datasets/intent/README.md) | 568 pesan sintetis berdasarkan alur penggunaan Agentris |
| scikit-learn, FastAPI, ... | pypi.org | versi di requirements.txt |

## Preprocessing
(lowercase, normalisasi nominal, hapus simbol. TODO jelaskan.)

## Perbandingan model
| Konfigurasi | Macro F1 (test) |
| :--- | ---: |
| TF-IDF unigram + LR | TODO |
| TF-IDF unigram-bigram + LR | TODO |

Alasan memilih: TODO

## Distribusi kelas dan penanganannya
Setiap label memiliki 112 pesan latih, 10 pesan validasi, dan 20 pesan uji. [Catatan pembagian data](../../data-science/datasets/intent/SPLIT.md).

## Uji pesan di luar konteks (10 pesan)
Gunakan SYN-LK-175 sampai SYN-LK-179 dan SYN-LK-186 sampai SYN-LK-190 dari data uji. [Skenario dan hasil yang diharapkan](../../data-science/datasets/intent/SPLIT.md#uji-batas-konteks-aplikasi).

## Model sentimen ulasan
TODO

## Unduh model
TODO tautan Google Drive