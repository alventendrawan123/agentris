# Panduan Memulai & Standar Struktur Monorepo — Agentris

Dokumen ini adalah **acuan resmi** struktur folder, batas tanggung jawab antar bagian (**Frontend, Backend, AI Service, Data Science**), standar environment variable, serta langkah setup & alur kerja Git untuk seluruh tim **Agentris**.

> **Penting untuk seluruh anggota tim (termasuk saat memakai AI coding assistant):**
> Sebelum membuat file baru atau mengubah struktur kode, **baca Bagian 1 dan Bagian 3** terlebih dahulu agar logika Frontend, Backend, dan AI tidak bercampur atau ditaruh di folder yang salah.

---

## 1. Peta Struktur Monorepo Resmi (Aktual)

```text
agentris/
├── .gitignore                          # Aturan ignore global (.env, node_modules, .venv, dll.)
├── README.md                           # Ringkasan proyek & laporan hasil Data Science
│
├── docs/                               # Dokumentasi teknis bersama
│   ├── START.md                        # Panduan struktur, aturan layer, setup & Git workflow (dokumen ini)
│   ├── API_CONTRACT.md                 # Kontrak REST API FE ↔ BE ↔ AI Service
│   └── DATABASE_SCHEMA.md              # ERD, DDL, relasi, & standar tabel PostgreSQL
│
├── apps/
│   ├── client/                         # [FS — FRONTEND ONLY] React 19 + Vite 8 + Tailwind CSS v4 + shadcn/ui
│   │   ├── .env.example                # Template variabel env Frontend (salin menjadi .env)
│   │   ├── .gitignore
│   │   ├── components.json             # Konfigurasi shadcn/ui
│   │   ├── package.json
│   │   ├── vite.config.js
│   │   └── src/
│   │       ├── apis/                   # SATU-SATUNYA folder untuk Axios & pemanggilan HTTP ke Backend
│   │       ├── context/                # React Context global (mis. AuthProvider.jsx)
│   │       ├── pages/                  # Halaman route (Dashboard, Catatan, Riwayat, Ulasan, Login, Registration, NotFound)
│   │       ├── components/
│   │       │   ├── auth/               # Komponen form & route guard (ProtectedRoute, GuestRoute, dll.)
│   │       │   ├── catatan/            # Fitur pencatatan (pemasukan/ & pengeluaran/)
│   │       │   ├── chatbot/            # UI Floating ChatBot & ChatConfirmation
│   │       │   ├── common/             # Komponen reusable lintas halaman (Balance, Alert, DateInput, Panel, dll.)
│   │       │   ├── dashboard/          # Grafik Recharts, Terlaris, RecentTransactions, ReviewSentiment
│   │       │   ├── layout/             # Navigation & PageLayout
│   │       │   ├── riwayat/            # Daftar & item riwayat transaksi
│   │       │   └── ui/                 # KHUSUS komponen primitif shadcn/ui
│   │       ├── hooks/                  # Custom React hooks (state & konsumsi fungsi dari src/apis/)
│   │       ├── lib/                    # Utilitas teknis ringan (utils.js / cn, tokenStorage.js)
│   │       ├── utils/                  # Helper murni (date.js, formatRupiah.js, periodFilter.js, validasi form UI)
│   │       ├── App.jsx
│   │       ├── index.css
│   │       └── main.jsx
│   │
│   ├── server/                         # [FS — BACKEND ONLY] Express 5 + Prisma ORM 7 + PostgreSQL + Joi + JWT
│   │   ├── .env.example                # Template variabel env Backend (salin menjadi .env)
│   │   ├── .gitignore
│   │   ├── README.md                   # Panduan teknis khusus Backend
│   │   ├── package.json
│   │   ├── prisma.config.js            # Konfigurasi Prisma CLI & DATABASE_URL_PRISMA
│   │   ├── prisma/
│   │   │   ├── schema.prisma           # Sumber kebenaran model & relasi database (8 tabel)
│   │   │   └── migrations/             # Riwayat migrasi SQL PostgreSQL
│   │   └── src/
│   │       ├── index.js                # Entry point Express (CORS, express.json, mount /api, errorHandler)
│   │       ├── routes/
│   │       │   └── index.js            # SATU-SATUNYA tempat menggabungkan router semua service ke /api
│   │       ├── middlewares/            # auth.js (authenticate, authorize), validate.js (Joi), error.js
│   │       ├── exceptions/             # ClientError, InvariantError (400), AuthenticationError (401), AuthorizationError (403), NotFoundError (404), ConflictError (409)
│   │       ├── utils/                  # prisma.js (singleton PrismaClient), response.js (format JSON standar)
│   │       ├── cache/                  # Modul caching opsional
│   │       └── services/               # SEMUA fitur/domain Backend WAJIB berada di sini (pola 4 lapisan):
│   │           ├── Authentication/     # routes/ | validation/ | controller/ | repositories/
│   │           ├── Menus/              # routes/ | validation/ | controller/ | repositories/
│   │           ├── Catatan/            # routes/ | validation/ | controller/ | repositories/
│   │           ├── Dashboard/          # routes/ | validation/ | controller/ | repositories/
│   │           ├── Ulasan/             # routes/ | validation/ | controller/ | repositories/
│   │           └── ChatBot/            # routes/ | validation/ | controller/ | repositories/
│   │
│   └── ai-service/                     # [AE — AI SERVICE ONLY] Python + FastAPI + scikit-learn
│       ├── app/                        # main.py, preprocessing.py, schemas.py
│       ├── models/                     # intent_config.json (*.joblib / *.pkl dibagikan via Google Drive, di-ignore Git)
│       ├── training/                   # augment.py, train_intent.py
│       ├── README.md                   # Panduan setup, API AI, & evaluasi model
│       └── requirements.txt
│
└── data-science/                       # [DS — DATA & NOTEBOOKS ONLY]
    ├── datasets/                       # raw/, reference/, interim/, processed/, intent/, sentiment/
    ├── notebooks/                      # 01 s.d. 05 (assessment, cleaning, validation, EDA, analisis)
    ├── reports/                        # Ringkasan CSV hasil cleaning & validasi
    ├── README.md
    └── requirements.txt
```

