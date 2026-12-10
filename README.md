# UAS Pemodelan dan Simulasi - Prakiraan Kunjungan Wisman ke Bali

Program Studi Informatika, Universitas Udayana.

Proyek ini berisi analisis untuk memprakirakan kunjungan wisatawan mancanegara (wisman) langsung ke Bali, memakai:

- **Exponential Smoothing**: SES, Holt, Holt-Winters aditif, dan Holt-Winters multiplikatif (ditulis manual dari rumus)
- **Korelasi**: Pearson dan Spearman, wisman vs penumpang Bandara Ngurah Rai
- **Regresi linier sederhana**: dengan uji-t, selang kepercayaan 95%, dan Durbin-Watson

## Data

`data_wisman_bali.csv` (Januari 2022 - Desember 2025). Kolom: `tahun`, `bulan`, `wisman`, `penumpang_ngurah_rai`.

Sumber: *Statistik Pariwisata Provinsi Bali 2025*, Dinas Pariwisata Provinsi Bali (Tabel 5 dan Tabel 10). Sumber asli: BPS Provinsi Bali dan Angkasa Pura. Data 2025 berstatus sementara.

Pemodelan memakai Januari 2023 - Desember 2025 karena awal 2022 masih terdampak pembatasan perjalanan pascapandemi.

## Cara menjalankan

```bash
pip install -r requirements.txt
python analisis.py
```

Semua hasil disimpan di folder `output/`.

## Isi

| Berkas | Keterangan |
|---|---|
| `analisis.py` | Seluruh perhitungan: model, evaluasi, prakiraan 2026, korelasi, regresi, grafik |
| `data_wisman_bali.csv` | Data bulanan |
| `requirements.txt` | Pustaka Python yang dibutuhkan |
| `output/` | Hasil analisis (lihat di bawah) |

Isi `output/`: `g1_deret_waktu.png`, `g2_evaluasi.png`, `g3_prakiraan_2026.png`, `g4_regresi.png`, `g5_residual.png`, `evaluasi_model.csv`, `prakiraan_2026.csv`, `hasil.json`.

## Alur analisis

1. Baca data dan buang tahun 2022.
2. Latih model pada 2023-2024 (24 bulan), uji pada 2025 (12 bulan).
3. Pilih model dengan MAPE terkecil, latih ulang pada 36 bulan, lalu prakirakan 2026.
4. Hitung korelasi dan regresi wisman terhadap penumpang bandara.

## Ringkasan hasil

| Model | MAPE (data uji 2025) |
|---|---|
| Holt-Winters multiplikatif | **8,08%** |
| Holt-Winters aditif | 8,34% |
| Seasonal naive (pembanding) | 8,59% |
| Holt | 12,04% |
| SES | 12,85% |

- Prakiraan 2026: 7.025.977 wisman (puncak Juli, terendah November).
- Pembanding data BPS Januari-September 2026 (5.237.128): prakiraan lebih tinggi 2,51%.
- Korelasi Pearson r = 0,919, Spearman = 0,911.
- Regresi: Y = -124,51 + 667,64 X (Y ribu wisman, X juta penumpang), R² = 0,845, Durbin-Watson = 0,712 (residual berautokorelasi, inferensi dibaca hati-hati).
