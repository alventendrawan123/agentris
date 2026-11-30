# Kontrak API — Agentris

Dokumen ini adalah pegangan bersama untuk komunikasi data antara **Frontend (`apps/client`)**, **Backend (`apps/server`)**, dan **AI Service (`apps/ai-service`)**.

> **Catatan santai untuk tim:** Kontrak ini disusun sebagai acuan awal dari sisi FE/BE supaya format request & response kita enak dan seragam. Kalau dari teman-teman **AE** atau **DS** ada yang dirasa kurang pas, butuh field tambahan, atau mau revisi struktur endpoint-nya, boleh banget langsung ubah atau kita obrolin bareng ya.

---

## 1. Arsitektur & Base URL

```text
Frontend (Vite :5173)  ──▶  Backend API (Express :3000/api)  ──▶  PostgreSQL
                                         │
                                         ▼
                             AI Service (FastAPI :8000)
```

| Service | Folder | Base URL (Development) | Akses |
| :--- | :--- | :--- | :--- |
| **Frontend** | `apps/client` | `http://localhost:5173` | Browser / User |
| **Backend API** | `apps/server` | `http://localhost:3000/api` | Publik (diakses oleh Frontend via CORS) |
| **AI Service** | `apps/ai-service` | `http://localhost:8000` | Internal (hanya diakses oleh Backend) |

> **Aturan Integrasi:** Frontend **tidak** memanggil AI Service secara langsung. Seluruh permintaan AI dan database melewati Backend (`http://localhost:3000/api`).

---

## 2. Konvensi Global

### Header Standar
```http
Content-Type: application/json
Accept: application/json
```

**Header Autentikasi *(wajib pada seluruh endpoint terproteksi)*:**
```http
Authorization: Bearer <accessToken>
```

### Format Data
- **Tanggal:** `YYYY-MM-DD` (ISO 8601, zona waktu lokal `Asia/Jakarta` / WIB), contoh `"2026-12-01"`.
- **Timestamp:** ISO 8601 UTC, contoh `"2026-12-01T01:45:00.000Z"`.
- **Nominal Uang (Rupiah):** `integer` tanpa desimal maupun pemisah ribuan, contoh `15000`.
- **Naming Field:** **Seluruh service** (`apps/server` maupun `apps/ai-service`) menggunakan `camelCase` pada JSON request & response agar konsisten dari ujung ke ujung.

### Standar Envelope Response (Backend & AI Service)

Biar gampang di-handle dari ujung ke ujung, idealnya endpoint di **Backend API** dan **AI Service** pakai satu format response seragam berikut:

**Response Sukses (`2xx`):**
```json
{
  "status": "success",
  "message": "Pesan singkat status aksi",
  "data": {},
  "meta": {}
}
```
*(Field `meta` bersifat opsional, disertakan saat endpoint mendukung pagination atau ringkasan tambahan.)*

**Response Gagal (Client Error `4xx`):**
```json
{
  "status": "fail",
  "message": "Minimal 1 item wajib diisi"
}
```

**Response Error (Server Error `5xx`):**
```json
{
  "status": "error",
  "message": "Terjadi kesalahan pada server"
}
```

### Kode Status HTTP

| HTTP Status | `status` | Keterangan |
| :---: | :--- | :--- |
| `200` | `success` | Request berhasil (`GET`, aksi sukses). |
| `201` | `success` | Resource baru berhasil dibuat (`POST`). |
| `400` | `fail` | Request tidak valid (validasi input gagal, field kosong, format salah). |
| `401` | `fail` | Tidak terautentikasi (token tidak ada, salah, atau kedaluwarsa; email/password salah). |
| `403` | `fail` | Tidak memiliki izin akses (*authorization* / role tidak sesuai). |
| `404` | `fail` | Resource atau ID yang diminta tidak ditemukan. |
| `409` | `fail` | Konflik data (contoh: email sudah terdaftar). |
| `500` | `error` | Kesalahan tak terduga di sisi server. |
| `503` | `error` | Layanan AI tidak dapat dijangkau atau model belum siap. |

---

## 3. Ringkasan Endpoint

