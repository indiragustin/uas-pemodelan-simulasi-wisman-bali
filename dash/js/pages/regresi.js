const HalamanRegresi = {
  render(root) {
    const r = DATA.hasil.regresi;
    root.innerHTML = `
      <h1>Regresi Linear</h1>
      <p class="deskripsi">Regresi linear sederhana untuk memprakirakan kunjungan wisman (Y) dari jumlah penumpang Bandara Ngurah Rai (X).</p>

      <div class="card">
        <h2>Persamaan Regresi</h2>
        <div class="persamaan">Y = ${fmtDes(r.intercept_ribu)} + ${fmtDes(r.slope_ribu_per_juta)}X</div>
        <p class="muted" style="margin-top:6px">Y dalam ribu wisman per bulan, X dalam juta penumpang per bulan.</p>
      </div>

      <div class="grid k4">
        ${StatCard.html("R²", fmtDes(r.r2, 3), "Variasi wisman yang dijelaskan model")}
        ${StatCard.html("Durbin-Watson", fmtDes(r.durbin_watson, 3), "Uji autokorelasi residual")}
        ${StatCard.html("t hitung", fmtDes(r.t_hitung), "t kritis " + fmtDes(r.t_kritis) + " (db = " + r.df + ")")}
        ${StatCard.html("Selang 95% kemiringan", fmtDes(r.ci95_slope[0], 1) + " – " + fmtDes(r.ci95_slope[1], 1), "Koefisien X")}
      </div>

      ${ChartCard.html("grafik-regresi", "Diagram Pencar dan Garis Regresi", "Titik: data bulanan 2023–2025. Garis oranye: garis regresi.", "tinggi")}
      ${ChartCard.html("grafik-residual", "Residual Model Regresi per Bulan",
        "Residual = nilai aktual dikurangi nilai dari garis regresi (dalam ribu wisman).", "pendek")}

      <div class="card">
        <h2>Penjelasan Singkat</h2>
        <ul class="rapi">
          <li><b>Kemiringan ${fmtDes(r.slope_ribu_per_juta)}</b>: setiap tambahan 1 juta penumpang per bulan diikuti kenaikan sekitar ${fmtDes(r.slope_ribu_per_juta, 0)} ribu wisman.</li>
          <li><b>Contoh</b>: dengan ${fmtDes(r.contoh_x_juta, 1)} juta penumpang, model memperkirakan sekitar ${fmtDes(r.contoh_y_ribu)} ribu wisman.</li>
          <li><b>R² = ${fmtDes(r.r2, 3)}</b>: sekitar ${fmtDes(r.r2 * 100, 1)}% variasi kunjungan wisman dapat dijelaskan oleh jumlah penumpang bandara.</li>
          <li><b>Uji-t</b>: t hitung (${fmtDes(r.t_hitung)}) lebih besar dari t kritis (${fmtDes(r.t_kritis)}), jadi pengaruh penumpang bandara signifikan.</li>
          <li><b>Galat model</b>: RMSE ${fmtDes(r.rmse_ribu)} ribu wisman dan MAPE ${fmtDes(r.mape)}%.</li>
        </ul>
        <div class="catatan"><b>Perhatikan:</b> nilai Durbin-Watson ${fmtDes(r.durbin_watson, 3)} jauh di bawah 2, artinya residual berautokorelasi positif (galat bulan ini cenderung mirip bulan sebelumnya, terlihat pada pola residual di atas). Karena itu hasil uji-t dan selang kepercayaan sebaiknya dibaca dengan hati-hati. Persamaan tetap berguna sebagai gambaran hubungan kedua variabel.</div>
      </div>
      ${ChartCard.gambar("g4_regresi.png", "Gambar 4. Regresi linier wisman terhadap penumpang bandara (hasil analisis.py)")}
      ${ChartCard.gambar("g5_residual.png", "Gambar 5. Residual model regresi per bulan (hasil analisis.py)")}
    `;

    const m = DATA.model;
    const xmin = Math.min(...m.x), xmax = Math.max(...m.x);
    const garis = [xmin, xmax].map(x => ({ x, y: r.intercept_ribu + r.slope_ribu_per_juta * x }));
    const bulan = labelModel();
    buatChart("grafik-regresi", {
      type: "scatter",
      data: { datasets: [
        { label: "Data bulanan", data: m.x.map((x, i) => ({ x, y: m.yy[i], bulan: bulan[i] })), backgroundColor: WARNA.primer, pointRadius: 4.5, pointHoverRadius: 6 },
        { label: "Garis regresi", type: "line", data: garis, borderColor: WARNA.aksen, borderWidth: 2.5, pointRadius: 0, fill: false }
      ] },
      options: { responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: c => c.datasetIndex === 0
          ? ` ${c.raw.bulan}: ${fmtDes(c.raw.x, 3)} juta penumpang, ${fmtDes(c.raw.y, 1)} ribu wisman`
          : ` Garis regresi: ${fmtDes(c.parsed.y, 1)} ribu wisman` } } },
        scales: {
          x: { title: { display: true, text: "Penumpang Bandara Ngurah Rai (juta/bulan)" }, grid: { color: WARNA.garis } },
          y: { title: { display: true, text: "Kunjungan wisman (ribu/bulan)" }, grid: { color: WARNA.garis } } } }
    });

    buatChart("grafik-residual", {
      type: "bar",
      data: { labels: bulan, datasets: [{
        label: "Residual (ribu)", data: m.resid,
        backgroundColor: m.resid.map(v => v >= 0 ? WARNA.primer : WARNA.aksen)
      }] },
      options: { responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => " Residual: " + fmtDes(c.parsed.y, 1) + " ribu" } } },
        scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 12 } },
                  y: { title: { display: true, text: "Residual (ribu)" }, grid: { color: WARNA.garis } } } }
    });
  }
};
