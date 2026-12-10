const HalamanData = {
  render(root) {
    root.innerHTML = `
      <h1>Data Wisatawan</h1>
      <p class="deskripsi">Data historis bulanan kedatangan wisatawan mancanegara langsung ke Bali dan jumlah penumpang Bandara Ngurah Rai (berkas data_wisman_bali.csv).</p>
      <div class="card"><div id="tabel-data"></div>
        <div class="catatan">Data tahun 2022 ditampilkan sebagai referensi, tetapi tidak dipakai pada pemodelan karena awal 2022 masih terdampak pembatasan perjalanan pascapandemi (Januari 2022 hanya 3 kunjungan). Data 2025 berstatus sementara.</div>
      </div>`;

    const baris = DATA.wisman.map(r => ({ ...r, namaBulan: NAMA_BULAN[r.bulan - 1] }));
    DataTable.pasang(root.querySelector("#tabel-data"), {
      baris,
      perHalaman: 12,
      cariPlaceholder: "Cari bulan atau angka...",
      filter: { kunci: "tahun", label: "Tahun", pilihan: [2022, 2023, 2024, 2025] },
      teksBaris: b => `${b.tahun} ${b.namaBulan} ${b.wisman} ${fmtInt(b.wisman)} ${b.penumpang} ${fmtInt(b.penumpang)}`,
      kolom: [
        { kunci: "tahun", judul: "Tahun" },
        { kunci: "bulan", judul: "Bulan", format: (v, b) => b.namaBulan },
        { kunci: "wisman", judul: "Jumlah Wisman", angka: true, format: v => fmtInt(v) },
        { kunci: "penumpang", judul: "Penumpang Bandara Ngurah Rai", angka: true, format: v => fmtInt(v) }
      ]
    });
  }
};
