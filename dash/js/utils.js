// Fungsi bantu umum: format angka, nama bulan, warna, dan pengaturan grafik.

const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const SINGKAT_BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const WARNA = {
  primer: "#2563A6", aksen: "#E99A42", teks: "#252B36", abu: "#98A2B3",
  biruMuda: "#7FA6D1", navy: "#172B4D", garis: "#E4E7EC"
};

// Format angka gaya Indonesia: 7.025.977 dan 0,919
function fmtInt(n) { return Math.round(n).toLocaleString("id-ID"); }
function fmtDes(n, d = 2) {
  return Number(n).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function fmtP(p) { return p < 0.001 ? "< 0,001" : fmtDes(p, 3); }

// Label bulan untuk sumbu grafik, contoh "Jan 2023"
function labelBulan(tahun, bulan) { return SINGKAT_BULAN[bulan - 1] + " " + tahun; }

// Data 2023-2025 (36 bulan) yang dipakai untuk pemodelan
function dataModel() { return DATA.wisman.filter(r => r.tahun >= 2023); }
function labelModel() { return dataModel().map(r => labelBulan(r.tahun, r.bulan)); }
const LABEL_2026 = SINGKAT_BULAN.map(b => b + " 2026");

// ---------- Pengaturan dasar Chart.js ----------
Chart.defaults.font.family = '"Segoe UI", Roboto, Arial, sans-serif';
Chart.defaults.font.size = 12;
Chart.defaults.color = "#4B5563";
Chart.defaults.animation = { duration: 250 };

const chartAktif = [];
function buatChart(canvasId, config) {
  const c = new Chart(document.getElementById(canvasId), config);
  chartAktif.push(c);
  return c;
}
function hapusSemuaChart() { while (chartAktif.length) chartAktif.pop().destroy(); }

// Opsi dasar yang dipakai grafik garis/scatter
function opsiDasar(judulY, judulX) {
  return {
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: { legend: { position: "bottom", labels: { boxWidth: 14, usePointStyle: false } } },
    scales: {
      x: { grid: { display: false }, title: judulX ? { display: true, text: judulX } : undefined },
      y: { grid: { color: WARNA.garis }, title: judulY ? { display: true, text: judulY } : undefined,
           ticks: { callback: v => fmtInt(v) } }
    }
  };
}
// Tooltip yang menampilkan angka berformat Indonesia
function tooltipAngka(satuan = "") {
  return { callbacks: { label: ctx => {
    if (ctx.parsed.y === null || ctx.parsed.y === undefined) return null;
    return " " + ctx.dataset.label + ": " + fmtInt(ctx.parsed.y) + satuan;
  } } };
}
