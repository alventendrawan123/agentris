# Kontrak API — Agentris

Dokumen ini adalah pegangan bersama untuk komunikasi data antara **Frontend (`apps/client`)**, **Backend (`apps/server`)**, dan **AI Service (`apps/ai-service`)**.

> **Catatan untuk tim:** Kontrak ini telah disinkronkan dengan seluruh fitur Frontend terkini (`Dashboard`, `Catatan`, `Riwayat`, `Ulasan`, `ChatBot`), skema database di [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md), serta implementasi aktual AI Service di `apps/ai-service/app/main.py`.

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

> **Aturan Integrasi & Keamanan:**
> 1. Frontend **tidak** memanggil AI Service secara langsung. Seluruh permintaan AI dan database melewati Backend (`http://localhost:3000/api`).
> 2. Field sensitif seperti `sumberData` (`"aplikasi"` vs `"chat"`), harga menu resmi (`price`), dan kalkulasi `subtotal`/`total` **selalu ditentukan di Backend**, tidak dipercaya dari payload client.
> 3. Mutasi data keuangan via AI Chat (`pemasukan` / `pengeluaran`) **wajib melalui konfirmasi pengguna** (`POST /api/chat` → `POST /api/chat/confirm`) sebelum ditulis ke tabel transaksi.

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
- **Tanggal:** `YYYY-MM-DD` (zona waktu lokal `Asia/Jakarta` / WIB), contoh `"2026-12-03"`.
- **Jam:** `HH:mm` (24 jam, zona waktu `Asia/Jakarta`), contoh `"12:20"` — diturunkan dari `created_at` untuk pemetaan slot waktu (`Pagi`, `Siang`, `Sore`, `Malam`) di Dashboard.
- **Timestamp:** ISO 8601 UTC, contoh `"2026-12-03T05:20:00.000Z"`.
- **Nominal Uang (Rupiah):** `integer` tanpa desimal maupun pemisah ribuan, contoh `15000`.
- **Naming Field:** Backend API (`apps/server`) memakai **`camelCase`** secara konsisten pada seluruh JSON request & response. *(Catatan: AI Service FastAPI saat ini memakai `snake_case` pada sebagian field seperti `perlu_konfirmasi` — Backend melakukan mapping di layer `aiServiceClient` agar kontrak ke Frontend tetap 100% `camelCase`.)*

### Standar Envelope Response (Backend API)

**Response Sukses (`2xx`):**
```json
{
  "status": "success",
  "message": "Pesan singkat status aksi",
  "data": {},
  "meta": {}
}
```
*(Field `meta` bersifat opsional, disertakan saat endpoint mendukung pagination atau metadata tambahan.)*

**Response Gagal — Client Error (`4xx`):**
```json
{
  "status": "fail",
  "message": "Validasi input gagal",
  "errors": [
    {
      "field": "items[0].harga",
      "message": "Harga item harus lebih dari 0"
    }
  ]
}
```
*(Field `errors` bersifat opsional, dipakai khusus untuk error validasi field form.)*

**Response Error — Server Error (`5xx`):**
```json
{
  "status": "error",
  "code": "AI_SERVICE_UNAVAILABLE",
  "message": "Layanan AI sedang tidak tersedia, silakan gunakan pencatatan manual"
}
```

### Kode Status HTTP

| HTTP Status | `status` | Keterangan |
| :---: | :--- | :--- |
| `200` | `success` | Request berhasil (`GET`, update, aksi sukses). |
| `201` | `success` | Resource baru berhasil dibuat (`POST` transaksi/ulasan/register). |
| `400` | `fail` | Request tidak valid (validasi input gagal, format salah, rentang tanggal terbalik). |
| `401` | `fail` | Tidak terautentikasi (token tidak ada, salah, atau kedaluwarsa). |
| `403` | `fail` | Tidak memiliki izin akses (*authorization* / role tidak sesuai). |
| `404` | `fail` | Resource atau ID tidak ditemukan (`menuId`, `actionId`, `idUlasan`). |
| `409` | `fail` | Konflik state/data (email sudah terdaftar, atau `actionId` chat sudah pernah diproses). |
| `500` | `error` | Kesalahan tak terduga di sisi server. |
| `503` | `error` | Layanan AI tidak dapat dijangkau atau model belum siap. |

---

## 3. Ringkasan Seluruh Endpoint

