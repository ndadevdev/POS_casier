# POS Kasir - Full Stack Point of Sale System

Sistem Point of Sale (POS) kasir lengkap dengan integrasi payment gateway **Xendit**. Mendukung pembayaran Virtual Account, QRIS, E-Wallet, dan Tunai. Dilengkapi dengan virtual printer, dashboard reporting, dan second-screen customer display.

## Fitur

- **Produk Management** - CRUD produk dengan gambar, harga, kategori, dan stok
- **Keranjang Belanja** - Tambah/hapus item, ubah jumlah, auto-hitung total
- **Multiple Payment Methods**
  - Virtual Account (BCA, BNI, Mandiri, BRI, Permata, CIMB, Danamon, BSI)
  - QRIS (semua merchant)
  - E-Wallet (OVO, DANA, ShopeePay, GoPay, LinkAja)
  - Tunai (dengan kalkulasi kembalian otomatis)
- **Virtual Printer** - Thermal printer simulation untuk cetak struk
- **Dashboard** - Statistik penjualan, grafik donut & bar, filter tanggal
- **Second Screen Customer Display** - Popup di monitor kedua untuk menampilkan detail pembayaran (VA/QRIS)
- **Receipt System** - Struk thermal format 58mm/80mm dengan logo, header, footer

## Tech Stack

- **Backend:** Node.js + Express v5
- **Payment Gateway:** Xendit API v3
- **Frontend:** HTML/CSS/JS (vanilla)
- **Storage:** In-memory (orders & produk)
- **Upload:** Multer (gambar produk)

## Setup

### Prerequisites

- Node.js v18+
- npm
- Akun Xendit (sandbox atau production)

### Install

```bash
git clone git@github.com:ndadevdev/POS_casier.git
cd POS_casier
npm install
```

### Konfigurasi

Buat file `.env` di root project:

```env
PORT=3000
BASE_URL=http://localhost:3000
XENDIT_API_KEY=xnd_development_xxxxxx
XENDIT_BASE_URL=https://api.xendit.co
```

> API Key Xendit bisa didapat dari [Xendit Dashboard](https://dashboard.xendit.co/) > Settings > API Keys.
> Untuk sandbox, gunakan key yang diawali `xnd_development_`.

### Run

```bash
# Production
npm start

# Development (auto-reload on file changes)
npm run dev
```

Buka `http://localhost:3000` di browser.

## Halaman

| URL | Keterangan |
|-----|------------|
| `/` | POS / Halaman kasir utama |
| `/dashboard` | Dashboard statistik + management produk |
| `/payment/:orderId` | Halaman pembayaran (dari checkout) |
| `/simulate/:orderId` | Sandbox simulator untuk test webhook |
| `/printer` | Virtual printer (cetak struk) |
| `/api/debug/ping` | Test koneksi API key Xendit |

## API Endpoints

### Produk
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/api/products` | Ambil semua produk |
| `POST` | `/api/products` | Tambah produk |
| `PUT` | `/api/products/:id` | Update produk |
| `DELETE` | `/api/products/:id` | Hapus produk |
| `GET` | `/api/categories` | Ambil semua kategori |

### Upload
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `POST` | `/api/upload` | Upload gambar (max 5MB, jpg/png/gif/webp) |

### Order & Pembayaran
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `POST` | `/api/init-order` | Buat order baru |
| `POST` | `/api/create-payment/:orderId` | Buat pembayaran (VA/QRIS/E-Wallet/Cash) |
| `GET` | `/api/order-status/:orderId` | Cek status order |
| `POST` | `/api/simulate-webhook` | Simulasi webhook dari Xendit |
| `POST` | `/api/webhook` | Webhook callback dari Xendit |

### Dashboard
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/api/dashboard/stats` | Statistik penjualan |
| `GET` | `/api/dashboard/transactions` | Riwayat transaksi |
| `GET` | `/api/dashboard/charts` | Data grafik |

### Settings
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/api/settings` | Ambil settings |
| `POST` | `/api/settings` | Simpan settings |

### Virtual Printer
| Method | Endpoint | Keterangan |
|--------|----------|------------|
| `GET` | `/api/print-queue` | Ambil antrian cetak |
| `POST` | `/api/print-receipt` | Kirim struk ke printer |

## Cara Pakai

### Transaksi Kasir

1. Buka `/` (POS page)
2. Pilih/klik produk yang ingin dibeli (atau cari berdasarkan nama/kategori)
3. Produk masuk ke keranjang di sebelah kanan
4. Atur jumlah item jika perlu
5. Klik **Bayar** untuk checkout
6. Pilih metode pembayaran
7. Selesaikan pembayaran sesuai metode yang dipilih
8. Struk akan otomatis terkirim ke virtual printer

### Test Pembayaran (Sandbox)

1. Buka `/simulate/:orderId` setelah checkout
2. Pilih status pembayaran (COMPLETED/FAILED)
3. Klik **Simulate** untuk mensimulasi webhook dari Xendit
4. Halaman payment akan otomatis update status

### Virtual Printer

1. Buka `/printer`
2. Printer akan otomatis menerima struk dari transaksi
3. Klik **Cetak Ulang** untuk cetak ulang struk terakhir

### Second Screen

1. Buka `/dashboard` > Settings
2. Aktifkan **Second Screen**
3. Pilih monitor yang ingin digunakan
4. Saat pembayaran, popup akan muncul di monitor kedua dengan detail VA/QRIS

### Upload Gambar Produk

1. Buka `/dashboard`
2. Klik **+ Tambah Produk**
3. Upload gambar (drag & drop atau klik, max 5MB)
4. Gambar akan disimpan di folder `uploads/`

## Struktur Project

```
POS_casier/
  server.js          # Backend utama (Express)
  views/
    index.html       # POS / Kasir
    payment.html     # Halaman pembayaran
    dashboard.html   # Dashboard + management produk
    simulate.html    # Sandbox simulator
    printer.html     # Virtual printer
    receipt-popup.html  # Second screen customer display
    success.html     # Halaman sukses pembayaran
  uploads/           # Folder gambar produk (lokal)
  .env               # Environment variables (tidak di-commit)
  package.json
```

## Catatan

- Data produk dan order tersimpan di **memory** (akan hilang saat restart server)
- Xendit sandbox **tidak support** simulasi E-Wallet langsung, buka checkout URL langsung
- Virtual printer menggunakan browser API (`window.print()`) dengan format thermal
- Default port: `3000`, bisa diubah di `.env`

## Deploy ke Fly.io

### Prerequisites

- Install [Fly CLI](https://fly.io/docs/hands-on/install-flyctl/)

### Setup

```bash
# Login / daftar akun Fly.io
fly auth login

# Jalankan setup (pertama kali saja)
fly launch

# Set environment variables
fly secrets set XENDIT_API_KEY=xnd_development_xxxxxx
fly secrets set XENDIT_BASE_URL=https://api.xendit.co
fly secrets set BASE_URL=https://pos-kasir.fly.dev
```

### Deploy

```bash
fly deploy
```

### Useful Commands

```bash
fly status          # Cek status app
fly logs            # Lihat logs
fly restart         # Restart app
fly secrets list    # Lihat secrets
fly dashboard       # Buka dashboard Fly.io
```

### Catatan Deploy

- **Free tier**: 3 shared-cpu VMs (256MB RAM), auto-shutdown saat idle
- **Region**: Singapore (sin) - terdekat dari Indonesia
- **Data**: Masih in-memory, hilang saat restart
- **Base URL**: Setelah deploy, update `BASE_URL` di Fly secrets dengan URL app kamu

## License

MIT
