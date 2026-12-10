"""
Membuat js/data.js dari berkas hasil analisis (CSV/JSON) milik proyek.
Tidak ada angka yang dihitung ulang di sini; hanya membaca dan mengemas data
agar dashboard bisa dibuka langsung (file://) tanpa server.

Jalankan dari folder dashboard:  python tools/build_data.py
"""
import csv, json

def baca_csv(path):
    with open(path, encoding="utf-8") as f:
        return list(csv.DictReader(f))

wisman = [{"tahun": int(r["tahun"]), "bulan": int(r["bulan"]),
           "wisman": int(r["wisman"]), "penumpang": int(r["penumpang_ngurah_rai"])}
          for r in baca_csv("data/data_wisman_bali.csv")]

evaluasi = [{"model": r["Model"], "parameter": r["Parameter"],
             "mae": float(r["MAE"]), "rmse": float(r["RMSE"]), "mape": float(r["MAPE"])}
            for r in baca_csv("data/evaluasi_model.csv")]

prakiraan = [{"bulan": r["Bulan"], "nilai": int(r["Prakiraan"])}
             for r in baca_csv("data/prakiraan_2026.csv")]

hasil = json.load(open("data/hasil.json", encoding="utf-8"))
model = json.load(open("tools/export_model.json", encoding="utf-8"))

out = {"wisman": wisman, "evaluasi": evaluasi, "prakiraan": prakiraan,
       "hasil": hasil, "model": model}

with open("js/data.js", "w", encoding="utf-8") as f:
    f.write("// Dibuat otomatis oleh tools/build_data.py. Jangan diedit manual.\n")
    f.write("const DATA = " + json.dumps(out, ensure_ascii=False) + ";\n")
print("js/data.js dibuat:", len(wisman), "baris data,", len(evaluasi), "model")