| Service | Method | Endpoint | Auth | Fitur / Halaman Frontend |
| :--- | :---: | :--- | :--- | :--- |
| Backend | `GET` | `/api/health` | Publik | Health check sistem |
| Backend | `POST` | `/api/auth/register` | Publik | Registrasi akun |
| Backend | `POST` | `/api/auth/login` | Publik | Login pengguna |
| Backend | `POST` | `/api/auth/refresh` | Refresh Token | Perbarui `accessToken` |
| Backend | `POST` | `/api/auth/logout` | Bearer Token | Logout (`Navigation`) |
| Backend | `GET` | `/api/auth/me` | Bearer Token | Profil user & inisial (`Navigation`, `Dashboard`) |
| Backend | `GET` | `/api/menus` | Bearer Token | `Catatan` → Tab Pemasukan (`MenuItems`, `Search`) |
| Backend | `POST` | `/api/penjualan` | Bearer Token | `Catatan` → Tab Pemasukan (`Basket`) |
| Backend | `POST` | `/api/pengeluaran` | Bearer Token | `Catatan` → Tab Pengeluaran (`ExpenseForm`) |
| Backend | `GET` | `/api/dashboard` | Bearer Token | `Dashboard` (`Balance`, Grafik Adaptif, `Top 5 Terlaris`, `Transaksi Terbaru`, `Sentimen Ulasan`) |
| Backend | `GET` | `/api/riwayat` | Bearer Token | `Riwayat` (`Balance`, `Transaksi`, filter periode & jenis) |
| Backend | `GET` | `/api/ulasan` | Bearer Token | `Ulasan` (daftar ulasan, filter sentimen/sumber, ringkasan) |
| Backend | `POST` | `/api/ulasan` | Bearer Token | `Ulasan` (tambah ulasan + analisis sentimen otomatis) |
| Backend | `DELETE` | `/api/ulasan/:id` | Bearer Token (`owner`) | `Ulasan` (hapus ulasan) |
| Backend | `GET` | `/api/chat/history` | Bearer Token | `ChatBot` (muat riwayat chat & status konfirmasi) |
| Backend | `POST` | `/api/chat` | Bearer Token | `ChatBot` (kirim pesan → klasifikasi, ekstraksi/rekap, atau draft konfirmasi) |
| Backend | `POST` | `/api/chat/confirm` | Bearer Token | `ChatBot` (`ChatConfirmation`: setujui / batalkan draft transaksi) |
| AI Service | `GET` | `/health` | Internal | Health check FastAPI & kesiapan model |
| AI Service | `POST` | `/classify` | Internal | Klasifikasi 4 intent (`pemasukan`, `pengeluaran`, `rekap`, `di_luar_konteks`) |
| AI Service | `POST` | `/extract` | Internal | Ekstraksi item/nominal transaksi & parameter query rekap |
| AI Service | `POST` | `/sentiment` | Internal | Analisis sentimen ulasan (`positif`, `netral`, `negatif`) |

---

## 4. Arsitektur & Alur Kerja AI Chat

Sistem AI Chat membedakan **3 jenis respon (`responseType`)** berdasarkan intent hasil klasifikasi AI:

1. **`confirmation`** *(Mutasi: `pemasukan` atau `pengeluaran` yang jelas & lengkap)*
   - Backend **tidak** langsung menyimpan transaksi ke tabel `penjualan`/`pengeluaran`.
   - Backend menyimpan draft ke `chat_logs` dengan `action_id` unik dan `status_konfirmasi = 'pending'`, lalu mengembalikan object `confirmation` yang cocok langsung dengan komponen `ChatConfirmation.jsx`.
   - Transaksi baru ditulis ke database setelah pengguna menekan **Konfirmasi** (`POST /api/chat/confirm` dengan `decision: "approved"`). Jika menekan **Batal** (`decision: "rejected"`), status diubah menjadi `rejected` tanpa menyentuh tabel keuangan.
2. **`reply`** *(Read-only: `rekap` atau `di_luar_konteks`)*
   - Untuk `rekap`: AI mengekstrak parameter periode & metrik (`POST /extract`), lalu **Backend mengambil angka aktual langsung dari PostgreSQL** (AI tidak mengarang angka) dan menyusun jawaban teks `reply` (format paragraf & bullet `- ` yang dirender oleh `AssistantText.jsx`).
   - Tidak memerlukan kartu konfirmasi (`confirmation: null`).
3. **`clarification`** *(Ambigu: `confidence < 0.65` atau data tidak lengkap, mis. `"ayam 50rb"` tanpa konteks jual/beli atau tanpa nominal)*
   - Backend tidak membuat draft transaksi yang berisiko salah; asisten meminta klarifikasi dan dapat menyertakan opsi `suggestions` agar pengguna mudah melengkapi perintah.

```mermaid
sequenceDiagram
    actor User as Pak Tommy (Client)
    participant BE as Backend (/api/chat)
    participant AI as AI Service (:8000)
    participant DB as PostgreSQL

    User->>BE: POST /api/chat { text, tanggal }
    BE->>AI: POST /classify { text }
    AI-->>BE: { intent, confidence, perlu_konfirmasi }

    alt intent = di_luar_konteks
        BE->>DB: INSERT chat_logs (status='none')
        BE-->>User: responseType="reply" (penolakan sopan)
    else perlu_konfirmasi = true (confidence < 0.65)
        BE->>DB: INSERT chat_logs (status='none')
        BE-->>User: responseType="clarification" + suggestions
    else intent = rekap (Read-Only)
        BE->>AI: POST /extract { text, intent:"rekap", referenceDate }
        AI-->>BE: { period, startDate, endDate, metric }
        BE->>DB: Query penjualan / pengeluaran / topMenus
        DB-->>BE: Data rekap aktual
        BE->>DB: INSERT chat_logs (status='none')
        BE-->>User: responseType="reply" + reply terformat + dataSnapshot
    else intent = pemasukan / pengeluaran (Mutasi)
        BE->>DB: Ambil katalog menus (jika pemasukan)
        BE->>AI: POST /extract { text, intent, referenceDate, menus }
        AI-->>BE: { tanggal, items[], total, needsClarification }
        alt needsClarification = true / item tidak valid
            BE->>DB: INSERT chat_logs (status='none')
            BE-->>User: responseType="clarification" (minta detail lengkap)
        else Draft valid
            BE->>DB: INSERT chat_logs (action_id, draft_payload, status='pending')
            BE-->>User: responseType="confirmation" + confirmation{ actionId, title, description, summary, status:"pending", draft }
            User->>BE: POST /api/chat/confirm { actionId, decision: "approved"|"rejected" }
            alt decision = approved
                BE->>DB: BEGIN -> INSERT penjualan/pengeluaran (sumber_data='chat') -> UPDATE chat_logs ('approved') -> COMMIT
                BE-->>User: 201 Created { status:"approved", mutated:true, reply, transaction }
            else decision = rejected
                BE->>DB: UPDATE chat_logs (status='rejected')
                BE-->>User: 200 OK { status:"rejected", mutated:false, reply }
            end
        end
    end
```

