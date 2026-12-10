const HalamanPrakiraan = {
  render(root) {
    const h = DATA.hasil;
    const fc = DATA.prakiraan;
    const nilai = fc.map(r => r.nilai);
    const maks = Math.max(...nilai), min = Math.min(...nilai);
    const bMaks = fc.find(r => r.nilai === maks).bulan, bMin = fc.find(r => r.nilai === min).bulan;
    const baris = fc.map(r => {
      const kelas = r.nilai === maks ? "tinggi" : r.nilai === min ? "terbaik" : "";
      const tanda = r.nilai === maks ? '<span class="badge aksen">Tertinggi</span>' : r.nilai === min ? '<span class="badge">Terendah</span>' : "";
      return `<tr class="${kelas}"><td>${r.bulan}${tanda}</td><td class="angka">${fmtInt(r.nilai)}</td></tr>`;
    }).join("");
    const selisih = (h.prakiraan_2026_total - h.tahunan[2025]) / h.tahunan[2025] * 100;

    root.innerHTML = `
      <h1>Prakiraan 2026</h1>
      <p class="deskripsi">Prakiraan kunjungan wisman Januari–Desember 2026 memakai model Holt-Winters Multiplikatif yang dilatih ulang pada seluruh data 2023–2025 (36 bulan).</p>
      <div class="grid k3">
        ${StatCard.html("Total prakiraan 2026", fmtInt(h.prakiraan_2026_total), "wisatawan mancanegara")}
        ${StatCard.html("Prakiraan tertinggi", bMaks, fmtInt(maks) + " wisman")}
        ${StatCard.html("Prakiraan terendah", bMin, fmtInt(min) + " wisman")}
      </div>
      ${ChartCard.html("grafik-prakiraan", "Data Aktual 2023–2025 dan Prakiraan 2026",
        "Garis biru: data aktual. Garis oranye putus-putus: prakiraan 2026.", "tinggi")}
      <div class="grid k2">
        <div class="card">
          <h2>Tabel Prakiraan Bulanan</h2>
          <div class="tabel-wrap"><table>
            <thead><tr><th>Bulan</th><th class="angka">Prakiraan wisman</th></tr></thead>
            <tbody>${baris}
              <tr><td><b>Total 2026</b></td><td class="angka"><b>${fmtInt(h.prakiraan_2026_total)}</b></td></tr></tbody>
          </table></div>
        </div>
        <div class="card">
          <h2>Catatan Hasil</h2>
          <ul class="rapi">
            <li>Total prakiraan 2026 sekitar ${fmtDes(Math.abs(selisih))}% ${selisih >= 0 ? "lebih tinggi" : "lebih rendah"} dibanding total aktual 2025 (${fmtInt(h.tahunan[2025])}).</li>
            <li>Puncak kunjungan diprakirakan pada ${bMaks}.</li>
            <li>Pembanding: data BPS Bali Januari–September 2026 adalah ${fmtInt(h.aktual_jan_sep_2026)} kunjungan, sedangkan prakiraan model untuk periode yang sama ${fmtInt(h.prakiraan_jan_sep_2026)}. Prakiraan lebih tinggi ${fmtDes(Math.abs(h.galat_jan_sep_2026_persen))}%.</li>
          </ul>
          <p class="muted">Data pembanding tidak dipakai saat pemodelan.</p>
        </div>
      </div>
      ${ChartCard.gambar("g3_prakiraan_2026.png", "Gambar 3. Prakiraan kunjungan wisman tahun 2026 (hasil analisis.py)")}
    `;

    const aktual = DATA.model.aktual;
    const labels = labelModel().concat(LABEL_2026);
    const dsAktual = aktual.concat(Array(12).fill(null));
    const dsFc = Array(36).fill(null).concat(nilai);
    dsFc[35] = aktual[35]; // penyambung garis dari Des 2025
    buatChart("grafik-prakiraan", {
      type: "line",
      data: { labels, datasets: [
        { label: "Aktual 2023–2025", data: dsAktual, borderColor: WARNA.primer, backgroundColor: WARNA.primer, borderWidth: 2, pointRadius: 2.5, tension: 0.1 },
        { label: "Prakiraan 2026", data: dsFc, borderColor: WARNA.aksen, backgroundColor: WARNA.aksen, borderDash: [6, 4], borderWidth: 2.5, pointRadius: 3, tension: 0.1 }
      ] },
      options: { ...opsiDasar("Wisman per bulan"), plugins: { legend: { position: "bottom" },
        tooltip: { ...tooltipAngka(), filter: it => !(it.datasetIndex === 1 && it.dataIndex === 35) } } }
    });
  }
};
