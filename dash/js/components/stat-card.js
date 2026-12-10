// Komponen kartu ringkasan: label kecil, nilai besar, keterangan.
const StatCard = {
  html(label, nilai, ket = "") {
    return `<div class="card stat">
      <div class="label">${label}</div>
      <div class="nilai">${nilai}</div>
      ${ket ? `<div class="ket">${ket}</div>` : ""}
    </div>`;
  }
};
