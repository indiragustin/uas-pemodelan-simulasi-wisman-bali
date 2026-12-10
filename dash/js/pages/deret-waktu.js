const HalamanDeretWaktu = {
  // Penjelasan metode (bahasa mudah dipahami)
  metode: [
    { kunci: "SES", nama: "Simple Exponential Smoothing (SES)",
      rumus: "L(t) = α·Y(t) + (1 − α)·L(t−1)",
      isi: "Metode paling sederhana. Prakiraan dihitung dari rata-rata tertimbang data lalu, dengan data terbaru diberi bobot paling besar. SES hanya memakai satu level, sehingga tidak menangkap tren maupun pola musiman. Cocok untuk data yang mendatar." },
    { kunci: "Holt", nama: "Holt (tren aditif)",
      rumus: "F(t+h) = L(t) + h·T(t)",
      isi: "Pengembangan SES dengan tambahan komponen tren (arah naik atau turun). Prakiraan berupa garis lurus yang melanjutkan tren terakhir. Cocok untuk data yang naik atau turun, tetapi belum memperhitungkan musim ramai dan sepi." },
    { kunci: "HW Aditif", nama: "Holt-Winters Aditif",
      rumus: "F(t+h) = L(t) + h·T(t) + S(t+h−m)",
      isi: "Menambahkan komponen musiman pada Holt. Pada versi aditif, pengaruh musim dijumlahkan ke level, jadi besarnya lonjakan musim dianggap tetap (misalnya selalu naik sekitar sekian ribu pada bulan Juli)." },
    { kunci: "HW Multiplikatif", nama: "Holt-Winters Multiplikatif",
      rumus: "F(t+h) = (L(t) + h·T(t)) × S(t+h−m)",
      isi: "Mirip versi aditif, tetapi pengaruh musim dikalikan. Lonjakan musim dianggap sebanding dengan tingkat kunjungan: ketika kunjungan meningkat, lonjakan musimnya ikut membesar. Pada data ini versi inilah yang memberi MAPE terkecil." }
  ],

  render(root) {
    root.innerHTML = `
      <h1>Analisis Deret Waktu</h1>
      <p class="deskripsi">Empat metode Exponential Smoothing dipakai untuk memprakirakan kunjungan wisman. Model dilatih dengan data 2023–2024 (24 bulan), lalu diuji pada 2025 (12 bulan). Panjang musim 12 bulan.</p>
      <div class="tabs" id="tab-metode">
        ${this.metode.map((m, i) => `<button data-k="${m.kunci}" class="${i === 0 ? "aktif" : ""}">${m.kunci}</button>`).join("")}
      </div>
      <div id="isi-metode"></div>
      ${ChartCard.gambar("g1_deret_waktu.png", "Gambar 1. Deret waktu kedatangan wisman Januari 2023 – Desember 2025")}
    `;
    const tampil = kunci => {
      const m = this.metode.find(x => x.kunci === kunci);
      const ev = DATA.evaluasi.find(e => e.model === kunci);
      hapusSemuaChart();
      root.querySelector("#isi-metode").innerHTML = `
        <div class="card">
          <div class="metode">
            <h2>${m.nama}</h2>
            <p>${m.isi}</p>
            <span class="rumus">${m.rumus}</span>
          </div>
          <dl class="info">
            <dt>Parameter terbaik</dt><dd>${ev.parameter}</dd>
            <dt>MAE / RMSE / MAPE (2025)</dt><dd>${fmtInt(ev.mae)} / ${fmtInt(ev.rmse)} / ${fmtDes(ev.mape)}%</dd>
          </dl>
        </div>
        ${ChartCard.html("grafik-metode", "Data Aktual dan Hasil " + kunci,
          "Garis biru: data aktual. Garis oranye putus-putus: nilai penyesuaian model pada data latih (2023–2024). Garis oranye tebal: prakiraan model untuk 2025.", "tinggi")}`;

      const fit = DATA.model.fitted_train[kunci];          // 24 nilai (awal bisa null)
      const fc = DATA.model.test_fc[kunci];                // 12 nilai prakiraan 2025
      const aktual = DATA.model.aktual;
      const latih = fit.concat(Array(12).fill(null));
      const uji = Array(24).fill(null).concat(fc);
      uji[23] = aktual[23]; // sambungkan garis dari titik data terakhir
      buatChart("grafik-metode", {
        type: "line",
        data: { labels: labelModel(), datasets: [
          { label: "Aktual", data: aktual, borderColor: WARNA.primer, backgroundColor: WARNA.primer, borderWidth: 2, pointRadius: 2.5, tension: 0.1 },
          { label: "Penyesuaian model (latih)", data: latih, borderColor: WARNA.aksen, borderDash: [5, 4], borderWidth: 1.5, pointRadius: 0, tension: 0.1 },
          { label: "Prakiraan 2025", data: uji, borderColor: WARNA.aksen, backgroundColor: WARNA.aksen, borderWidth: 2.5, pointRadius: 3, tension: 0.1 }
        ] },
        options: { ...opsiDasar("Wisman per bulan"), plugins: { legend: { position: "bottom" },
          tooltip: { ...tooltipAngka(), filter: (it) => !(it.datasetIndex === 2 && it.dataIndex === 23) } } }
      });
    };
    root.querySelectorAll("#tab-metode button").forEach(b => b.addEventListener("click", () => {
      root.querySelectorAll("#tab-metode button").forEach(x => x.classList.remove("aktif"));
      b.classList.add("aktif");
      tampil(b.dataset.k);
    }));
    tampil("SES");
  }
};
