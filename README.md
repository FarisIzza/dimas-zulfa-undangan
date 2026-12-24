# Undangan Pernikahan Digital — Dimas & Zulfa

Proyek frontend modular (*Quiet Luxury Botanical*, mobile-first) lengkap dengan **E-Pass QR Code offline** (tanpa CDN QR eksternal) dan halaman **Generator Link & WhatsApp** terpisah (`admin.html`).

## Struktur Folder

```text
dimas-zulfa-undangan/
├── index.html                    # Halaman undangan tamu
├── admin.html                    # Halaman Generator Link & Pesan WhatsApp
├── README.md                     # Panduan penggunaan ini
├── config/
│   └── wedding-config.js         # Pusat data acara, mempelai, bank, QRIS, foto & template WA
├── data/
│   └── sample-data.js            # Data awal ucapan buku tamu & contoh daftar tamu
└── assets/
    ├── css/
    │   ├── tokens.css            # Design token (warna, font, radius, bayangan)
    │   ├── base.css              # Reset CSS & komponen UI bersama
    │   ├── invitation.css        # Gaya halaman undangan mobile-first
    │   └── admin.css             # Gaya halaman Generator Link & Tracker WA
    ├── js/
    │   ├── utils.js              # Helper URL params, clipboard, localStorage, escape HTML
    │   ├── qr-encoder.js         # Encoder QR Code murni JS (ISO/IEC 18004, V1–V10 ECC M)
    │   ├── qr-renderer.js        # Render QR ke canvas & unduh PNG E-Pass / QRIS
    │   ├── audio.js              # Musik latar lembut (Web Audio API)
    │   ├── calendar.js           # Export file .ics & tautan Google Calendar
    │   ├── countdown.js          # Timer hitung mundur 3 state otomatis
    │   ├── guest-app.js          # Logika utama index.html
    │   └── admin-app.js          # Logika utama admin.html
    └── svg/
        ├── arch-botanical.svg    # Ilustrasi sampul
        ├── couple-groom.svg      # Placeholder mempelai pria
        ├── couple-bride.svg      # Placeholder mempelai wanita
        └── gallery-1..6.svg      # Placeholder galeri
```

## Cara Menjalankan

1. **Ekstrak** arsip `dimas-zulfa-undangan.zip`.
2. **Buka langsung** `index.html` di browser untuk melihat undangan tamu (bisa langsung dibuka secara lokal `file://` karena memakai skrip klasik berurutan tanpa ES module/CORS).
3. **Buka `admin.html`** (atau klik tautan **Kelola Link WA** di footer `index.html`) untuk membuat link undangan per tamu (`?to=...&s=...&q=...`) dan mengirim pesan WhatsApp.

## Cara Mengganti Data & Foto Asli

Cukup edit **`config/wedding-config.js`**:
- Ubah nama mempelai, orang tua, tanggal (`targetIso` & `endIso`), lokasi, nomor rekening, dan alamat kado fisik.
- Ganti `gifts.qris.payload` dengan payload QRIS asli (dan set `isSample: false`), **atau** isi `assets.qrisImage` dengan path gambar QRIS (misal `"assets/img/qris.png"`).
- Isi `assets.coverPhoto`, `assets.groomPhoto`, `assets.bridePhoto`, dan `url` di `assets.galleryPhotos` untuk mengganti ilustrasi SVG bawaan dengan foto asli (disarankan format `.webp`).
- Set `ui.showHostFooterButton: false` jika ingin menyembunyikan tombol **Kelola Link WA** di footer saat acara sudah tayang (`admin.html` tetap dapat dibuka langsung lewat URL).

## Catatan Penyimpanan Data

Pada versi statis ini, konfirmasi **RSVP**, **Buku Tamu**, dan **Daftar Tamu WA** tersimpan secara lokal di browser (`localStorage`). Untuk sinkronisasi *real-time* lintas perangkat panitia pada hari-H, sambungkan penyimpanan ke database backend seperti Supabase atau Firebase.
