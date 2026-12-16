# Kompas Melukis Slide

Papan kerja tim Melukis Slide: baca tren AI, putuskan tren mana yang paling menentukan jualan, lalu ambil langkah berikutnya. Spesifikasinya ada di [`docs/Kompas_Melukis_Slide.md`](docs/Kompas_Melukis_Slide.md).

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
