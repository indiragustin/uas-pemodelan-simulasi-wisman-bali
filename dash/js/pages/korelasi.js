const HalamanKorelasi = {
  render(root) {
    const k = DATA.hasil.korelasi;
    root.innerHTML = `
      <h1>Korelasi</h1>
      <p class="deskripsi">Hubungan antara jumlah kunjungan wisman dan jumlah penumpang Bandara Ngurah Rai, data bulanan Januari 2023 – Desember 2025 (n = ${DATA.hasil.n_data}).</p>
      <div class="grid k2">
        ${StatCard.html("Korelasi Pearson (r)", fmtDes(k.pearson_r, 3), "p-value " + fmtP(k.pearson_p))}
        ${StatCard.html("Korelasi Spearman (ρ)", fmtDes(k.spearman_rho, 3), "p-value " + fmtP(k.spearman_p))}
      </div>
      ${ChartCard.html("grafik-korelasi", "Diagram Pencar: Penumpang Bandara dan Wisman",
        "Setiap titik adalah satu bulan. Arahkan kursor untuk melihat bulan dan nilainya.", "tinggi")}
      <div class="card">
        <h2>Interpretasi</h2>
        <ul class="rapi">
          <li>Korelasi Pearson ${fmtDes(k.pearson_r, 3)} mengukur kekuatan hubungan linear. Nilainya mendekati 1, jadi hubungannya positif dan sangat kuat: ketika penumpang bandara bertambah, kunjungan wisman cenderung bertambah.</li>
          <li>Korelasi Spearman ${fmtDes(k.spearman_rho, 3)} mengukur kesesuaian urutan (peringkat) data. Nilainya juga tinggi dan hampir sama dengan Pearson, sehingga hubungan ini tidak hanya dipengaruhi beberapa data ekstrem.</li>
          <li>Kedua p-value sangat kecil (di bawah 0,001), jadi hubungan ini signifikan secara statistik.</li>
        </ul>
        <div class="catatan">Korelasi menunjukkan keterkaitan, bukan sebab-akibat. Penumpang bandara juga mencakup wisatawan domestik dan penduduk lokal, sehingga angkanya bukan pengganti langsung jumlah wisman.</div>
      </div>
    `;

    const d = dataModel();
    buatChart("grafik-korelasi", {
      type: "scatter",
      data: { datasets: [{
        label: "Data bulanan", data: d.map(r => ({ x: r.penumpang / 1e6, y: r.wisman / 1e3, bulan: labelBulan(r.tahun, r.bulan) })),
        backgroundColor: WARNA.primer, pointRadius: 4.5, pointHoverRadius: 6
      }] },
      options: { responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c =>
          ` ${c.raw.bulan}: ${fmtDes(c.raw.x, 3)} juta penumpang, ${fmtDes(c.raw.y, 1)} ribu wisman` } } },
        scales: {
          x: { title: { display: true, text: "Penumpang Bandara Ngurah Rai (juta/bulan)" }, grid: { color: WARNA.garis } },
          y: { title: { display: true, text: "Kunjungan wisman (ribu/bulan)" }, grid: { color: WARNA.garis } } } }
    });
  }
};
