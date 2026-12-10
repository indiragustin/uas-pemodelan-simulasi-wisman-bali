"""
UAS Pemodelan dan Simulasi - Informatika, Universitas Udayana
Kasus : Prakiraan Kunjungan Wisatawan Mancanegara (Wisman) Langsung ke Bali
Metode: Exponential Smoothing (SES, Holt, Holt-Winters aditif & multiplikatif),
        Korelasi (Pearson & Spearman) dan Regresi Linier Sederhana.

Sumber data: Statistik Pariwisata Provinsi Bali 2025 (Dinas Pariwisata Provinsi Bali)
  - Tabel 5  : kedatangan wisman langsung ke Bali per bulan (sumber asli BPS Provinsi Bali)
  - Tabel 10 : jumlah penumpang Bandara Ngurah Rai per bulan (sumber asli Angkasa Pura)

Jalankan:  python analisis.py
Keluaran : folder output/ (grafik PNG, tabel CSV, hasil.json)
"""
import json
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy import optimize, stats

OUT = "output"
os.makedirs(OUT, exist_ok=True)
M = 12  # panjang musim (bulanan)
BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]

# Data pembanding eksternal (tidak dipakai saat pemodelan):
# BPS Bali, total kedatangan wisman Januari-September 2026 = 5.237.128 kunjungan
# (Antara Bali, "Dalam tiga bulan terakhir kedatangan wisman di Bali meningkat")
AKTUAL_JAN_SEP_2026 = 5_237_128

# ----------------------------------------------------------------------------
# 1. Data
# ----------------------------------------------------------------------------
df = pd.read_csv("data_wisman_bali.csv")
df["tanggal"] = pd.to_datetime(dict(year=df.tahun, month=df.bulan, day=1))
# 2022 dibuang: Jan-Mar 2022 hampir nol karena pembatasan perjalanan (structural break)
d = df[df.tahun >= 2023].reset_index(drop=True)
y = d.wisman.values.astype(float)
n = len(y)
N_TRAIN = 24  # 2023-2024 untuk melatih, 2025 (12 bulan) untuk menguji
y_train, y_test = y[:N_TRAIN], y[N_TRAIN:]


def metrik(a, f):
    e = a - f
    return {
        "MAE": float(np.mean(np.abs(e))),
        "RMSE": float(np.sqrt(np.mean(e ** 2))),
        "MAPE": float(np.mean(np.abs(e / a)) * 100),
    }


# ----------------------------------------------------------------------------
# 2. Exponential Smoothing (implementasi manual dari rumusnya)
# ----------------------------------------------------------------------------
def ses(y, a):
    """Simple Exponential Smoothing. Mengembalikan (fitted, level akhir)."""
    l = y[0]
    fitted = [np.nan]
    for t in range(1, len(y)):
        fitted.append(l)                 # F_t = L_{t-1}
        l = a * y[t] + (1 - a) * l       # L_t
    return np.array(fitted), l


def holt(y, a, b):
    """Holt (double exponential smoothing, trend aditif)."""
    l, tr = y[0], y[1] - y[0]
    fitted = [np.nan]
    for t in range(1, len(y)):
        f = l + tr
        fitted.append(f)
        l_new = a * y[t] + (1 - a) * f
        tr = b * (l_new - l) + (1 - b) * tr
        l = l_new
    return np.array(fitted), l, tr


def holt_winters(y, a, b, g, mult):
    """Holt-Winters (triple exponential smoothing), musiman aditif / multiplikatif."""
    mean1 = y[:M].mean()
    tr = (y[M:2 * M].mean() - mean1) / M          # tren awal per bulan
    l = mean1 + tr * (M - 1) / 2                  # level di akhir musim pertama
    base = [mean1 + tr * (i - (M - 1) / 2) for i in range(M)]
    s = [y[i] / base[i] if mult else y[i] - base[i] for i in range(M)]
    fitted = [np.nan] * M
    for t in range(M, len(y)):
        prev = l + tr
        f = prev * s[t - M] if mult else prev + s[t - M]
        fitted.append(f)
        if mult:
            l_new = a * (y[t] / s[t - M]) + (1 - a) * prev
            s.append(g * (y[t] / prev) + (1 - g) * s[t - M])
        else:
            l_new = a * (y[t] - s[t - M]) + (1 - a) * prev
            s.append(g * (y[t] - prev) + (1 - g) * s[t - M])
        tr = b * (l_new - l) + (1 - b) * tr
        l = l_new
    return np.array(fitted), l, tr, s


