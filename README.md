# ShopEZ - Destinasi Belanja Online Lengkap Anda

Aplikasi e-commerce Full Stack **MERN (MongoDB, Express.js, React.js, Node.js)** berbahasa Indonesia dengan mata uang **Rupiah (Rp)**, dikembangkan sebagai proyek akhir pelatihan *Full Stack Development with MERN*.

**Pengembang:** Mochammad Fery Ardiansyah (NIM: 51240010)  
**Repository:** https://github.com/ardiflow/shopez-mern

---

## Fitur Utama

### Storefront Pelanggan
- **Beranda Interaktif:** Bar pengumuman promo, pencarian cepat dengan saran produk langsung, navigasi kategori atas dengan sorotan tab aktif, **HeroSmartCarousel** (teks produk di kiri tidak tertutup gambar + visual produk PNG transparan besar di kanan + antrean 5 kartu pratinjau), 8 kategori visual, Produk Populer, Banner Promo Ganda, **Rekomendasi Untuk Anda**, Produk Terbaru, dan *newsletter*.
- **Katalog & Banner Kategori Interaktif:** **CategoryHeroBanner** akordeon potongan vertikal interaktif (`01` hingga `05`) yang melebar saat diklik beserta *peek strip* kiri/kanan, dipadukan dengan filter kategori, subkategori, gender, rentang harga (`Rp`), rating, stok tersedia, pengurutan, dan paginasi.
- **Halaman Detail Produk:** Galeri foto multi-sudut dengan modal perbesar (*zoom*), indikator stok, pemilihan ukuran/varian, tombol **Tambah ke Keranjang**, tombol **Beli Sekarang**, *Wishlist*, spesifikasi teknis, dan ulasan pembeli terverifikasi.
- **Keranjang & Checkout Aman:** *Slide-over Cart Drawer* dengan indikator Gratis Ongkir (mulai **Rp 200.000**, ongkir reguler **Rp 15.000**), validasi kupon di server (`SHOPEZ20`, `GIFT15`, `WELCOME10`), pilihan alamat tersimpan (termasuk alamat kado & catatan ucapan), proteksi duplikasi transaksi (*idempotencyKey*), serta simulasi pembayaran Sandbox (**QRIS / E-Wallet**, **Kartu Kredit / Debit**, **Transfer Bank VA BCA/Mandiri/BNI/BRI**, dan **COD**).
- **Profil Pelanggan:** Riwayat dan pelacakan 4 tahap status pesanan (*Pesanan Dibuat*, *Diproses*, *Dalam Pengiriman*, *Terkirim*), pembatalan pesanan dengan pengembalian stok otomatis, buku alamat, dan *Wishlist*.

### Dasbor Penjual & Admin
- **Analitik Langsung MongoDB:** Total Pendapatan (`Rp`), Total Pesanan, Total Produk, Total Pengguna, grafik tren pendapatan 7 hari dan penjualan per kategori (*Recharts*), serta peringatan stok menipis (<= 5 unit).
- **Pengelolaan Toko & Katalog:** Editor banner & kategori toko (`admin` collection), manajemen produk CRUD (tambah, ubah, arsip otomatis jika punya riwayat pesanan), manajemen status pesanan, daftar pengguna, dan pengelolaan kupon promo.

---

## Struktur Proyek

```text
ShopEZ/
├── client/                     # React 19 + Vite + Tailwind CSS v4 (Port 5173)
├── server/                     # Node.js + Express + MongoDB/Mongoose MVC API (Port 8000)
├── docs/                       # Referensi API, ERD Database, dan Catatan Keamanan/QA
├── ShopEZ_Template_Documents/  # 15 Dokumen Resmi Template Word (.docx)
└── README.md
```

---

## Cara Menjalankan Proyek

### 1. Backend (`server`)
```bash
cd server
npm install
# Salin .env.example menjadi .env
npm run dev
```
Server API berjalan di `http://localhost:8000`. Jika layanan MongoDB lokal (`mongodb://127.0.0.1:27017/shopez`) sedang tidak aktif, backend secara otomatis menjalankan instance MongoDB lokal persisten (`server/.data/mongo`) dan mengisi 20 produk katalog Rupiah beserta data demo.

### 2. Frontend (`client`)
```bash
cd client
npm install
npm run dev
```
Aplikasi web berjalan di `http://localhost:5173`.

### 3. Tes Otomatis Backend
```bash
cd server
npm test
```

### 4. Akun Demo
- **Admin:** `admin@shopez.com` / `Admin@123`
- **Pelanggan (Sarah):** `sarah@shopez.com` / `Sarah@123`
