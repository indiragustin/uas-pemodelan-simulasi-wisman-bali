// Komponen kartu berisi judul, keterangan, dan kanvas grafik.
// Setelah html() dimasukkan ke halaman, panggil buatChart(id, config).
const ChartCard = {
  html(id, judul, ket = "", ukuran = "") {
    return `<div class="card">
      <h2>${judul}</h2>
      ${ket ? `<p class="muted">${ket}</p>` : ""}
      <div class="chart-box ${ukuran}"><canvas id="${id}"></canvas></div>
    </div>`;
  },
  // Gambar hasil asli dari analisis.py, dilipat agar halaman tetap ringkas
  gambar(berkas, keterangan) {
    return `<details class="card">
      <summary>Lihat grafik asli dari analisis.py (${berkas})</summary>
      <figure style="margin-top:12px">
        <img src="assets/gambar/${berkas}" alt="${keterangan}">
        <figcaption>${keterangan}</figcaption>
      </figure>
    </details>`;
  }
};