---

## 2. Pembagian Tanggung Jawab per Tim

| Peran Tim | Folder Kerja | Tanggung Jawab Utama |
| :--- | :--- | :--- |
| **FS (Full-Stack)** | `apps/client` & `apps/server` | Antarmuka React/Vite (`client`) dan REST API Express + Prisma + PostgreSQL (`server`). |
| **AE (AI Engineer)** | `apps/ai-service` | Service FastAPI, pipeline preprocessing, model klasifikasi intent & sentimen, serta ekstraksi draft. |
| **DS (Data Science)** | `data-science` | Pembersihan data, validasi dataset, notebook EDA & analisis bisnis, serta dataset latih/uji intent & sentimen. |
| **Semua Tim** | `docs` | Menjaga keselarasan kontrak API, skema database, dan standar struktur proyek. |

---

## 3. Aturan Tegas Arsitektur & Batas Layer

Aturan berikut dibuat agar kode tetap terpisah rapi antara **Client**, **Server**, dan **AI Service**, terutama saat mengembangkan fitur secara paralel atau menggunakan bantuan AI.

### A. Aturan Frontend (`apps/client`)

| Status | Aturan Penempatan & Implementasi |
| :--- | :--- |
| **WAJIB** | Taruh konfigurasi Axios (instance, interceptor token, refresh token) dan fungsi request ke Backend **hanya** di `apps/client/src/apis/` (mis. `axiosClient.js`, `authApi.js`, `menuApi.js`, `catatanApi.js`, `dashboardApi.js`, `ulasanApi.js`, `chatApi.js`). |
| **WAJIB** | Pisahkan halaman (`src/pages/`), komponen UI (`src/components/<domain>/`), state/fetch hook (`src/hooks/`), context global (`src/context/`), dan helper murni (`src/utils/`). |
| **WAJIB** | Gunakan `src/components/ui/` **khusus** untuk komponen primitif `shadcn/ui`. |
| **DILARANG** | **Jangan pernah membuat folder `apps/client/src/services/`!** Penamaan `services/` khusus milik Backend (`apps/server/src/services/`) agar tidak membingungkan antara fungsi client dan backend. |
| **DILARANG** | **Jangan menaruh logika Backend di `apps/client`:** tidak boleh ada `prisma`, koneksi PostgreSQL, signing/verifikasi secret JWT, hashing password (`bcrypt`), atau endpoint Express di dalam `apps/client`. |
| **DILARANG** | **Jangan memanggil `apps/ai-service` (`:8000`) atau API Gemini/DeepSeek secara langsung dari Frontend.** Seluruh permintaan AI wajib melewati Backend (`POST /api/chat`, `POST /api/ulasan`, dll.). |
| **DILARANG** | **Jangan menaruh API key atau secret apa pun di `.env` Frontend** (semua variabel berawalan `VITE_` akan ikut ter-bundle dan terlihat publik di browser). |
| **DILARANG** | **Jangan mengandalkan payload Frontend untuk nilai sensitif** seperti harga menu resmi, kalkulasi `subtotal`/`totalTransaksi` final, atau `sumberData` (`"aplikasi"` vs `"chat"`). Nilai tersebut selalu ditetapkan dan divalidasi di Backend. |