| Service | Method | Endpoint | Auth | Dipakai di Frontend | Status |
| :--- | :---: | :--- | :--- | :--- | :--- |
| Backend | `GET` | `/api/health` | Publik | Health check sistem | Ditetapkan |
| Backend | `POST` | `/api/auth/register` | Publik | Halaman Register | Ditetapkan |
| Backend | `POST` | `/api/auth/login` | Publik | Halaman Login | Ditetapkan |
| Backend | `POST` | `/api/auth/refresh` | Refresh Token | Auto-refresh sesi | Ditetapkan |
| Backend | `POST` | `/api/auth/logout` | Bearer Token | Logout (`Navigation`) | Ditetapkan |
| Backend | `GET` | `/api/auth/me` | Bearer Token | Profil user (`Navigation`) | Ditetapkan |
| Backend | `GET` | `/api/menus` | Bearer Token | `Catatan` (`MenuItems`, `Search`) | Ditetapkan |
| Backend | `POST` | `/api/penjualan` | Bearer Token | `Catatan` → Tab Pemasukan (`Basket`) | Ditetapkan |
| Backend | `POST` | `/api/pengeluaran` | Bearer Token | `Catatan` → Tab Pengeluaran (`ExpenseForm`) | Ditetapkan |
| Backend | `GET` | `/api/riwayat` | Bearer Token | `Riwayat` (`Balance`, `Transaksi`, `Terlaris`) | Ditetapkan |
| Backend | `GET` | `/api/rekap` | Bearer Token | `Dashboard` (PB-01 s.d. PB-05) | Ditetapkan |
| Backend | `POST` | `/api/chat` | Bearer Token | Chat Agentris (proxy ke AI Service) | Ditetapkan |
| Backend | `POST` | `/api/chat/confirm` | Bearer Token | Konfirmasi draft transaksi dari Chat | Ditetapkan |
| AI Service | `GET` | `/health` | Internal | Dipanggil Backend | Ditetapkan *(penyesuaian)* |
| AI Service | `POST` | `/classify` | Internal | Dipanggil Backend (`/api/chat`) | Ditetapkan *(penyesuaian)* |
| AI Service | `POST` | `/extract` | Internal | Dipanggil Backend (ekstraksi item/nominal) | Ditetapkan |
| AI Service | `POST` | `/sentiment` | Internal | Dipanggil Backend (halaman `Ulasan`) | Ditetapkan |

---

## 4. Spesifikasi Backend API (`http://localhost:3000/api`)

---

### 4.1 Health Check

#### `GET /api/health`
Memeriksa status layanan Backend, koneksi PostgreSQL, dan status AI Service.

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Agentris API berjalan normal",
  "data": {
    "server": "ok",
    "database": "ok",
    "aiService": "ok",
    "timestamp": "2026-12-01T01:45:00.000Z"
  }
}
```

---

### 4.2 Autentikasi & Otorisasi

Seluruh endpoint di bawah section `4.3` sampai `4.8` bersifat **terproteksi** dan wajib menyertakan header `Authorization: Bearer <accessToken>`.

#### Aturan Otorisasi (Role)
- **`owner`** *(default pemilik warung, mis. Pak Tommy)*: akses penuh ke seluruh endpoint (`menus`, `penjualan`, `pengeluaran`, `riwayat`, `rekap`, `chat`, `ulasan`).
- **`staff`** *(opsional jika ditambahkan akun kasir)*: akses catat `penjualan` & `pengeluaran` serta melihat `menus`, tanpa izin mengubah/menghapus data rekap.

Jika token tidak dikirim / tidak valid / kedaluwarsa, middleware auth mengembalikan **`401 Unauthorized`**:
```json
{
  "status": "fail",
  "message": "Akses ditolak, silakan login terlebih dahulu"
}
```

Jika role tidak memiliki hak akses, middleware otorisasi mengembalikan **`403 Forbidden`**:
```json
{
  "status": "fail",
  "message": "Anda tidak memiliki izin untuk mengakses resource ini"
}
```

---

#### `POST /api/auth/register`
Mendaftarkan akun pengguna baru menggunakan `nama`, `email`, dan `password` (disimpan dengan hash `bcrypt` di database; `password` tidak pernah dikembalikan pada response).

**Request Body:**
```json
{
  "nama": "Pak Tommy",
  "email": "tommy@agentris.id",
  "password": "Password123"
}
```

**Aturan Validasi (Joi):**

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `nama` | `string` | Ya | Non-kosong, 2–100 karakter. |
| `email` | `string` | Ya | Format email valid, otomatis diubah ke huruf kecil, unik di database. |
| `password` | `string` | Ya | Minimal 8 karakter, maks. 100 karakter. |

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "Registrasi berhasil",
  "data": {
    "user": {
      "id": "USR-001",
      "nama": "Pak Tommy",
      "email": "tommy@agentris.id",
      "role": "owner",
      "createdAt": "2026-12-01T01:55:00.000Z"
    }
  }
}
```