def sse(fitted, y):
    e = (y - fitted)[~np.isnan(fitted)]
    return float(np.sum(e ** 2))


def fit_model(nama, y):
    """Cari parameter optimal (minimum SSE satu-langkah) dan kembalikan fungsi prakiraan."""
    rng = dict(seed=42, tol=1e-8, polish=True, maxiter=300)
    if nama == "SES":
        r = optimize.minimize_scalar(lambda a: sse(ses(y, a)[0], y), bounds=(0.01, 0.99), method="bounded")
        p = (float(r.x),)
        fitted, l = ses(y, *p)
        fc = lambda h: np.full(h, l)
    elif nama == "Holt":
        r = optimize.differential_evolution(lambda p: sse(holt(y, *p)[0], y), [(0.01, 0.99)] * 2, **rng)
        p = tuple(float(v) for v in r.x)
        fitted, l, tr = holt(y, *p)
        fc = lambda h: l + tr * np.arange(1, h + 1)
    else:
        mult = nama == "HW Multiplikatif"
        r = optimize.differential_evolution(lambda p: sse(holt_winters(y, *p, mult)[0], y),
                                            [(0.01, 0.99)] * 3, **rng)
        p = tuple(float(v) for v in r.x)
        fitted, l, tr, s = holt_winters(y, *p, mult)
        idx = lambda h: np.arange(h) % M
        sl = np.array(s[-M:])
        if mult:
            fc = lambda h: (l + tr * np.arange(1, h + 1)) * sl[idx(h)]
        else:
            fc = lambda h: (l + tr * np.arange(1, h + 1)) + sl[idx(h)]
    return {"params": p, "fitted": fitted, "forecast": fc}


MODELS = ["SES", "Holt", "HW Aditif", "HW Multiplikatif"]

# ----------------------------------------------------------------------------
# 3. Evaluasi: latih 2023-2024, uji 12 bulan 2025 (prakiraan multi-langkah)
# ----------------------------------------------------------------------------
eval_rows, test_fc, params = [], {}, {}
naive = y[N_TRAIN - M:N_TRAIN]  # baseline: bulan yang sama tahun lalu
test_fc["Seasonal Naive"] = naive
eval_rows.append({"Model": "Seasonal Naive (baseline)", "Parameter": "-", **metrik(y_test, naive)})
for nm in MODELS:
    fm = fit_model(nm, y_train)
    f = fm["forecast"](len(y_test))
    test_fc[nm] = f
    params[nm] = fm["params"]
    lab = {"SES": "alpha", "Holt": "alpha, beta", "HW Aditif": "alpha, beta, gamma",
           "HW Multiplikatif": "alpha, beta, gamma"}[nm]
    pstr = lab + " = " + ", ".join(f"{v:.3f}" for v in fm["params"])
    eval_rows.append({"Model": nm, "Parameter": pstr, **metrik(y_test, f)})
ev = pd.DataFrame(eval_rows)
ev.to_csv(f"{OUT}/evaluasi_model.csv", index=False)
best = ev[ev.Model.isin(MODELS)].sort_values("MAPE").iloc[0]["Model"]

# ----------------------------------------------------------------------------
# 4. Prakiraan 2026 dengan model terbaik, dilatih ulang pada seluruh data 2023-2025
# ----------------------------------------------------------------------------
final = fit_model(best, y)
fc2026 = final["forecast"](12)
fc_df = pd.DataFrame({"Bulan": [f"{b} 2026" for b in BULAN], "Prakiraan": np.round(fc2026).astype(int)})
fc_df.to_csv(f"{OUT}/prakiraan_2026.csv", index=False)
sum_jan_sep = float(fc2026[:9].sum())
galat_2026 = (AKTUAL_JAN_SEP_2026 - sum_jan_sep) / AKTUAL_JAN_SEP_2026 * 100