---

## 5. Spesifikasi Backend API (`http://localhost:3000/api`)

---

### 5.1 Health Check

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
    "timestamp": "2026-12-03T05:20:00.000Z"
  }
}
```

---

### 5.2 Autentikasi & Otorisasi

Seluruh endpoint mulai dari **5.3 sampai 5.9** bersifat **terproteksi** dan wajib menyertakan `Authorization: Bearer <accessToken>`.

- **`owner`** *(default pemilik warung)*: akses penuh ke seluruh fitur (`menus`, `penjualan`, `pengeluaran`, `dashboard`, `riwayat`, `ulasan`, `chat`).
- **`staff`** *(opsional kasir)*: akses `menus`, catat `penjualan` & `pengeluaran`, lihat `riwayat`, dan `chat` pencatatan; tidak diizinkan menghapus ulasan (`DELETE /api/ulasan/:id`).

#### `POST /api/auth/register`

**Request Body:**
```json
{
  "nama": "Pak Tommy",
  "email": "tommy@agentris.id",
  "password": "Password123"
}
```

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `nama` | `string` | Ya | Non-kosong, 2–100 karakter. |
| `email` | `string` | Ya | Format email valid, otomatis lowercase, unik. |
| `password` | `string` | Ya | 8–100 karakter. |

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "Registrasi berhasil",
  "data": {
    "user": {
      "id": "USR-001",
      "nama": "Pak Tommy",
      "initials": "PT",
      "email": "tommy@agentris.id",
      "role": "owner",
      "createdAt": "2026-12-01T01:55:00.000Z"
    }
  }
}
```

**Response Gagal:** `400 Bad Request` (validasi gagal) atau `409 Conflict` (`"Email sudah terdaftar"`).

---

#### `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "tommy@agentris.id",
  "password": "Password123"
}
```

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
      "initials": "PT",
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

---

#### `POST /api/auth/logout` *(Bearer Token)*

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
Dipakai saat aplikasi dimuat untuk validasi sesi, menampilkan sapaan (`Halo, {nama}` di `Dashboard`), dan inisial profil di `Navigation`.

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Profil berhasil diambil",
  "data": {
    "id": "USR-001",
    "nama": "Pak Tommy",
    "initials": "PT",
    "email": "tommy@agentris.id",
    "role": "owner"
  }
}
```

---

### 5.3 Daftar Menu (`Catatan` → Pemasukan) *(Bearer Token)*

#### `GET /api/menus`
Mengambil daftar menu warung untuk `IncomeSection`, `MenuItems`, `Menu`, dan `Search`.

**Query Parameters:**

| Parameter | Tipe | Wajib | Default | Keterangan |
| :--- | :--- | :---: | :--- | :--- |
| `search` | `string` | Tidak | `""` | Filter nama menu (case-insensitive, substring). |
| `kategori` | `string` | Tidak | `""` | Filter kategori (`Soto`, `Penyetan`, `Nasi Goreng`, `Minuman`, `Donat`). |
| `aktif` | `boolean` | Tidak | `true` | Jika `true`, hanya mengembalikan menu aktif. |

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
      "id": "M012",
      "name": "Teh Es",
      "kategori": "Minuman",
      "price": 3000,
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

### 5.4 Catat Penjualan / Pemasukan (`Catatan` → Pemasukan) *(Bearer Token)*

#### `POST /api/penjualan`
Menyimpan 1 nota penjualan dari `IncomeSection` & `Basket`. Backend otomatis menetapkan `sumberData = "aplikasi"`, mengambil `name` dan `price` resmi dari tabel `menus`, lalu menghitung `subtotal` dan `totalTransaksi`.