**Response Gagal `400 Bad Request`:**
```json
{
  "status": "fail",
  "message": "Password minimal 8 karakter"
}
```

**Response Gagal `409 Conflict`:**
```json
{
  "status": "fail",
  "message": "Email sudah terdaftar"
}
```

---

#### `POST /api/auth/login`
Masuk ke akun menggunakan `email` dan `password` untuk mendapatkan JWT `accessToken` dan `refreshToken`.

**Request Body:**
```json
{
  "email": "tommy@agentris.id",
  "password": "Password123"
}
```

**Aturan Validasi (Joi):**

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `email` | `string` | Ya | Format email valid. |
| `password` | `string` | Ya | Non-kosong. |

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Login berhasil",
  "data": {
    "accessToken": "<jwt_access_token>",
    "refreshToken": "<jwt_refresh_token>",
    "expiresIn": 3600,
    "user": {
      "id": "USR-001",
      "nama": "Pak Tommy",
      "email": "tommy@agentris.id",
      "role": "owner"
    }
  }
}
```

**Response Gagal `401 Unauthorized`:**
```json
{
  "status": "fail",
  "message": "Email atau password salah"
}
```

---

#### `POST /api/auth/refresh`
Memperbarui `accessToken` yang sudah kedaluwarsa menggunakan `refreshToken`.

**Request Body:**
```json
{
  "refreshToken": "<jwt_refresh_token>"
}
```

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Token berhasil diperbarui",
  "data": {
    "accessToken": "<new_jwt_access_token>",
    "expiresIn": 3600
  }
}
```

**Response Gagal `401 Unauthorized`:**
```json
{
  "status": "fail",
  "message": "Refresh token tidak valid atau sudah kedaluwarsa"
}
```

---

#### `POST /api/auth/logout` *(Bearer Token)*
Mencabut `refreshToken` agar tidak bisa digunakan lagi saat pengguna keluar.

**Request Body:**
```json
{
  "refreshToken": "<jwt_refresh_token>"
}
```

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Logout berhasil"
}
```

---

#### `GET /api/auth/me` *(Bearer Token)*
Mengambil data profil pengguna yang sedang aktif (dipakai saat aplikasi dimuat untuk validasi sesi dan menampilkan inisial profil di `Navigation`).

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Profil berhasil diambil",
  "data": {
    "id": "USR-001",
    "nama": "Pak Tommy",
    "email": "tommy@agentris.id",
    "role": "owner"
  }
}
```

---

### 4.3 Daftar Menu *(Bearer Token)*

#### `GET /api/menus`
Mengambil daftar menu warung untuk halaman `Catatan` (`MenuItems`, `Menu`, `Search`). Sumber data awal berasal dari `referensi_menu.csv`.

**Query Parameters:**

| Parameter | Tipe | Wajib | Default | Keterangan |
| :--- | :--- | :---: | :--- | :--- |
| `search` | `string` | Tidak | `""` | Filter nama menu (case-insensitive, substring). |
| `kategori` | `string` | Tidak | `""` | Filter kategori (`Soto`, `Penyetan`, `Nasi Goreng`, `Minuman`, `Donat`). |
| `aktif` | `boolean` | Tidak | `true` | Jika `true`, hanya menampilkan menu aktif. |

