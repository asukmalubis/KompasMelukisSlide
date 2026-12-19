# Kompas Melukis Slide

Papan kerja tim Melukis Slide: baca tren AI, putuskan tren mana yang paling menentukan jualan, lalu ambil langkah berikutnya. Spesifikasinya ada di [`docs/Kompas_Melukis_Slide.md`](docs/Kompas_Melukis_Slide.md).

**Buka aplikasinya:** https://kompasmelukisslide.vercel.app (tanpa login, tanpa instalasi)

## Cara pakai

Aplikasi ini memandu tim lewat tiga langkah. Kerjakan berurutan dari tab 1 ke tab 3.

### 1. Review Trend: putuskan tren yang menentukan jualan

1. Baca tiap kartu tren: **Sinyal** (apa yang terlihat di pasar) dan **Artinya bagi kita**.
2. Tekan **Setujui**, **Tolak**, atau **Tunda** di bawah kartu. Ringkasan di atas langsung menghitung ulang.
3. Punya pengamatan sendiri? Buka **Tambah tren sendiri**, isi judul (wajib), arah, dampak 1 sampai 5, lalu **Simpan sebagai usulan**.
4. Pakai filter **Usulan / Disetujui / Ditolak** untuk melihat tren per status.

> Tren berstatus Usulan adalah hipotesis. Cek dulu dengan data pasar sebelum menyetujuinya.

### 2. Your Service: nilai posisi layanan terhadap AI

1. Baca tiap layanan: apa yang sudah bisa dilakukan AI, apa yang tetap milik kita, pasar paling cocok, dan kesulitan menjualnya.
2. Kalau tim punya penilaian lain, ubah statusnya: **Kuat**, **Reposisi**, atau **Rentan**.

### 3. Action Plan: susun, simpan, dan ukur

1. Pilih **layanan**, **segmen sasaran**, dan **jangka waktu** (30, 60, atau 90 hari). Tambahkan konteks bila perlu.
2. Tekan **Susun Action Plan**. Rencana enam langkah disusun dari tren yang **disetujui** dan status layanan. Bila belum ada tren yang disetujui, dipakai tiga tren berdampak tertinggi yang belum ditolak.
3. Tekan **Simpan ke plan tim**, atau **Salin rencana** untuk ditempel ke email atau dokumen.
4. Saat rencana berjalan, isi **Lead**, **Proposal terkirim**, **Project terjual**, dan **Klien baru** di kartu plan. Tabel perbandingan menunjukkan plan mana yang paling banyak mengubah lead menjadi project.

### Yang perlu diketahui

- Data tersimpan di peramban masing-masing. Anggota tim lain belum melihat perubahan Anda.
- Action Plan disusun dari aturan tetap, tanpa AI. Sesuaikan sebelum dipakai.
- Tombol **Tema** di kanan atas mengganti tampilan terang, gelap, atau ikut sistem.

## Menjalankan

Tidak perlu build. Buka `index.html` langsung di peramban, atau sajikan foldernya:

```bash
python3 -m http.server 8000
```

## Pengujian

```bash
node --test tests/*.test.js
```

## Struktur

- `index.html`: kerangka halaman
- `css/style.css`: gaya, termasuk tema terang dan gelap
- `js/store.js`: penyimpanan (localStorage, jatuh ke memori bila tidak tersedia)
- `js/dom.js`: pembantu DOM
- `js/app.js`: tema, status penyimpanan, navigasi tab (`KMS.addTab`), dan render tab aktif
- `js/trends.js`: data awal tujuh tren dan logika urut/normalisasi
- `js/trend-panel.js`: panel Review Trend (kartu tren)
- `js/trend-decisions.js`: Setujui/Tolak/Tunda, ringkasan jumlah, filter status
- `js/trend-add.js`: form Tambah tren sendiri dan penanda asal tren
- `js/services.js`: data enam layanan dan logika status
- `js/service-panel.js`: tab Your Service (penilaian layanan terhadap AI)
- `js/plans.js`: aturan penyusunan Action Plan dan teks salinan
- `js/plan-panel.js`: tab Action Plan (susun, simpan, daftar plan tim)
- `js/plan-results.js`: catat hasil plan, tabel perbandingan, hapus plan

## Catatan penyimpanan

Data disimpan di peramban masing-masing (localStorage). Data **belum** dibagi antaranggota tim; untuk itu perlu backend bersama.