### B. Aturan Backend (`apps/server`)

| Status | Aturan Penempatan & Implementasi |
| :--- | :--- |
| **WAJIB** | Setiap fitur/domain baru **wajib** dibuat di dalam `apps/server/src/services/<NamaDomain>/` (gunakan domain yang sudah disiapkan: `Authentication`, `Menus`, `Catatan`, `Dashboard`, `Ulasan`, `ChatBot`). |
| **WAJIB** | Setiap service di `src/services/<NamaDomain>/` **wajib** mengikuti pola **4 lapisan**: <br>1. `routes/index.js` — definisi endpoint HTTP, pasang middleware `authenticate`, `authorize`, dan `validate(...)` <br>2. `validation/schema.js` — skema validasi input berbasis **Joi** <br>3. `controller/` — alur bisnis, memanggil repository, melempar custom error, dan membalas lewat `utils/response.js` <br>4. `repositories/` — **satu-satunya** tempat menulis query database dengan **Prisma Client** (`src/utils/prisma.js`) |
| **WAJIB** | Daftarkan router dari setiap service ke **satu titik** di `apps/server/src/routes/index.js` (yang di-mount di `/api` oleh `src/index.js`). |
| **WAJIB** | Untuk error 4xx (validasi, auth, not found, conflict), lempar class dari `src/exceptions/` (`InvariantError`, `AuthenticationError`, `AuthorizationError`, `NotFoundError`, `ConflictError`) agar ditangani seragam oleh `src/middlewares/error.js`. |
| **WAJIB** | Gunakan middleware `authenticate` (dan `authorize('owner')` bila perlu) dari `src/middlewares/auth.js` pada seluruh endpoint terproteksi sesuai [API_CONTRACT.md](API_CONTRACT.md). |
| **DILARANG** | **Jangan membuat folder baru di luar konvensi** seperti `src/controllers/`, `src/models/`, atau `src/routers/` di root `apps/server/src/`, dan **jangan** menaruh route/handler fitur (seperti login/register) langsung di `src/index.js` atau di luar `src/services/<NamaDomain>/`. |
| **DILARANG** | **Jangan menulis query `prisma.*` langsung di dalam `controller/` atau `routes/`.** |
| **DILARANG** | **Jangan menulis `res.status(400).json(...)` manual** di controller untuk error standar; gunakan `throw new ...Error(...)`. |

### C. Panduan Cepat Penempatan File Saat Menambah Fitur

Contoh nyata jika mengerjakan fitur **Login & Register (`Authentication`)**:

- **Di Backend (`apps/server`) — seluruhnya di folder `Authentication`:**
  1. `apps/server/src/services/Authentication/validation/schema.js` → Joi schema `registerSchema`, `loginSchema`, `refreshSchema`, `logoutSchema`
  2. `apps/server/src/services/Authentication/repositories/authRepository.js` → query Prisma untuk tabel `User` & `RefreshToken`
  3. `apps/server/src/services/Authentication/controller/authController.js` → logika register, login, refresh, logout, `getMe`
  4. `apps/server/src/services/Authentication/routes/index.js` → `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`
  5. Daftarkan router tersebut di `apps/server/src/routes/index.js` (`router.use(authRoutes)`).

- **Di Frontend (`apps/client`) — hanya UI, state, & pemanggilan HTTP:**
  1. `apps/client/src/apis/axiosClient.js` → instance Axios + interceptor `Authorization: Bearer` & auto-refresh
  2. `apps/client/src/apis/authApi.js` → fungsi `loginRequest`, `registerRequest`, `logoutRequest`, `getProfileRequest` (memanggil `/auth/*`)
  3. `apps/client/src/lib/tokenStorage.js` → simpan/baca token di `localStorage`
  4. `apps/client/src/context/AuthProvider.jsx` & `src/hooks/useAuth.js` → state sesi login React
  5. `apps/client/src/components/auth/*` → komponen form auth, `ProtectedRoute`, `GuestRoute`
  6. `apps/client/src/pages/Login.jsx` & `src/pages/Registration.jsx` → halaman Login & Register