**Request Body:**
```json
{
  "tanggal": "2026-12-03",
  "namaPembeli": "Umum",
  "items": [
    { "menuId": "M001", "quantity": 2 },
    { "menuId": "M012", "quantity": 2 }
  ]
}
```

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `tanggal` | `string` | Ya | Format `YYYY-MM-DD` valid. |
| `namaPembeli` | `string` | Tidak | Default `"Umum"`, maks. 100 karakter. |
| `items` | `array` | Ya | Minimal 1 elemen. |
| `items[].menuId` | `string` | Ya | Harus ada di tabel `menus` (dan `aktif = true`). |
| `items[].quantity` | `integer` | Ya | Minimal `1`. |

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "Pesanan berhasil disimpan",
  "data": {
    "idTransaksi": "PJ-01149",
    "tanggal": "2026-12-03",
    "jam": "12:20",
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
    "createdAt": "2026-12-03T05:20:00.000Z"
  }
}
```

**Response Gagal:** `400 Bad Request` (`"Minimal 1 item menu harus dipilih"`) atau `404 Not Found` (`"Menu dengan ID 'M999' tidak ditemukan"`).

---

### 5.5 Catat Pengeluaran (`Catatan` → Pengeluaran) *(Bearer Token)*

#### `POST /api/pengeluaran`
Menyimpan satu atau beberapa item pengeluaran dari `ExpenseForm` (`useExpenseForm`). Field `keterangan` sudah dihapus dari UI form sehingga tidak lagi dikirim Frontend (kolom `keterangan` di DB diisi `NULL`). Backend otomatis menetapkan `sumberData = "aplikasi"` dan membuat `batchId` bila lebih dari 1 item.

**Request Body:**
```json
{
  "tanggal": "2026-12-03",
  "items": [
    { "item": "Ayam 2 kilo", "harga": 74000 },
    { "item": "Bumbu racik", "harga": 15000 },
    { "item": "Parkir", "harga": 2000 }
  ]
}
```

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `tanggal` | `string` | Ya | Format `YYYY-MM-DD` valid. |
| `items` | `array` | Ya | Minimal 1 elemen. |
| `items[].item` | `string` | Ya | Non-kosong setelah trim, 1–150 karakter. |
| `items[].harga` | `integer` | Ya | Bilangan bulat, minimal `1`. |

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "Pengeluaran berhasil disimpan",
  "data": {
    "batchId": "BATCH-20261203-001",
    "tanggal": "2026-12-03",
    "jam": "08:15",
    "sumberData": "aplikasi",
    "totalItem": 3,
    "totalBelanja": 91000,
    "records": [
      {
        "noPengeluaran": "PG-00458",
        "tanggal": "2026-12-03",
        "jam": "08:15",
        "item": "Ayam 2 kilo",
        "harga": 74000,
        "createdAt": "2026-12-03T01:15:00.000Z"
      },
      {
        "noPengeluaran": "PG-00459",
        "tanggal": "2026-12-03",
        "jam": "08:15",
        "item": "Bumbu racik",
        "harga": 15000,
        "createdAt": "2026-12-03T01:15:00.000Z"
      },
      {
        "noPengeluaran": "PG-00460",
        "tanggal": "2026-12-03",
        "jam": "08:15",
        "item": "Parkir",
        "harga": 2000,
        "createdAt": "2026-12-03T01:15:00.000Z"
      }
    ]
  }
}
```

---

### 5.6 Dashboard & Rekap Usaha (`Dashboard`, PB-01 s.d. PB-05) *(Bearer Token)*

#### `GET /api/dashboard`
Menggantikan `/api/rekap?bulan=...` yang sebelumnya terbatas per bulan saja. Endpoint ini menyediakan seluruh data yang dibutuhkan halaman `Dashboard` (`useDashboard`) dalam satu panggilan konsisten sesuai dropdown periode aktif.

**Query Parameters:**

| Parameter | Tipe | Wajib | Default | Keterangan |
| :--- | :--- | :---: | :--- | :--- |
| `period` | `string` | Tidak | `"minggu"` | Nilai: `"hari"`, `"minggu"`, `"bulan"`, `"tahun"`, `"custom"`. |
| `startDate` | `string` | Kondisional | — | Format `YYYY-MM-DD`. Wajib jika `period=custom`. |
| `endDate` | `string` | Kondisional | — | Format `YYYY-MM-DD`. Wajib jika `period=custom`. |

**Aturan Grafik Adaptif (`data.chart`):**

| Periode / Rentang | `chart.type` | `chart.granularity` | Sumbu X (`series[].label`) |
| :--- | :---: | :---: | :--- |
| `hari` (atau `custom` 1 hari) | `"bar"` | `"time_slot"` | `Pagi`, `Siang`, `Sore`, `Malam` |
| `minggu` (atau `custom` 2–14 hari) | `"bar"` | `"day"` | Nama hari (`Sen`–`Min`) atau tanggal singkat (`1 Des`) |
| `bulan` (atau `custom` 15–62 hari) | `"area"` | `"day"` | Tanggal singkat (`4 Nov`, ..., `3 Des`) |
| `tahun` (atau `custom` > 62 hari) | `"bar"` | `"month"` | Nama bulan (`Jan`–`Des`) |