**Contoh Request:**
```http
GET /api/menus?search=soto&aktif=true
```

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Daftar menu berhasil diambil",
  "data": [
    {
      "id": "M001",
      "name": "Soto Ayam",
      "kategori": "Soto",
      "price": 10000,
      "image": null,
      "aktif": true
    },
    {
      "id": "M003",
      "name": "Soto Sapi",
      "kategori": "Soto",
      "price": 14000,
      "image": null,
      "aktif": true
    }
  ],
  "meta": {
    "total": 2
  }
}
```

---

### 4.4 Catat Penjualan (Pemasukan) *(Bearer Token)*

#### `POST /api/penjualan`
Menyimpan 1 nota penjualan dari halaman `Catatan` → Tab **Pemasukan** (`Basket` & `DateInput`).

> **Catatan Keamanan:** Frontend cukup mengirim `menuId` dan `quantity`. Backend wajib mengambil `name` dan `price` resmi dari tabel `menus`, lalu menghitung `subtotal` dan `totalTransaksi` di server.

**Request Body:**
```json
{
  "tanggal": "2026-12-01",
  "namaPembeli": "Umum",
  "sumberData": "aplikasi",
  "items": [
    {
      "menuId": "M001",
      "quantity": 2
    },
    {
      "menuId": "M012",
      "quantity": 2
    }
  ]
}
```

**Aturan Validasi (Joi):**

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `tanggal` | `string` | Ya | Format `YYYY-MM-DD` valid. |
| `namaPembeli` | `string` | Tidak | Default `"Umum"`, maks. 100 karakter. |
| `sumberData` | `string` | Tidak | Default `"aplikasi"`, nilai: `"aplikasi"` atau `"chat"`. |
| `items` | `array` | Ya | Minimal 1 elemen. |
| `items[].menuId` | `string` | Ya | Harus ada di tabel `menus`. |
| `items[].quantity` | `integer` | Ya | Minimal `1`. |

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "Pesanan berhasil disimpan",
  "data": {
    "idTransaksi": "PJ-01149",
    "tanggal": "2026-12-01",
    "namaPembeli": "Umum",
    "sumberData": "aplikasi",
    "totalItem": 4,
    "totalTransaksi": 26000,
    "items": [
      {
        "idDetail": "PJ-01149-01",
        "menuId": "M001",
        "name": "Soto Ayam",
        "price": 10000,
        "quantity": 2,
        "subtotal": 20000
      },
      {
        "idDetail": "PJ-01149-02",
        "menuId": "M012",
        "name": "Teh Es",
        "price": 3000,
        "quantity": 2,
        "subtotal": 6000
      }
    ],
    "createdAt": "2026-12-01T01:45:00.000Z"
  }
}
```

**Response Gagal `400 Bad Request`:**
```json
{
  "status": "fail",
  "message": "Minimal 1 item menu harus dipilih"
}
```

**Response Gagal `404 Not Found`:**
```json
{
  "status": "fail",
  "message": "Menu dengan ID 'M999' tidak ditemukan"
}
```

---

### 4.5 Catat Pengeluaran *(Bearer Token)*

#### `POST /api/pengeluaran`
Menyimpan satu atau banyak item pengeluaran sekaligus dari halaman `Catatan` → Tab **Pengeluaran** (`ExpenseForm`, `ExpenseItemRow`, `useExpenseForm`).

**Request Body:**
```json
{
  "tanggal": "2026-12-01",
  "keterangan": "Belanja pasar pagi",
  "sumberData": "aplikasi",
  "items": [
    {
      "item": "Ayam 2 kilo",
      "harga": 74000
    },
    {
      "item": "Bumbu racik",
      "harga": 15000
    },
    {
      "item": "Parkir",
      "harga": 2000
    }
  ]
}
```

