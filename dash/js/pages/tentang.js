const HalamanTentang = {
  render(root) {
    root.innerHTML = `
      <h1>Tentang Proyek</h1>
      <p class="deskripsi">Dashboard ini menampilkan hasil analisis proyek UAS tanpa mengubah perhitungan aslinya.</p>
      <div class="card">
        <h2>Informasi Proyek</h2>
        <dl class="info">
          <dt>Nama proyek</dt><dd>Sistem Prakiraan Kunjungan Wisatawan Mancanegara ke Bali</dd>
          <dt>Mata kuliah</dt><dd>Pemodelan dan Simulasi (UAS)</dd>
          <dt>Program studi</dt><dd>Informatika</dd>
          <dt>Perguruan tinggi</dt><dd>Universitas Udayana</dd>
          <dt>Sumber data</dt><dd>Statistik Pariwisata Provinsi Bali 2025, Dinas Pariwisata Provinsi Bali (Tabel 5: kedatangan wisman, sumber asli BPS Provinsi Bali; Tabel 10: penumpang Bandara Ngurah Rai, sumber asli Angkasa Pura)</dd>
        </dl>
      </div>
      <div class="card">
        <h2>Metode yang Digunakan</h2>
        <ul class="rapi">
          <li>Exponential Smoothing: SES, Holt, Holt-Winters aditif, dan Holt-Winters multiplikatif (ditulis manual dari rumus di analisis.py).</li>
          <li>Korelasi Pearson dan Spearman antara wisman dan penumpang bandara.</li>
          <li>Regresi linear sederhana dengan uji-t, selang kepercayaan 95%, dan uji Durbin-Watson.</li>
        </ul>
        <h3>Alur analisis</h3>
        <ol class="rapi">
          <li>Data dibaca dan tahun 2022 dibuang (awal 2022 masih terdampak pembatasan perjalanan).</li>
          <li>Model dilatih pada 2023–2024 (24 bulan) dan diuji pada 2025 (12 bulan).</li>
          <li>Model dengan MAPE terkecil dilatih ulang pada 36 bulan, lalu dipakai memprakirakan 2026.</li>
          <li>Korelasi dan regresi dihitung untuk wisman terhadap penumpang bandara.</li>
        </ol>
        <div class="catatan">Data tahun 2025 berstatus sementara.</div>
      </div>
      <div class="card">
        <h2>Struktur Dashboard</h2>
        <ul class="rapi">
          <li><code>data/</code>: berkas CSV dan JSON hasil analisis (tidak diubah).</li>
          <li><code>js/data.js</code>: data yang dikemas dari berkas di atas oleh <code>tools/build_data.py</code>.</li>
          <li><code>js/components/</code>: kartu ringkasan, kartu grafik, dan tabel.</li>
          <li><code>js/pages/</code>: satu berkas untuk setiap halaman.</li>
          <li><code>assets/gambar/</code>: grafik PNG asli dari analisis.py.</li>
        </ul>
      </div>
    `;
  }
};