**Contoh Request:**
```http
GET /api/dashboard?period=minggu
```

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Ringkasan dashboard berhasil diambil",
  "data": {
    "filter": {
      "period": "minggu",
      "startDate": "2026-11-27",
      "endDate": "2026-12-03"
    },
    "balance": {
      "pemasukan": 3180000,
      "pengeluaran": 1119000,
      "selisih": 2061000
    },
    "chart": {
      "type": "bar",
      "granularity": "day",
      "series": [
        {
          "key": "2026-11-27",
          "label": "Jum",
          "fullDate": "Jumat, 27 Nov 2026",
          "pemasukan": 483000,
          "pengeluaran": 240000
        },
        {
          "key": "2026-12-03",
          "label": "Kam",
          "fullDate": "Kamis, 3 Des 2026",
          "pemasukan": 791000,
          "pengeluaran": 224000
        }
      ]
    },
    "topMenus": [
      { "rank": 1, "menuId": "M001", "name": "Soto Ayam", "sold": 86, "revenue": 860000 },
      { "rank": 2, "menuId": "M012", "name": "Teh Es", "sold": 79, "revenue": 237000 },
      { "rank": 3, "menuId": "M008", "name": "Ayam Sambal", "sold": 32, "revenue": 544000 },
      { "rank": 4, "menuId": "M003", "name": "Soto Sapi", "sold": 39, "revenue": 546000 },
      { "rank": 5, "menuId": "M009", "name": "Pecel Lele", "sold": 32, "revenue": 416000 }
    ],
    "recentTransactions": [
      {
        "id": "PJ-01149-01",
        "transaksiId": "PJ-01149",
        "tanggal": "2026-12-03",
        "jam": "20:10",
        "namaItem": "Teh Es",
        "jumlah": 12,
        "totalHarga": 36000,
        "tipe": "pemasukan"
      },
      {
        "id": "PG-00461",
        "transaksiId": "PG-00461",
        "tanggal": "2026-12-03",
        "jam": "15:40",
        "namaItem": "Gas LPG 3 kg",
        "jumlah": 1,
        "totalHarga": 22000,
        "tipe": "pengeluaran"
      }
    ],
    "sentiment": {
      "total": 8,
      "positif": 5,
      "negatif": 2,
      "netral": 1,
      "positifPct": 63,
      "negatifPct": 25,
      "netralPct": 12
    }
  }
}
```

---

### 5.7 Riwayat Transaksi (`Riwayat`) *(Bearer Token)*

#### `GET /api/riwayat`
Menyediakan data `Balance` dan daftar transaksi gabungan (`penjualan_detail` + `pengeluaran`) untuk halaman `Riwayat` (`useRiwayat`). Panel `Terlaris` telah dipindah ke Dashboard sehingga `topMenus` tidak lagi dikembalikan di endpoint ini.

**Query Parameters:**

| Parameter | Tipe | Wajib | Default | Keterangan |
| :--- | :--- | :---: | :--- | :--- |
| `period` | `string` | Tidak | `"bulan"` | Nilai: `"hari"`, `"minggu"`, `"bulan"`, `"tahun"`, `"custom"`. |
| `startDate` | `string` | Kondisional | — | Format `YYYY-MM-DD`. Wajib jika `period=custom`. |
| `endDate` | `string` | Kondisional | — | Format `YYYY-MM-DD`. Wajib jika `period=custom`. |
| `type` | `string` | Tidak | `"semua"` | Filter daftar transaksi: `"semua"`, `"pemasukan"`, `"pengeluaran"`. |
| `page` | `integer` | Tidak | `1` | Halaman pagination. |
| `limit` | `integer` | Tidak | `50` | Jumlah baris per halaman (maks. `200`). |

> **Catatan Perhitungan:** `balance` selalu dihitung berdasarkan rentang `period` secara utuh, sementara parameter `type` hanya menyaring array `transactions`.

**Contoh Request:**
```http
GET /api/riwayat?period=bulan&type=semua&page=1&limit=50
```

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Riwayat transaksi berhasil diambil",
  "data": {
    "filter": {
      "period": "bulan",
      "startDate": "2026-11-04",
      "endDate": "2026-12-03",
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
        "tanggal": "2026-12-03",
        "jam": "12:20",
        "namaItem": "Soto Ayam",
        "jumlah": 3,
        "totalHarga": 30000,
        "tipe": "pemasukan"
      },
      {
        "id": "PG-00457",
        "transaksiId": "PG-00457",
        "tanggal": "2026-12-03",
        "jam": "07:20",
        "namaItem": "Ayam 4 kg",
        "jumlah": 1,
        "totalHarga": 148000,
        "tipe": "pengeluaran"
      }
    ]
  },
  "meta": {
    "page": 1,
    "limit": 50,
    "total": 142,
    "totalPages": 3
  }
}
```

---

### 5.8 Ulasan Pelanggan & Sentimen (`Ulasan`) *(Bearer Token)*

Endpoint ini melengkapi fitur halaman `/ulasan` serta mengisi tabel `ulasan` yang juga dipakai oleh kartu `ReviewSentiment` di Dashboard.

#### `GET /api/ulasan`
Mengambil ringkasan sentimen dan daftar ulasan pelanggan dengan filter periode, sentimen, sumber, dan pencarian.

**Query Parameters:**

| Parameter | Tipe | Wajib | Default | Keterangan |
| :--- | :--- | :---: | :--- | :--- |
| `period` | `string` | Tidak | `"bulan"` | Nilai: `"hari"`, `"minggu"`, `"bulan"`, `"tahun"`, `"custom"`, `"semua"`. |
| `startDate` | `string` | Kondisional | — | Wajib jika `period=custom`. |
| `endDate` | `string` | Kondisional | — | Wajib jika `period=custom`. |
| `sentimen` | `string` | Tidak | `"semua"` | Nilai: `"semua"`, `"positif"`, `"netral"`, `"negatif"`. |
| `sumber` | `string` | Tidak | `"semua"` | Nilai: `"semua"`, `"google_maps"`, `"gofood"`, `"shopeefood"`, `"manual"`. |
| `search` | `string` | Tidak | `""` | Pencarian substring pada `isiUlasan` atau `namaPelanggan`. |
| `page` | `integer` | Tidak | `1` | Halaman pagination. |
| `limit` | `integer` | Tidak | `20` | Maks. `100`. |

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Daftar ulasan berhasil diambil",
  "data": {
    "summary": {
      "total": 12,
      "positif": 8,
      "netral": 1,
      "negatif": 3,
      "positifPct": 67,
      "netralPct": 8,
      "negatifPct": 25,
      "averageRating": 4.2
    },
    "reviews": [
      {
        "id": "REV-001",
        "sumber": "google_maps",
        "namaPelanggan": "Budi Santoso",
        "rating": 5,
        "isiUlasan": "Soto ayamnya gurih dan porsinya pas, pelayanan ramah banget.",
        "sentimen": "positif",
        "confidence": 0.94,
        "tanggal": "2026-12-03"
      }
    ]
  },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 12,
    "totalPages": 1
  }
}
```

---

#### `POST /api/ulasan`
Menambahkan satu atau beberapa ulasan baru. Backend meneruskan teks ulasan ke AI Service (`POST /sentiment`) untuk melabeli `sentimen` dan `confidence` secara otomatis sebelum disimpan ke PostgreSQL.

**Request Body:**
```json
{
  "reviews": [
    {
      "sumber": "google_maps",
      "namaPelanggan": "Budi Santoso",
      "rating": 5,
      "isiUlasan": "Soto ayamnya gurih dan porsinya pas.",
      "tanggal": "2026-12-03"
    }
  ]
}
```

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `reviews` | `array` | Ya | Minimal 1, maks. 50 ulasan per request. |
| `reviews[].sumber` | `string` | Tidak | Default `"manual"`; nilai: `"google_maps"`, `"gofood"`, `"shopeefood"`, `"manual"`. |
| `reviews[].namaPelanggan` | `string` | Tidak | Opsional (boleh `null`), maks. 100 karakter. |
| `reviews[].rating` | `integer` | Tidak | Opsional, bilangan bulat `1`–`5`. |
| `reviews[].isiUlasan` | `string` | Ya | Non-kosong, 3–1000 karakter. |
| `reviews[].tanggal` | `string` | Tidak | Default tanggal hari ini (`YYYY-MM-DD`). |

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "1 ulasan berhasil disimpan dan dianalisis",
  "data": {
    "saved": [
      {
        "id": "REV-013",
        "sumber": "google_maps",
        "namaPelanggan": "Budi Santoso",
        "rating": 5,
        "isiUlasan": "Soto ayamnya gurih dan porsinya pas.",
        "sentimen": "positif",
        "confidence": 0.94,
        "tanggal": "2026-12-03"
      }
    ]
  }
}
```

