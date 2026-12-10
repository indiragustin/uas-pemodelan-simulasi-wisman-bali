const HalamanEvaluasi = {
  render(root) {
    const ev = DATA.evaluasi;
    const mapeMin = Math.min(...ev.map(e => e.mape));
    const baris = ev.map(e => {
      const terbaik = e.mape === mapeMin;
      const pembanding = e.model.startsWith("Seasonal Naive");
      return `<tr class="${terbaik ? "terbaik" : ""}">
        <td>${e.model}${terbaik ? '<span class="badge">Terbaik</span>' : ""}${pembanding ? '<span class="badge abu">Pembanding</span>' : ""}</td>
        <td>${e.parameter}</td>
        <td class="angka">${fmtInt(e.mae)}</td>
        <td class="angka">${fmtInt(e.rmse)}</td>
        <td class="angka">${fmtDes(e.mape)}%</td></tr>`;
    }).join("");

    root.innerHTML = `
      <h1>Evaluasi Model</h1>
      <p class="deskripsi">Perbandingan akurasi model pada data uji tahun 2025 (12 bulan). Model dilatih dengan data 2023–2024. Semakin kecil nilai galat, semakin baik.</p>
      <div class="card">
        <h2>Tabel Perbandingan Model</h2>
        <div class="tabel-wrap"><table>
          <thead><tr><th>Model</th><th>Parameter</th><th class="angka">MAE</th><th class="angka">RMSE</th><th class="angka">MAPE</th></tr></thead>
          <tbody>${baris}</tbody>
        </table></div>
        <div class="catatan">Model terbaik dipilih dari nilai MAPE terkecil, yaitu Holt-Winters Multiplikatif (${fmtDes(mapeMin)}%). Seasonal Naive adalah pembanding sederhana: prakiraan 2025 diisi dengan nilai bulan yang sama di tahun 2024.</div>
        <p class="muted"><b>MAE</b>: rata-rata selisih absolut (dalam wisman). <b>RMSE</b>: akar rata-rata selisih kuadrat, lebih peka terhadap galat besar. <b>MAPE</b>: rata-rata selisih dalam persen terhadap data aktual.</p>
      </div>
      ${ChartCard.html("grafik-eval", "Prakiraan Model dibanding Data Aktual 2025",
        "Klik nama model pada legenda untuk menampilkan atau menyembunyikan garisnya.", "tinggi")}
      ${ChartCard.html("grafik-mape", "Perbandingan MAPE", "", "pendek")}
      ${ChartCard.gambar("g2_evaluasi.png", "Gambar 2. Evaluasi model pada data uji 2025 (hasil analisis.py)")}
    `;

    const aktual2025 = DATA.model.aktual.slice(24);
    const gaya = {
      "Seasonal Naive": { c: WARNA.abu, dash: [3, 3], w: 1.5 },
      "SES": { c: WARNA.biruMuda, dash: [6, 4], w: 1.5 },
      "Holt": { c: WARNA.navy, dash: [2, 3], w: 1.5 },
      "HW Aditif": { c: WARNA.aksen, dash: [6, 3], w: 2 },
      "HW Multiplikatif": { c: WARNA.primer, dash: [], w: 3 }
    };
    const ds = [{ label: "Aktual 2025", data: aktual2025, borderColor: WARNA.teks, backgroundColor: WARNA.teks, borderWidth: 3, pointRadius: 3, tension: 0.1 }];
    Object.keys(gaya).forEach(k => ds.push({
      label: k, data: DATA.model.test_fc[k], borderColor: gaya[k].c, backgroundColor: gaya[k].c,
      borderDash: gaya[k].dash, borderWidth: gaya[k].w, pointRadius: 0, pointHoverRadius: 4, tension: 0.1
    }));
    buatChart("grafik-eval", {
      type: "line",
      data: { labels: LABEL_2026.map(l => l.replace("2026", "2025")), datasets: ds },
      options: { ...opsiDasar("Wisman per bulan"), plugins: { legend: { position: "bottom" }, tooltip: tooltipAngka() } }
    });

    buatChart("grafik-mape", {
      type: "bar",
      data: { labels: ev.map(e => e.model), datasets: [{
        label: "MAPE (%)", data: ev.map(e => e.mape),
        backgroundColor: ev.map(e => e.mape === mapeMin ? WARNA.primer : "#B7C3D6")
      }] },
      options: { responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => " MAPE: " + fmtDes(c.parsed.y) + "%" } } },
        scales: { y: { beginAtZero: true, title: { display: true, text: "MAPE (%)" }, grid: { color: WARNA.garis } }, x: { grid: { display: false } } } }
    });
  }
};