---

## 4. Prasyarat & Standar Environment Variable (`.env`)

### Prasyarat Perangkat
- **Git**
- **Node.js (LTS)** & **npm** — untuk `apps/client` dan `apps/server`
- **PostgreSQL 15+** (lokal atau Neon/Supabase) — untuk `apps/server`
- **Python 3.12+** (disarankan `3.13.x`) & **pip** — untuk `apps/ai-service` dan `data-science`

### Aturan File `.env`
- Seluruh file `.env` dan `.env.*` **sudah di-ignore** di `.gitignore` (root, `client`, `server`, `ai-service`, `data-science`).
- Gunakan file **`.env.example`** yang tersedia sebagai template dengan menyalinnya menjadi `.env` di folder masing-masing. **Jangan pernah melakukan `git add -f .env` atau menyimpan kredensial asli di Git.**

### Standar Nama Variabel `.env` Resmi

| Aplikasi | Variabel | Keterangan / Contoh Nilai |
| :--- | :--- | :--- |
| **`apps/client/.env`** | `VITE_API_BASE_URL` | Base URL Backend API, mis. `http://localhost:3000/api` |
| **`apps/server/.env`** | `HOST` | Host server lokal, mis. `localhost` |
| **`apps/server/.env`** | `PORT` | Port Express server, mis. `3000` |
| **`apps/server/.env`** | `CLIENT_URL` | Origin Frontend untuk CORS, mis. `http://localhost:5173` |
| **`apps/server/.env`** | `AI_SERVICE_URL` | URL internal FastAPI AI Service, mis. `http://localhost:8000` |
| **`apps/server/.env`** | `DATABASE_URL_PRISMA` | Connection string PostgreSQL untuk Prisma ORM 7 |
| **`apps/server/.env`** | `JWT_ACCESS_SECRET` | Secret key untuk access token JWT |
| **`apps/server/.env`** | `JWT_REFRESH_SECRET` | Secret key untuk refresh token JWT |
| **`apps/server/.env`** | `JWT_ACCESS_EXPIRES_IN` | Masa berlaku access token, mis. `1h` |
| **`apps/server/.env`** | `JWT_REFRESH_EXPIRES_IN` | Masa berlaku refresh token, mis. `7d` |
| **`apps/ai-service/.env`** | *(sesuai kebutuhan AE)* | API key LLM (mis. `GEMINI_API`) untuk ekstraksi draft di sisi AI Service |

---

## 5. Langkah Setup & Menjalankan per Bagian

### 1. FS — Frontend (`apps/client`)

```bash
cd apps/client
npm install
```

Salin `.env.example` menjadi `.env`:
```bash
# PowerShell:
Copy-Item .env.example .env
# Bash / macOS / Linux:
cp .env.example .env
```

Jalankan dev server:
```bash
npm run dev
```

Perintah lain yang tersedia:
- `npm run lint` — cek ESLint
- `npm run build` — build produksi Vite

---

### 2. FS — Backend (`apps/server`)

```bash
cd apps/server
npm install
```