---

#### `DELETE /api/ulasan/:id` *(Bearer Token — khusus role `owner`)*

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Ulasan berhasil dihapus"
}
```

---

### 5.9 Agent Chat Orchestrator (`ChatBot`) *(Bearer Token)*

#### `GET /api/chat/history`
Memuat riwayat percakapan pengguna yang tersimpan di `chat_logs` (termasuk status kartu konfirmasi `pending` / `approved` / `rejected`) agar chat tetap utuh saat halaman dimuat ulang.

**Query Parameters:** `limit` (default `30`, maks. `100`).

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Riwayat chat berhasil diambil",
  "data": {
    "messages": [
      {
        "id": "msg-101-user",
        "role": "user",
        "content": "Terjual 3 soto ayam & 2 teh es",
        "createdAt": "2026-12-03T05:10:00.000Z"
      },
      {
        "id": "msg-101-assistant",
        "role": "assistant",
        "responseType": "confirmation",
        "intent": "pemasukan",
        "content": "Sebelum dicatat, mohon konfirmasi detail pemasukan berikut:",
        "confirmation": {
          "actionId": "ACT-00124",
          "intent": "pemasukan",
          "title": "Tambah catatan pemasukan?",
          "description": "3x Soto Ayam (Rp30.000), 2x Teh Es (Rp6.000) • Total Rp36.000",
          "summary": "Catatan pemasukan (Rp36.000)",
          "status": "approved",
          "draft": {
            "tanggal": "2026-12-03",
            "items": [
              { "menuId": "M001", "name": "Soto Ayam", "quantity": 3, "unitPrice": 10000, "subtotal": 30000 },
              { "menuId": "M012", "name": "Teh Es", "quantity": 2, "unitPrice": 3000, "subtotal": 6000 }
            ],
            "total": 36000
          }
        },
        "createdAt": "2026-12-03T05:10:01.000Z"
      }
    ]
  }
}
```

---

#### `POST /api/chat`
Mengirim pesan bahasa alami ke asisten Agentris. Format response selalu menggunakan `responseType` (`"confirmation"` | `"reply"` | `"clarification"`) agar Frontend (`useChatBot.js`) cukup mengecek satu field untuk menentukan cara render.

**Request Body:**
```json
{
  "text": "Terjual 3 soto ayam & 2 teh es",
  "tanggal": "2026-12-03"
}
```

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `text` | `string` | Ya | 1–500 karakter, tidak boleh hanya spasi. |
| `tanggal` | `string` | Tidak | Tanggal acuan `YYYY-MM-DD`, default hari ini (WIB). |

##### Skenario 1 — Perintah Mutasi Memerlukan Konfirmasi (`responseType: "confirmation"`)
Contoh untuk `pemasukan`:
```json
{
  "status": "success",
  "message": "Draft transaksi siap dikonfirmasi",
  "data": {
    "messageId": "msg-102-assistant",
    "responseType": "confirmation",
    "intent": "pemasukan",
    "confidence": 0.93,
    "reply": "Sebelum dicatat, mohon konfirmasi detail pemasukan berikut:",
    "confirmation": {
      "actionId": "ACT-00125",
      "intent": "pemasukan",
      "title": "Tambah catatan pemasukan?",
      "description": "3x Soto Ayam (Rp30.000), 2x Teh Es (Rp6.000) • Total Rp36.000",
      "summary": "Catatan pemasukan (Rp36.000)",
      "status": "pending",
      "draft": {
        "tanggal": "2026-12-03",
        "namaPembeli": "Umum",
        "items": [
          { "menuId": "M001", "name": "Soto Ayam", "quantity": 3, "unitPrice": 10000, "subtotal": 30000 },
          { "menuId": "M012", "name": "Teh Es", "quantity": 2, "unitPrice": 3000, "subtotal": 6000 }
        ],
        "total": 36000
      }
    },
    "suggestions": []
  }
}
```