**Aturan Validasi (Joi):**

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `tanggal` | `string` | Ya | Format `YYYY-MM-DD` valid. |
| `keterangan` | `string` | Tidak | Default `""`, maks. 255 karakter (catatan belanja opsional). |
| `sumberData` | `string` | Tidak | Default `"aplikasi"`, nilai: `"aplikasi"` atau `"chat"`. |
| `items` | `array` | Ya | Minimal 1 elemen. |
| `items[].item` | `string` | Ya | Non-kosong (setelah trim), 1–150 karakter. |
| `items[].harga` | `integer` | Ya | Minimal `1`. |

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "Pengeluaran berhasil disimpan",
  "data": {
    "tanggal": "2026-12-01",
    "keterangan": "Belanja pasar pagi",
    "sumberData": "aplikasi",
    "totalItem": 3,
    "totalBelanja": 91000,
    "records": [
      {
        "noPengeluaran": "PG-00458",
        "tanggal": "2026-12-01",
        "item": "Ayam 2 kilo",
        "keterangan": "Belanja pasar pagi",
        "harga": 74000,
        "createdAt": "2026-12-01T01:46:10.000Z"
      },
      {
        "noPengeluaran": "PG-00459",
        "tanggal": "2026-12-01",
        "item": "Bumbu racik",
        "keterangan": "Belanja pasar pagi",
        "harga": 15000,
        "createdAt": "2026-12-01T01:46:10.000Z"
      },
      {
        "noPengeluaran": "PG-00460",
        "tanggal": "2026-12-01",
        "item": "Parkir",
        "keterangan": "Belanja pasar pagi",
        "harga": 2000,
        "createdAt": "2026-12-01T01:46:10.000Z"
      }
    ]
  }
}
```

**Response Gagal `400 Bad Request`:**
```json
{
  "status": "fail",
  "message": "Harga item harus berupa angka lebih dari 0"
}
```

---

### 4.6 Riwayat Transaksi, Saldo & Top 10 Terlaris *(Bearer Token)*

#### `GET /api/riwayat`
Menyediakan seluruh data yang dibutuhkan halaman `Riwayat` (`useRiwayat`, `Balance`, `Transaksi`, `TransaksiList`, `TransaksiItem`, `Terlaris`, `TerlarisList`, `TerlarisItem`) dalam satu panggilan yang konsisten.

**Query Parameters:**

| Parameter | Tipe | Wajib | Default | Keterangan |
| :--- | :--- | :---: | :--- | :--- |
| `period` | `string` | Tidak | `"bulan"` | Nilai: `"hari"`, `"minggu"`, `"bulan"`, `"custom"`. |
| `startDate` | `string` | Kondisional | — | Format `YYYY-MM-DD`. Wajib jika `period=custom`. |
| `endDate` | `string` | Kondisional | — | Format `YYYY-MM-DD`. Wajib jika `period=custom`. |
| `type` | `string` | Tidak | `"semua"` | Filter list transaksi: `"semua"`, `"pemasukan"`, `"pengeluaran"`. |
| `page` | `integer` | Tidak | `1` | Halaman pagination untuk `transactions`. |
| `limit` | `integer` | Tidak | `50` | Jumlah baris `transactions` per halaman (maks. `200`). |

> **Catatan Perhitungan:** `balance` dan `topMenus` selalu dihitung berdasarkan rentang `period` (`startDate`–`endDate`) secara utuh, sementara parameter `type` hanya menyaring daftar `transactions`.

**Contoh Request:**
```http
GET /api/riwayat?period=custom&startDate=2026-10-01&endDate=2026-10-31&type=semua
```

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Riwayat transaksi berhasil diambil",
  "data": {
    "filter": {
      "period": "custom",
      "startDate": "2026-10-01",
      "endDate": "2026-10-31",
      "type": "semua"
    },
    "balance": {
      "pemasukan": 8501500,
      "pengeluaran": 3691500,
      "selisih": 4810000
    },
    "transactions": [
      {
        "id": "PJ-01148-01",
        "transaksiId": "PJ-01148",
        "tanggal": "2026-10-31",
        "namaItem": "Soto Ayam",
        "jumlah": 3,
        "totalHarga": 30000,
        "tipe": "pemasukan",
        "keterangan": null
      },
      {
        "id": "PG-00457",
        "transaksiId": "PG-00457",
        "tanggal": "2026-10-31",
        "namaItem": "Ayam 4 kg",
        "jumlah": 1,
        "totalHarga": 148000,
        "tipe": "pengeluaran",
        "keterangan": "Belanja pasar pagi"
      }
    ],
    "topMenus": [
      {
        "rank": 1,
        "menuId": "M001",
        "name": "Soto Ayam",
        "sold": 115,
        "revenue": 1150000
      },
      {
        "rank": 2,
        "menuId": "M012",
        "name": "Teh Es",
        "sold": 98,
        "revenue": 294000
      }
    ]
  },
  "meta": {
    "page": 1,
    "limit": 50,
    "total": 142
  }
}
```

**Response Gagal `400 Bad Request`:**
```json
{
  "status": "fail",
  "message": "endDate harus lebih besar atau sama dengan startDate"
}
```

---

### 4.7 Rekap Usaha & Dasbor (PB-01 s.d. PB-05) *(Bearer Token)*