Salin `.env.example` menjadi `.env`, lalu isi kredensial PostgreSQL (`DATABASE_URL_PRISMA`) dan secret JWT (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`):
```bash
# PowerShell:
Copy-Item .env.example .env
# Bash / macOS / Linux:
cp .env.example .env
```

Terapkan migrasi database & generate Prisma Client:
```bash
npm run prisma:deploy
npm run prisma:generate
```

Jalankan server:
- Mode development (auto-reload dengan `nodemon`):
  ```bash
  npm run dev
  ```
- Mode normal:
  ```bash
  npm start
  ```

> Dokumentasi lengkap lapisan arsitektur, daftar script, dan alur migrasi Prisma tersedia di [apps/server/README.md](../apps/server/README.md).

---

### 3. AE — AI Service (`apps/ai-service`)

```bash
cd apps/ai-service
python -m venv venv
```

Aktifkan virtual environment:
- **Windows (PowerShell):** `.\venv\Scripts\Activate.ps1`
- **Windows (CMD):** `venv\Scripts\activate.bat`
- **macOS / Linux:** `source venv/bin/activate`

Install dependensi dan jalankan FastAPI:
```bash
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

> Untuk menyiapkan file model `.joblib` / training ulang & detail endpoint Swagger (`/docs`), lihat [apps/ai-service/README.md](../apps/ai-service/README.md).

---

### 4. DS — Data Science (`data-science`)

```bash
cd data-science
python -m venv .venv
```

Aktifkan virtual environment lalu install dependensi:
```bash
pip install -r requirements.txt
```

> Panduan dataset, laporan validasi, dan cara menjalankan notebook `01`–`05` tersedia di [data-science/README.md](../data-science/README.md).

---

## 6. Alur Kerja Git (`git pull`, Branch, & Checklist Sebelum Commit)

### Saat Menarik Pembaruan (`git pull`)
1. **Jika `apps/client/package.json` atau `package-lock.json` berubah:**
   ```bash
   cd apps/client && npm install
   ```
2. **Jika `apps/server/package.json` atau `package-lock.json` berubah:**
   ```bash
   cd apps/server && npm install
   ```
3. **Jika `apps/server/prisma/schema.prisma` atau `apps/server/prisma/migrations/` berubah:**
   ```bash
   cd apps/server
   npm run prisma:deploy
   npm run prisma:generate
   ```
4. **Jika `apps/ai-service/requirements.txt` atau `data-science/requirements.txt` berubah:**
   Aktifkan `venv` masing-masing lalu jalankan `pip install -r requirements.txt`.

### Checklist Wajib Sebelum `git commit` & Pull Request

Pastikan seluruh poin berikut terpenuhi sebelum push/PR:
- [ ] **Tidak ada file rahasia/artefak lokal yang ikut ter-commit** (`node_modules/`, `venv/`, `.venv/`, `__pycache__/`, `dist/`, `.env`, `*.joblib`, `*.pkl`).
- [ ] **Tidak ada folder `apps/client/src/services/`** — seluruh request API di client masuk `apps/client/src/apis/`.
- [ ] **Tidak ada logika backend/DB/AI langsung di `apps/client`** — semua akses DB & AI Service melewati `apps/server`.
- [ ] **Setiap fitur baru di `apps/server` masuk `src/services/<NamaDomain>/`** dengan 4 lapisan (`routes/`, `validation/`, `controller/`, `repositories/`) dan terdaftar di `src/routes/index.js`.
- [ ] **Nama variabel `.env` sesuai standar** di Bagian 4 (`VITE_API_BASE_URL`, `DATABASE_URL_PRISMA`, `JWT_ACCESS_SECRET`, dll.) dan diperbarui di `.env.example` jika ada penambahan variabel baru.
- [ ] **Jika mengubah `prisma/schema.prisma`:** hasil migrasi (`prisma/migrations/`) ikut di-commit dan `DATABASE_SCHEMA.md` diperbarui.
- [ ] **Jika menambah/mengubah endpoint:** `docs/API_CONTRACT.md` ikut diperbarui.
- [ ] **Jika menambah library baru:** `package.json` & `package-lock.json` (FS) atau `requirements.txt` (AE/DS) ikut di-commit.

---

## 7. Peta Dokumentasi Proyek

| Dokumen | Isi & Kegunaan |
| :--- | :--- |
| [docs/START.md](START.md) | Struktur monorepo resmi, aturan batas layer, setup lokal, dan checklist Git. |
| [docs/API_CONTRACT.md](API_CONTRACT.md) | Spesifikasi lengkap endpoint Frontend ↔ Backend ↔ AI Service (`request`, `response`, kode HTTP). |
| [docs/DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) | ERD, DDL PostgreSQL, aturan relasi, pemetaan seed CSV DS, & query rekap. |
| [apps/server/README.md](../apps/server/README.md) | Arsitektur 4 lapisan Backend, daftar script npm/Prisma, dan endpoint aktif. |
| [apps/ai-service/README.md](../apps/ai-service/README.md) | Panduan menjalankan FastAPI, Swagger, training model intent, dan preprocessing. |
| [data-science/README.md](../data-science/README.md) | Ringkasan pertanyaan bisnis (PB-01–PB-05), pembersihan data, dan panduan notebook. |