Contoh untuk `pengeluaran` (`"Belanja ayam 2 kg 74rb"`):
```json
{
  "status": "success",
  "message": "Draft transaksi siap dikonfirmasi",
  "data": {
    "messageId": "msg-103-assistant",
    "responseType": "confirmation",
    "intent": "pengeluaran",
    "confidence": 0.91,
    "reply": "Sebelum dicatat, mohon konfirmasi detail pengeluaran berikut:",
    "confirmation": {
      "actionId": "ACT-00126",
      "intent": "pengeluaran",
      "title": "Tambah catatan pengeluaran?",
      "description": "Ayam 2 kg • Rp74.000 (2026-12-03)",
      "summary": "Catatan pengeluaran Ayam 2 kg (Rp74.000)",
      "status": "pending",
      "draft": {
        "tanggal": "2026-12-03",
        "items": [
          { "item": "Ayam 2 kg", "harga": 74000 }
        ],
        "total": 74000
      }
    },
    "suggestions": []
  }
}
```

##### Skenario 2 — Permintaan Ringkasan / Read-Only (`responseType: "reply"`, `intent: "rekap"`)
Contoh untuk `"Rekap pemasukan hari ini"`:
```json
{
  "status": "success",
  "message": "Ringkasan berhasil diambil",
  "data": {
    "messageId": "msg-104-assistant",
    "responseType": "reply",
    "intent": "rekap",
    "confidence": 0.95,
    "reply": "Ringkasan hari ini (3 Des 2026):\n\n- Total pemasukan: Rp791.000\n- Total pengeluaran: Rp224.000\n- Untung kotor: Rp567.000",
    "confirmation": null,
    "dataSnapshot": {
      "period": "hari",
      "startDate": "2026-12-03",
      "endDate": "2026-12-03",
      "metric": "ringkasan",
      "balance": {
        "pemasukan": 791000,
        "pengeluaran": 224000,
        "selisih": 567000
      }
    },
    "suggestions": []
  }
}
```

##### Skenario 3 — Ambigu / Confidence Rendah / Item Tidak Lengkap (`responseType: "clarification"`)
Contoh untuk `"ayam 50rb"` (`confidence < 0.65`):
```json
{
  "status": "success",
  "message": "Pesan memerlukan klarifikasi",
  "data": {
    "messageId": "msg-105-assistant",
    "responseType": "clarification",
    "intent": "pengeluaran",
    "confidence": 0.54,
    "reply": "Saya kurang yakin apakah \"ayam 50rb\" adalah pemasukan penjualan atau pengeluaran belanja. Bisa diperjelas maksudnya?",
    "confirmation": null,
    "suggestions": [
      "Belanja ayam 50rb",
      "Terjual ayam sambal 3 porsi"
    ]
  }
}
```

##### Skenario 4 — Di Luar Konteks (`responseType: "reply"`, `intent: "di_luar_konteks"`)
```json
{
  "status": "success",
  "message": "Pesan di luar konteks warung",
  "data": {
    "messageId": "msg-106-assistant",
    "responseType": "reply",
    "intent": "di_luar_konteks",
    "confidence": 0.96,
    "reply": "Maaf, saya hanya bisa membantu mencatat pemasukan, pengeluaran, dan melihat rekap warung.",
    "confirmation": null,
    "suggestions": []
  }
}
```

**Response Error `503 Service Unavailable`:**
```json
{
  "status": "error",
  "code": "AI_SERVICE_UNAVAILABLE",
  "message": "Layanan AI sedang tidak tersedia, silakan gunakan pencatatan manual"
}
```

---

#### `POST /api/chat/confirm`
Memproses keputusan pengguna (`approved` atau `rejected`) pada kartu `ChatConfirmation` menggunakan `actionId` yang sebelumnya diterbitkan oleh `POST /api/chat`.

> **Keamanan & Idempotensi:** Frontend tidak perlu mengirim ulang daftar item/harga mentah. Backend membaca `draft_payload` resmi dari `chat_logs` berdasarkan `actionId` milik `userId` yang sedang login, memastikan status masih `"pending"` (jika sudah diproses, kembalikan `409 Conflict`), lalu mengeksekusi dalam SQL Transaction.

**Request Body:**
```json
{
  "actionId": "ACT-00125",
  "decision": "approved"
}
```

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `actionId` | `string` | Ya | ID konfirmasi dari response `POST /api/chat`. |
| `decision` | `string` | Ya | Nilai valid: `"approved"` atau `"rejected"`. |

**Response `201 Created` (`decision: "approved"`):**
```json
{
  "status": "success",
  "message": "Transaksi dari chat berhasil disimpan",
  "data": {
    "actionId": "ACT-00125",
    "status": "approved",
    "mutated": true,
    "reply": "Pemasukan berhasil dicatat untuk 3 Des 2026:\n\n- 3x Soto Ayam (Rp30.000)\n- 2x Teh Es (Rp6.000)\n\nTotal pemasukan: Rp36.000.",
    "transaction": {
      "intent": "pemasukan",
      "refId": "PJ-01150",
      "tanggal": "2026-12-03",
      "total": 36000
    }
  }
}
```

**Response `200 OK` (`decision: "rejected"`):**
```json
{
  "status": "success",
  "message": "Pencatatan dibatalkan",
  "data": {
    "actionId": "ACT-00125",
    "status": "rejected",
    "mutated": false,
    "reply": "Baik, pencatatan pemasukan dibatalkan.",
    "transaction": null
  }
}
```

