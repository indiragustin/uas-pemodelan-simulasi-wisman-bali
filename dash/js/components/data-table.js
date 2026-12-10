// Komponen tabel: pencarian, filter (opsional), urut kolom, dan halaman.
// kolom: [{kunci, judul, angka: true/false, format: fn(nilai, baris)}]
const DataTable = {
  pasang(wadah, opsi) {
    const { kolom, baris, perHalaman = 12, filter, cariPlaceholder = "Cari...", teksBaris, kelasBaris } = opsi;
    const s = { cari: "", filter: "", urut: null, arah: 1, hal: 1 };

    wadah.innerHTML = `
      <div class="toolbar">
        <input type="text" id="dt-cari" placeholder="${cariPlaceholder}" aria-label="Pencarian">
        ${filter ? `<select id="dt-filter" aria-label="${filter.label}">
            <option value="">${filter.label}: semua</option>
            ${filter.pilihan.map(p => `<option value="${p}">${p}</option>`).join("")}
          </select>` : ""}
        <span class="muted" id="dt-info"></span>
      </div>
      <div class="tabel-wrap"><table>
        <thead><tr>${kolom.map(k =>
          `<th class="sortable ${k.angka ? "angka" : ""}" data-k="${k.kunci}">${k.judul} <span class="panah"></span></th>`).join("")}</tr></thead>
        <tbody id="dt-isi"></tbody>
      </table></div>
      <div class="pager"><span id="dt-hal"></span>
        <span><button id="dt-prev">Sebelumnya</button> <button id="dt-next">Berikutnya</button></span></div>`;

    const $ = id => wadah.querySelector(id);

    function olah() {
      let r = baris.filter(b => {
        if (filter && s.filter && String(b[filter.kunci]) !== s.filter) return false;
        if (s.cari && !teksBaris(b).toLowerCase().includes(s.cari)) return false;
        return true;
      });
      if (s.urut) r = r.slice().sort((a, b) => (a[s.urut] > b[s.urut] ? 1 : a[s.urut] < b[s.urut] ? -1 : 0) * s.arah);
      return r;
    }

    function gambar() {
      const r = olah();
      const total = Math.max(1, Math.ceil(r.length / perHalaman));
      s.hal = Math.min(s.hal, total);
      const potong = r.slice((s.hal - 1) * perHalaman, s.hal * perHalaman);
      $("#dt-isi").innerHTML = potong.length ? potong.map(b =>
        `<tr class="${kelasBaris ? kelasBaris(b) : ""}">${kolom.map(k =>
          `<td class="${k.angka ? "angka" : ""}">${k.format ? k.format(b[k.kunci], b) : b[k.kunci]}</td>`).join("")}</tr>`).join("")
        : `<tr><td colspan="${kolom.length}" class="muted">Tidak ada data yang cocok.</td></tr>`;
      $("#dt-info").textContent = r.length + " baris";
      $("#dt-hal").textContent = "Halaman " + s.hal + " dari " + total;
      $("#dt-prev").disabled = s.hal <= 1;
      $("#dt-next").disabled = s.hal >= total;
      wadah.querySelectorAll("th .panah").forEach(p => {
        const k = p.parentElement.dataset.k;
        p.textContent = s.urut === k ? (s.arah === 1 ? "▲" : "▼") : "";
      });
    }

    $("#dt-cari").addEventListener("input", e => { s.cari = e.target.value.trim().toLowerCase(); s.hal = 1; gambar(); });
    if (filter) $("#dt-filter").addEventListener("change", e => { s.filter = e.target.value; s.hal = 1; gambar(); });
    $("#dt-prev").addEventListener("click", () => { s.hal--; gambar(); });
    $("#dt-next").addEventListener("click", () => { s.hal++; gambar(); });
    wadah.querySelectorAll("th.sortable").forEach(th => th.addEventListener("click", () => {
      const k = th.dataset.k;
      if (s.urut === k) s.arah = -s.arah; else { s.urut = k; s.arah = 1; }
      gambar();
    }));
    gambar();
  }
};
