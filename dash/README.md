# Dashboard Prakiraan Wisman Bali

Dashboard HTML/CSS/JavaScript untuk menampilkan hasil analisis UAS Pemodelan dan Simulasi
(Informatika, Universitas Udayana). Tidak butuh server atau instalasi: buka `index.html` di browser.

## Struktur
- `index.html`: kerangka halaman dan urutan pemuatan skrip
- `css/style.css`: seluruh gaya, warna ada di `:root`
- `js/app.js`: menu sidebar dan perpindahan halaman
- `js/pages/`: satu berkas per halaman
- `js/components/`: kartu ringkasan, kartu grafik, tabel (cari, filter, urut)
- `js/data.js`: data hasil kemasan (dibuat otomatis)
- `js/lib/chart.umd.js`: Chart.js 4.4.7 (disertakan agar bisa dipakai offline)
- `data/`: salinan CSV dan JSON dari proyek
- `assets/gambar/`: grafik PNG dari `analisis.py`
- `tools/build_data.py`: membuat `js/data.js` dari berkas di `data/`
- `tools/export_model.json`: nilai prakiraan tiap model pada data uji (diekspor dari `analisis.py` tanpa mengubah perhitungannya)

## Memperbarui data
Jalankan `python analisis.py` pada proyek asli, salin hasil `output/` ke `data/`, lalu
`python tools/build_data.py`.