**Response Gagal `409 Conflict` (sudah pernah dikonfirmasi / dibatalkan):**
```json
{
  "status": "fail",
  "message": "Konfirmasi transaksi ini sudah pernah diproses sebelumnya"
}
```

---

## 6. Spesifikasi AI Service (`http://localhost:8000`)

Kontrak internal antara **Backend (`apps/server`)** dan **AI Service (`apps/ai-service`)**.

> **Sinkronisasi dengan Implementasi Aktual `apps/ai-service/app/main.py`:**
> Endpoint `/health` dan `/classify` di bawah ini mengikuti format **aktual yang sudah berjalan** di FastAPI (`apps/ai-service/app/schemas.py`). Backend (`apps/server`) bertugas menormalisasi response AI Service (`snake_case` → `camelCase` dan HTTP `422` → `400`/`503`) sebelum dikirim ke Frontend.

---

### 6.1 Health Check AI *(Sudah Diimplementasikan)*

#### `GET /health`

**Response `200 OK` (aktual `main.py`):**
```json
{
  "status": "ok"
}
```
*(Rekomendasi peningkatan minor di AE: tambahkan `"model_ready": true` dan `"confirm_threshold": 0.65` agar `GET /api/health` di Backend dapat mendeteksi kondisi model belum termuat sebelum request `/classify` masuk.)*

---

### 6.2 Klasifikasi Intent Pesan *(Sudah Diimplementasikan)*

#### `POST /classify`
Mengklasifikasikan teks pesan ke 4 label intent: `pemasukan`, `pengeluaran`, `rekap`, `di_luar_konteks`.

**Request Body:**
```json
{
  "text": "laku soto ayam 3 porsi 30rb"
}
```

| Field | Tipe | Wajib | Aturan |
| :--- | :--- | :---: | :--- |
| `text` | `string` | Ya | Strict string, 1–500 karakter, tidak boleh hanya spasi. |

**Response `200 OK` (aktual `ClassifyResponse` di `schemas.py`):**
```json
{
  "intent": "pemasukan",
  "confidence": 0.924,
  "perlu_konfirmasi": false
}
```

**Response Error (aktual `ErrorResponse` di `main.py`):**
- `422 Unprocessable Entity`:
  ```json
  { "error": { "code": "VALIDATION_ERROR", "message": "text wajib diisi (1–500 karakter)" } }
  ```
- `503 Service Unavailable`:
  ```json
  { "error": { "code": "MODEL_NOT_READY", "message": "Model intent belum siap" } }
  ```
- `500 Internal Server Error`:
  ```json
  { "error": { "code": "INTERNAL_ERROR", "message": "Klasifikasi intent gagal" } }
  ```

---

### 6.3 Ekstraksi Entitas Transaksi & Parameter Rekap *(Tahap Integrasi Berikutnya)*

#### `POST /extract`
Mengekstrak rincian terstruktur dari pesan setelah `intent` diketahui. Untuk `intent: "pemasukan"`, Backend dapat mengirim daftar ringkas `menus` agar AI Service dapat langsung memetakan nama menu tidak baku (mis. *"es teh"* → `M012` `"Teh Es"`).

**Request Body (contoh `pemasukan`):**
```json
{
  "text": "Terjual 3 soto ayam & 2 es teh",
  "intent": "pemasukan",
  "reference_date": "2026-12-03",
  "menus": [
    { "id": "M001", "name": "Soto Ayam", "price": 10000 },
    { "id": "M012", "name": "Teh Es", "price": 3000 }
  ]
}
```

**Response `200 OK` (`intent: "pemasukan"`):**
```json
{
  "intent": "pemasukan",
  "tanggal": "2026-12-03",
  "items": [
    { "menu_id": "M001", "menu_name": "Soto Ayam", "quantity": 3 },
    { "menu_id": "M012", "menu_name": "Teh Es", "quantity": 2 }
  ],
  "needs_clarification": false,
  "clarification_reason": null
}
```

**Response `200 OK` (`intent: "pengeluaran"`):**
```json
{
  "intent": "pengeluaran",
  "tanggal": "2026-12-03",
  "items": [
    { "item": "Ayam 2 kg", "harga": 74000 },
    { "item": "Minyak goreng", "harga": 19000 }
  ],
  "needs_clarification": false,
  "clarification_reason": null
}
```

**Response `200 OK` (`intent: "rekap"`):**
```json
{
  "intent": "rekap",
  "period": "minggu",
  "start_date": "2026-11-27",
  "end_date": "2026-12-03",
  "metric": "top_menu",
  "needs_clarification": false,
  "clarification_reason": null
}
```
*(Nilai `metric` yang didukung: `"ringkasan"`, `"pemasukan"`, `"pengeluaran"`, `"untung_kotor"`, `"top_menu"`, `"sentimen"`.)*

---

### 6.4 Analisis Sentimen Ulasan *(Untuk Halaman `Ulasan` & Kartu Sentimen `Dashboard`)*

#### `POST /sentiment`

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
  "results": [
    { "id": "REV-001", "sentiment": "positif", "confidence": 0.94 },
    { "id": "REV-002", "sentiment": "negatif", "confidence": 0.81 }
  ],
  "summary": {
    "positif": 1,
    "netral": 0,
    "negatif": 1
  }
}
```

---

## 7. Catatan Implementasi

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
- **Sinkronisasi State Frontend setelah `POST /api/chat/confirm`:** Bila `data.mutated === true`, Frontend dapat langsung memicu re-fetch data `Dashboard` / `Riwayat` agar angka saldo, grafik, dan daftar transaksi ter-update tanpa reload manual.
