const HalamanDashboard = {
  render(root) {
    const h = DATA.hasil;
    const mapeTerbaik = Math.min(...DATA.evaluasi.map(e => e.mape));
    const tahunan = [2023, 2024, 2025].map(t => `<tr><td>${t}</td><td class="angka">${fmtInt(h.tahunan[t])}</td></tr>`).join("");

    root.innerHTML = `
      <h1>Dashboard Prakiraan Wisatawan</h1>
      <p class="deskripsi">Analisis data dan prakiraan jumlah kunjungan wisatawan mancanegara ke Bali berdasarkan data historis tahun 2023–2025.</p>

      <div class="grid k4">
        ${StatCard.html("Total data pengamatan", h.n_data + " bulan", "Data bulanan yang dipakai pemodelan")}
        ${StatCard.html("Periode analisis", "Jan 2023 – Des 2025", "Tahun 2022 tidak dipakai")}
        ${StatCard.html("Model terbaik", "Holt-Winters Multiplikatif", "MAPE terkecil pada data uji 2025")}
        ${StatCard.html("MAPE terbaik", fmtDes(mapeTerbaik) + "%", "Rata-rata galat persentase absolut")}
      </div>

      ${ChartCard.html("grafik-tren", "Tren Kunjungan Wisatawan Mancanegara, 2023–2025",
        "Jumlah kedatangan wisman langsung ke Bali per bulan. Arahkan kursor ke titik untuk melihat nilainya.", "tinggi")}

      <div class="card">
        <h2>Total Kunjungan per Tahun</h2>
        <div class="tabel-wrap"><table>
          <thead><tr><th>Tahun</th><th class="angka">Jumlah wisman</th></tr></thead>
          <tbody>${tahunan}</tbody>
        </table></div>
        <p class="muted" style="margin-top:10px">Data tahun 2025 berstatus sementara.</p>
      </div>
      ${ChartCard.gambar("g1_deret_waktu.png", "Gambar 1. Deret waktu kedatangan wisman (hasil analisis.py)")}
    `;

    const d = dataModel();
    buatChart("grafik-tren", {
      type: "line",
      data: { labels: labelModel(), datasets: [{
        label: "Jumlah wisman", data: d.map(r => r.wisman),
        borderColor: WARNA.primer, backgroundColor: WARNA.primer, borderWidth: 2, pointRadius: 3, tension: 0.15
      }] },
      options: { ...opsiDasar("Wisman per bulan"), plugins: { legend: { display: false }, tooltip: tooltipAngka() } }
    });
  }
};