# ----------------------------------------------------------------------------
# 5. Korelasi dan Regresi: wisman ~ penumpang Bandara Ngurah Rai (2023-2025)
# ----------------------------------------------------------------------------
x = d.penumpang_ngurah_rai.values.astype(float) / 1e6   # juta penumpang
yy = y / 1e3                                            # ribu wisman
pr, pp = stats.pearsonr(x, yy)
sr, sp = stats.spearmanr(x, yy)
lr = stats.linregress(x, yy)
resid = yy - (lr.intercept + lr.slope * x)
dw = float(np.sum(np.diff(resid) ** 2) / np.sum(resid ** 2))
tcrit = stats.t.ppf(0.975, n - 2)
ci = (lr.slope - tcrit * lr.stderr, lr.slope + tcrit * lr.stderr)
rmse_reg = float(np.sqrt(np.mean(resid ** 2)))
mape_reg = float(np.mean(np.abs(resid / yy)) * 100)
contoh_x = 1.0
contoh_y = lr.intercept + lr.slope * contoh_x

# ----------------------------------------------------------------------------
# 6. Grafik
# ----------------------------------------------------------------------------
plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})
tgl = d.tanggal.values
tgl_future = pd.date_range("2026-01-01", periods=12, freq="MS")
fmt = matplotlib.ticker.FuncFormatter(lambda v, _: f"{v/1e3:.0f}")

# (a) deret waktu
fig, ax = plt.subplots(figsize=(8, 3.6))
ax.plot(tgl, y, marker="o", ms=3.5, color="#1f4e79")
ax.yaxis.set_major_formatter(fmt)
ax.set_ylabel("Kunjungan wisman (ribu)")
ax.set_title("Kedatangan Wisman Langsung ke Bali, Januari 2023 - Desember 2025")
ax.grid(alpha=.3)
fig.tight_layout(); fig.savefig(f"{OUT}/g1_deret_waktu.png", dpi=200); plt.close(fig)

# (b) data uji vs prakiraan
fig, ax = plt.subplots(figsize=(8, 3.8))
tt = tgl[N_TRAIN:]
ax.plot(tt, y_test, color="black", marker="o", ms=4, lw=2, label="Aktual 2025")
warna = {"Seasonal Naive": "#999999", "SES": "#d95f02", "Holt": "#7570b3",
         "HW Aditif": "#1b9e77", "HW Multiplikatif": "#e7298a"}
for k, v in test_fc.items():
    ax.plot(tt, v, ls="--", color=warna[k], label=k)
ax.yaxis.set_major_formatter(fmt)
ax.set_ylabel("Kunjungan wisman (ribu)")
ax.set_title("Evaluasi Model pada Data Uji (2025), dilatih 2023-2024")
ax.legend(ncol=3, fontsize=8, frameon=False)
ax.grid(alpha=.3)
fig.tight_layout(); fig.savefig(f"{OUT}/g2_evaluasi.png", dpi=200); plt.close(fig)

# (c) prakiraan 2026
fig, ax = plt.subplots(figsize=(8, 3.8))
ax.plot(tgl, y, marker="o", ms=3.5, color="#1f4e79", label="Aktual 2023-2025")
ax.plot(tgl_future, fc2026, marker="o", ms=3.5, ls="--", color="#d95f02", label=f"Prakiraan 2026 ({best})")
ax.yaxis.set_major_formatter(fmt)
ax.set_ylabel("Kunjungan wisman (ribu)")
ax.set_title("Prakiraan Kunjungan Wisman ke Bali Tahun 2026")
ax.legend(frameon=False)
ax.grid(alpha=.3)
fig.tight_layout(); fig.savefig(f"{OUT}/g3_prakiraan_2026.png", dpi=200); plt.close(fig)