#### `GET /api/rekap`
Menyediakan ringkasan analitik bulanan untuk halaman `Dashboard` sekaligus menjawab lima pertanyaan bisnis tim Data Science (`PB-01` s.d. `PB-05`).

**Query Parameters:**

| Parameter | Tipe | Wajib | Default | Keterangan |
| :--- | :--- | :---: | :--- | :--- |
| `bulan` | `string` | Tidak | Bulan berjalan | Format `YYYY-MM`, contoh `"2026-10"`. |

**Contoh Request:**
```http
GET /api/rekap?bulan=2026-10
```

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Rekap bulanan berhasil diambil",
  "data": {
    "bulan": "2026-10",
    "balance": {
      "pemasukan": 8501500,
      "pengeluaran": 3691500,
      "selisih": 4810000,
      "rasioPengeluaranPersen": 43.4
    },
    "hariTersibuk": {
      "jumlahNota": 20,
      "tanggal": [
        "2026-10-07",
        "2026-10-10",
        "2026-10-11",
        "2026-10-16"
      ]
    },
    "menuTerlaris": {
      "menuId": "M001",
      "name": "Soto Ayam",
      "sold": 115,
      "revenue": 1150000
    },
    "trenHarian": [
      {
        "tanggal": "2026-10-01",
        "pemasukan": 275000,
        "pengeluaran": 112000,
        "jumlahNota": 14
      },
      {
        "tanggal": "2026-10-02",
        "pemasukan": 310000,
        "pengeluaran": 95000,
        "jumlahNota": 17
      }
    ],
    "komposisiKategori": [
      { "kategori": "Soto", "sold": 290, "revenue": 3640000 },
      { "kategori": "Penyetan", "sold": 165, "revenue": 2585000 },
      { "kategori": "Minuman", "sold": 310, "revenue": 930000 }
    ]
  }
}
```

---

### 4.8 Agent Chat Orchestrator *(Bearer Token)*

#### `POST /api/chat`
Menerima pesan teks alami dari pengguna, meneruskannya ke AI Service (`POST /classify` dan nantinya `POST /extract`), lalu mengembalikan jawaban atau draft konfirmasi ke Frontend.

**Request Body:**
```json
{
  "text": "Terjual 3 soto ayam sama 2 teh es 36rb",
  "tanggal": "2026-12-01"
}
```

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `text` | `string` | Ya | 1–500 karakter, tidak boleh hanya spasi. |
| `tanggal` | `string` | Tidak | Format `YYYY-MM-DD`, default tanggal hari ini. |

**Response `200 OK` — Skenario 1: Confidence Tinggi & Langsung Diproses / Siap Disimpan:**
```json
{
  "status": "success",
  "message": "Pesan berhasil diproses",
  "data": {
    "intent": "pemasukan",
    "confidence": 0.91,
    "perluKonfirmasi": false,
    "reply": "Pemasukan dicatat: 3 Soto Ayam dan 2 Teh Es (Rp36.000) untuk tanggal 2026-12-01.",
    "draft": {
      "tanggal": "2026-12-01",
      "items": [
        { "menuId": "M001", "name": "Soto Ayam", "quantity": 3, "subtotal": 30000 },
        { "menuId": "M012", "name": "Teh Es", "quantity": 2, "subtotal": 6000 }
      ],
      "total": 36000
    }
  }
}
```

**Response `200 OK` — Skenario 2: Confidence Rendah (`perluKonfirmasi: true`):**
```json
{
  "status": "success",
  "message": "Pesan memerlukan konfirmasi pengguna",
  "data": {
    "intent": "pengeluaran",
    "confidence": 0.58,
    "perluKonfirmasi": true,
    "reply": "Apakah pesan ini ingin dicatat sebagai pengeluaran? Mohon konfirmasi sebelum disimpan.",
    "draft": {
      "tanggal": "2026-12-01",
      "rawText": "ayam 50rb"
    }
  }
}
```

**Response `200 OK` — Skenario 3: Di Luar Konteks (`intent: "di_luar_konteks"`):**
```json
{
  "status": "success",
  "message": "Pesan berada di luar konteks warung",
  "data": {
    "intent": "di_luar_konteks",
    "confidence": 0.96,
    "perluKonfirmasi": false,
    "reply": "Maaf, saya hanya bisa membantu mencatat pemasukan, pengeluaran, dan rekap warung Pak Tris.",
    "draft": null
  }
}
```

**Response Error `503 Service Unavailable` (AI Service mati / model belum siap):**
```json
{
  "status": "error",
  "message": "Layanan AI sedang tidak tersedia, silakan gunakan pencatatan manual"
}
```

---

#### `POST /api/chat/confirm`
Menyimpan draft transaksi setelah pengguna menekan tombol konfirmasi di UI chat.

**Request Body (contoh Pemasukan):**
```json
{
  "intent": "pemasukan",
  "tanggal": "2026-12-01",
  "payload": {
    "namaPembeli": "Umum",
    "items": [
      { "menuId": "M001", "quantity": 3 }
    ]
  }
}
```

**Request Body (contoh Pengeluaran):**
```json
{
  "intent": "pengeluaran",
  "tanggal": "2026-12-01",
  "payload": {
    "keterangan": "Via chat",
    "items": [
      { "item": "Ayam", "harga": 50000 }
    ]
  }
}
```

**Response `201 Created`:**
Mengembalikan format yang sama dengan `POST /api/penjualan` atau `POST /api/pengeluaran` sesuai `intent`, dengan `sumberData: "chat"`.

---

## 5. Spesifikasi AI Service (`http://localhost:8000`)

