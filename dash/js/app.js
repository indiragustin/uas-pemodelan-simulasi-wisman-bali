// Navigasi sidebar sederhana berbasis hash (#/dashboard, #/data, dst.).
const MENU = [
  { id: "dashboard", judul: "Dashboard", halaman: HalamanDashboard },
  { id: "data", judul: "Data Wisatawan", halaman: HalamanData },
  { id: "deret-waktu", judul: "Analisis Deret Waktu", halaman: HalamanDeretWaktu },
  { id: "evaluasi", judul: "Evaluasi Model", halaman: HalamanEvaluasi },
  { id: "prakiraan", judul: "Prakiraan 2026", halaman: HalamanPrakiraan },
  { id: "korelasi", judul: "Korelasi", halaman: HalamanKorelasi },
  { id: "regresi", judul: "Regresi Linear", halaman: HalamanRegresi },
  { id: "tentang", judul: "Tentang Proyek", halaman: HalamanTentang }
];

function tampilkanHalaman() {
  const id = (location.hash.replace("#/", "") || "dashboard");
  const menu = MENU.find(m => m.id === id) || MENU[0];
  hapusSemuaChart();
  document.getElementById("konten").innerHTML = "";
  menu.halaman.render(document.getElementById("konten"));
  document.title = menu.judul + " - Prakiraan Wisman Bali";
  document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("aktif", a.dataset.id === menu.id));
  window.scrollTo(0, 0);
}

document.getElementById("nav").innerHTML = MENU.map(m =>
  `<li><a href="#/${m.id}" data-id="${m.id}">${m.judul}</a></li>`).join("");
window.addEventListener("hashchange", tampilkanHalaman);
tampilkanHalaman();