# (d) scatter + regresi
fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(x, yy, s=22, color="#1f4e79", label="Data bulanan 2023-2025")
xs = np.linspace(x.min(), x.max(), 50)
ax.plot(xs, lr.intercept + lr.slope * xs, color="#d95f02",
        label=f"y = {lr.intercept:.1f} + {lr.slope:.1f}x  (R² = {lr.rvalue**2:.3f})")
ax.set_xlabel("Penumpang Bandara Ngurah Rai (juta/bulan)")
ax.set_ylabel("Kunjungan wisman (ribu/bulan)")
ax.set_title("Regresi Linier: Wisman terhadap Penumpang Bandara")
ax.legend(frameon=False, fontsize=8)
ax.grid(alpha=.3)
fig.tight_layout(); fig.savefig(f"{OUT}/g4_regresi.png", dpi=200); plt.close(fig)

# (e) residual
fig, ax = plt.subplots(figsize=(8, 3))
ax.axhline(0, color="gray", lw=1)
ax.vlines(tgl, 0, resid, lw=4, color="#1f4e79")
ax.plot(tgl, resid, "o", ms=3, color="#1f4e79")
ax.set_ylabel("Residual (ribu)")
ax.set_title("Residual Model Regresi per Bulan")
ax.grid(alpha=.3)
fig.tight_layout(); fig.savefig(f"{OUT}/g5_residual.png", dpi=200); plt.close(fig)

# ----------------------------------------------------------------------------
# 7. Simpan hasil
# ----------------------------------------------------------------------------
hasil = {
    "n_data": int(n),
    "tahunan": {int(t): int(g.wisman.sum()) for t, g in df.groupby("tahun")},
    "evaluasi": ev.to_dict(orient="records"),
    "model_terbaik": best,
    "param_terbaik_data_penuh": [float(p) for p in final["params"]],
    "prakiraan_2026": [int(round(v)) for v in fc2026],
    "prakiraan_2026_total": int(round(fc2026.sum())),
    "prakiraan_jan_sep_2026": int(round(sum_jan_sep)),
    "aktual_jan_sep_2026": AKTUAL_JAN_SEP_2026,
    "galat_jan_sep_2026_persen": float(galat_2026),
    "korelasi": {"pearson_r": float(pr), "pearson_p": float(pp), "spearman_rho": float(sr), "spearman_p": float(sp)},
    "regresi": {
        "intercept_ribu": float(lr.intercept), "slope_ribu_per_juta": float(lr.slope),
        "r2": float(lr.rvalue ** 2), "p_slope": float(lr.pvalue), "se_slope": float(lr.stderr),
        "ci95_slope": [float(ci[0]), float(ci[1])], "durbin_watson": dw,
        "rmse_ribu": rmse_reg, "mape": mape_reg,
        "contoh_x_juta": contoh_x, "contoh_y_ribu": float(contoh_y),
        "t_hitung": float(lr.slope / lr.stderr), "t_kritis": float(tcrit), "df": int(n - 2),
    },
}
with open(f"{OUT}/hasil.json", "w", encoding="utf-8") as fh:
    json.dump(hasil, fh, indent=2, ensure_ascii=False)

print(ev.to_string(index=False))
print("\nModel terbaik:", best, "params:", [round(p, 3) for p in final["params"]])
print("Prakiraan 2026:", [int(round(v)) for v in fc2026], "total", int(round(fc2026.sum())))
print(f"Jan-Sep 2026 prakiraan {sum_jan_sep:,.0f} vs aktual {AKTUAL_JAN_SEP_2026:,} (galat {galat_2026:.2f}%)")
print(f"Pearson r={pr:.4f} (p={pp:.2e}); Spearman={sr:.4f}")
print(f"Regresi: y = {lr.intercept:.2f} + {lr.slope:.2f}x, R2={lr.rvalue**2:.4f}, DW={dw:.3f}, CI95 slope={ci}")