Bagian ini berisi rancangan kontrak internal antara **Backend (`apps/server`)** dan **AI Service (`apps/ai-service`)**.

> **Catatan untuk tim AE:** Format di bawah sengaja disamakan dengan envelope (`status`, `message`, `data`) dan penamaan `camelCase` di Bagian 2 biar integrasi ke Backend makin simpel. Kalau nanti ada field dari model yang butuh disesuaikan atau ada format yang lebih nyaman buat sisi Python/FastAPI, santai aja—boleh langsung revisi atau kabarin biar kita sinkronkan bareng.

---

### 5.1 Health Check AI

#### `GET /health`
Memeriksa apakah layanan FastAPI hidup dan model intent sudah termuat.

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "AI Service berjalan normal",
  "data": {
    "modelReady": true,
    "confirmThreshold": 0.65
  }
}
```

---

### 5.2 Klasifikasi Intent Pesan

#### `POST /classify`
Mengklasifikasikan teks pesan pengguna ke salah satu dari 4 label intent Agentris.

**Label Intent yang Valid:**
- `pemasukan` — pesan pencatatan penjualan / uang masuk
- `pengeluaran` — pesan pencatatan belanja bahan / biaya operasional
- `rekap` — pertanyaan ringkasan pemasukan, pengeluaran, selisih, atau menu terlaris
- `di_luar_konteks` — pesan di luar topik pencatatan & rekap warung

**Request Body:**
```json
{
  "text": "laku soto ayam 3 porsi 30rb"
}
```

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `text` | `string` | Ya | Strict string, 1–500 karakter, wajib berisi karakter selain spasi. |

**Response `200 OK` (Confidence >= Ambang `0.65`):**
```json
{
  "status": "success",
  "message": "Intent berhasil diklasifikasikan",
  "data": {
    "intent": "pemasukan",
    "confidence": 0.924,
    "perluKonfirmasi": false
  }
}
```

**Response `200 OK` (Confidence < Ambang `0.65`):**
```json
{
  "status": "success",
  "message": "Intent memerlukan konfirmasi",
  "data": {
    "intent": "pengeluaran",
    "confidence": 0.541,
    "perluKonfirmasi": true
  }
}
```

**Response Gagal & Error:**

- **`400 Bad Request`:**
  ```json
  {
    "status": "fail",
    "message": "text wajib diisi (1–500 karakter)"
  }
  ```
- **`503 Service Unavailable`:**
  ```json
  {
    "status": "error",
    "message": "Model intent belum siap"
  }
  ```
- **`500 Internal Server Error`:**
  ```json
  {
    "status": "error",
    "message": "Klasifikasi intent gagal"
  }
  ```

---

### 5.3 Ekstraksi Entitas Transaksi *(Tahap Integrasi Berikutnya)*

#### `POST /extract`
Mengekstrak item, jumlah, nominal, dan/atau periode dari pesan teks mentah setelah `intent` diketahui, agar Backend dapat menyimpan transaksi atau menampilkan ringkasan konfirmasi yang akurat.

**Request Body:**
```json
{
  "text": "beli ayam 2 kilo 74rb sama minyak goreng 19rb",
  "intent": "pengeluaran",
  "referenceDate": "2026-12-01"
}
```

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `text` | `string` | Ya | Pesan asli pengguna (1–500 karakter). |
| `intent` | `string` | Ya | `"pemasukan"`, `"pengeluaran"`, atau `"rekap"`. |
| `referenceDate` | `string` | Tidak | Tanggal acuan `YYYY-MM-DD` untuk memetakan kata relatif seperti *"kemarin"*. |

**Response `200 OK` (Contoh `intent: "pengeluaran"`):**
```json
{
  "status": "success",
  "message": "Entitas pengeluaran berhasil diekstrak",
  "data": {
    "intent": "pengeluaran",
    "tanggal": "2026-12-01",
    "items": [
      { "item": "Ayam 2 kilo", "harga": 74000 },
      { "item": "Minyak goreng", "harga": 19000 }
    ],
    "total": 93000,
    "needsClarification": false
  }
}
```

**Response `200 OK` (Contoh `intent: "pemasukan"`):**
```json
{
  "status": "success",
  "message": "Entitas pemasukan berhasil diekstrak",
  "data": {
    "intent": "pemasukan",
    "tanggal": "2026-12-01",
    "items": [
      { "menuName": "Soto ayam", "quantity": 3, "unitPrice": 10000, "subtotal": 30000 },
      { "menuName": "Teh es", "quantity": 2, "unitPrice": 3000, "subtotal": 6000 }
    ],
    "total": 36000,
    "needsClarification": false
  }
}
```

**Response `200 OK` (Contoh `intent: "rekap"`):**
```json
{
  "status": "success",
  "message": "Parameter rekap berhasil diekstrak",
  "data": {
    "intent": "rekap",
    "period": "bulan",
    "startDate": "2026-10-01",
    "endDate": "2026-10-31",
    "metric": "ringkasan"
  }
}
```

**Response Gagal & Error:** Mengikuti standar Bagian 2 (`400` dengan `status: "fail"`, serta `500`/`503` dengan `status: "error"`).

---

### 5.4 Analisis Sentimen Ulasan *(Untuk Halaman `Ulasan`)*

#### `POST /sentiment`
Menganalisis sentimen ulasan pelanggan warung untuk ditampilkan di halaman `Ulasan` (`/ulasan`).

**Request Body:**
```json
{
  "reviews": [
    { "id": "REV-001", "text": "Kuah sotonya segar banget, harga ramah di kantong." },
    { "id": "REV-002", "text": "Antreannya agak lama pas jam makan siang." }
  ]
}
```

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Analisis sentimen ulasan berhasil",
  "data": {
    "results": [
      {
        "id": "REV-001",
        "sentiment": "positif",
        "confidence": 0.94
      },
      {
        "id": "REV-002",
        "sentiment": "negatif",
        "confidence": 0.81
      }
    ],
    "summary": {
      "positif": 1,
      "netral": 0,
      "negatif": 1
    }
  }
}
```

**Response Gagal & Error:** Mengikuti standar Bagian 2 (`400` dengan `status: "fail"`, serta `500`/`503` dengan `status: "error"`).

---

## 6. Catatan Implementasi

- **Konfigurasi Environment (`apps/server/.env`):**
  ```env
  PORT=3000
  CLIENT_URL=http://localhost:5173
  AI_SERVICE_URL=http://localhost:8000
  DATABASE_URL=postgresql://user:password@localhost:5432/agentris
  JWT_ACCESS_SECRET=your_access_secret
  JWT_REFRESH_SECRET=your_refresh_secret
  JWT_ACCESS_EXPIRES_IN=1h
  JWT_REFRESH_EXPIRES_IN=7d
  ```
- **Konfigurasi Environment (`apps/client/.env`):**
  ```env
  VITE_API_BASE_URL=http://localhost:3000/api
  ```
- Dokumen ini dapat diperbarui bertahap setiap kali ada perubahan struktur payload atau penambahan fitur baru (seperti detail halaman `Dashboard` dan `Ulasan`).
