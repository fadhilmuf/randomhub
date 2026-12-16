// Kamar isometrik. x ke kanan bawah, y ke kiri bawah, z ke atas.
const KAYU = ['#d79a63', '#8d5b44', '#a56b4c'];  // atas, kiri, kanan
const kamar = {
  N: 92, D: 64, x: 0, y: 0,

  P(x, y, z) { return [this.x + (x - y), this.y + (x + y) / 2 - z - 6]; },
  bid(p, c) { poly(p.map(a => this.P(...a)), c); },
  alas(x, y, z, w, d, c) { this.bid([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], c); },
  kotak(x, y, z, w, d, h, c) {
    this.bid([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], c[1]);
    this.bid([[x + w, y + d, z], [x + w, y, z], [x + w, y, z + h], [x + w, y + d, z + h]], c[2]);
    this.alas(x, y, z + h, w, d, c[0]);
  },
  dkiri(a, b, c, d, w) { this.bid([[0, a, c], [0, b, c], [0, b, d], [0, a, d]], w); },   // bidang di dinding kiri
  dkanan(a, b, c, d, w) { this.bid([[a, 0, c], [b, 0, c], [b, 0, d], [a, 0, d]], w); },  // bidang di dinding kanan

  // Benda yang dapat menjadi pintu proyek. "di" = titik bawah tengah, "uk" = lebar dan tinggi area sentuh.
  benda: {
    buku: { di: [55, 13, 24], uk: [28, 19], gambar() {
      const k = kamar; k.kotak(48, 7, 24, 12, 13, 3, ['#b8435a', '#fff1d8', '#e9d6b8']); k.alas(50, 9, 27.2, 8, 9, '#d8566d'); k.alas(52, 11, 27.4, 4, 5, '#ffd98a');
    } },
    radio: { di: [11, 24, 21], uk: [32, 25], gambar() {
      const k = kamar; k.kotak(5, 12, 20, 11, 24, 13, ['#f07c62', '#b5402f', '#dd5a48']);
      [18, 30].forEach((y, i) => { const p = k.P(16, y, 26); ell(p[0], p[1], 3, 4, '#3a2433'); ell(p[0], p[1], 1, !diam && Math.sin(T * 8 + i) > 0 ? 2 : 1, '#ffd98a'); });
      const a = k.P(16, 24, 30), h = k.P(10, 16, 33), i = k.P(10, 32, 33); R(a[0] - 2, a[1], 4, 3, '#fff1cf');
      poly([[h[0], h[1] - 5], [h[0] + 1, h[1] - 5], [i[0] + 1, i[1] - 5], [i[0], i[1] - 5]], '#5b2430'); poly([[h[0], h[1] - 5], [h[0], h[1] - 3], [i[0], i[1] - 3], [i[0], i[1] - 5]], '#5b2430');
      R(h[0] - 1, h[1] - 5, 2, 6, '#5b2430'); R(i[0], i[1] - 5, 2, 6, '#5b2430');
    } },
    celengan: { di: [76, 64, 11], uk: [26, 21], gambar() {
      const p = kamar.P(76, 65, 11), goyang = aktif?.benda === 'celengan' && !diam ? Math.round(Math.sin(T * 22)) : 0; celengan(p[0] - 8 + goyang, p[1] - 13);
    } },
    kucing: { di: [17, 78, 13], uk: [24, 16], gambar() { const p = kamar.P(17, 78, 14); kucing(p[0] - 9, p[1] - 8); } },
    tanaman: { di: [84, 26, 0], uk: [20, 26], gambar() { const p = kamar.P(84, 26, 0); tanaman(p[0] - 7, p[1] - 21); } },
    lukisan: { di: [0, 60, 30], uk: [24, 36], gambar() { const k = kamar; k.dkiri(50, 70, 34, 56, '#7d5040'); k.dkiri(52, 68, 36, 54, '#f6c9b8'); k.dkiri(52, 68, 36, 42, '#e07a84'); k.dkiri(57, 63, 42, 48, '#fff0a8'); } },
  },
  area(nama) { const b = this.benda[nama], p = this.P(...b.di); return { x: p[0] - b.uk[0] / 2, y: p[1] - b.uk[1], w: b.uk[0], h: b.uk[1] }; },

  jendela() {
    this.dkanan(45, 83, 29, 60, '#7d5040'); this.dkanan(46, 82, 30, 59, '#fff4e0');
    g.save(); g.beginPath(); [[48, 32], [80, 32], [80, 58], [48, 58]].forEach((a, i) => { const p = this.P(a[0], 0, a[1]); i ? g.lineTo(...p) : g.moveTo(...p); }); g.clip();
    [['#dcf1e6', '#ffc48f', '#9069b4'], ['#b9e4f0', '#ffab8c', '#5a5bb4'], ['#98d5f0', '#e58fa0', '#3a4aa0'], ['#7cc7ee', '#a97bb8', '#2b3a8c']].forEach((a, i) => this.dkanan(48, 80, 32 + i * 6.5, 38.5 + i * 6.5, mix3(...a, n)));
    if (n > .5) [[52, 50], [58, 54], [63, 46], [76, 43], [55, 56]].forEach(s => { const p = this.P(s[0], 0, s[1]); R(p[0], p[1], 1, 1, '#fff'); });
    // Matahari turun di balik gedung, lalu bulan naik.
    let p = this.P(70, 0, 51 - n * 34); ell(p[0], p[1], 4, 4, mix('#fff0a8', '#ff9a5c', Math.min(1, n * 2)));
    p = this.P(70, 0, 17 + n * 34); ell(p[0], p[1], 3, 3, '#fffbe0');
    for (let i = 0; i < 5; i++) this.dkanan(48 + i * 6.4, 53 + i * 6.4, 32, 36 + acak(i) * 9, mix3('#7fb0c6', '#8d6a8f', '#232a66', n));
    if (n > .5) for (let i = 0; i < 5; i++) { p = this.P(50 + i * 6.4, 0, 35 + acak(i + 4) * 3); R(p[0], p[1], 1, 1, '#ffd77a'); }
    g.restore();
    this.dkanan(63, 65, 31, 58, '#fff4e0'); this.dkanan(47, 81, 44, 46, '#fff4e0');
  },

  gambar() {
    const { N, D } = this, awal = this.y; let p;
    g.globalAlpha = .13; ell(this.x, this.y + N / 2 + 22, 74, 14, '#3a2433'); g.globalAlpha = 1;
    if (!diam) this.y += Math.round(Math.sin(T * 1.2) * 1.5);  // kamar melayang pelan
    // Lantai dan dinding
    this.kotak(-4, -4, -9, N + 6, N + 6, 9, ['#8d5b44', '#6f4636', '#8d5b44']);
    for (let i = 0; i < 12; i++) this.alas(0, i * N / 12, 0, N, N / 12, i % 2 ? '#d8a173' : '#cc9365');
    this.bid([[-4, -4, 0], [-4, N + 2, 0], [-4, N + 2, D], [-4, -4, D]], '#8d5b44');
    this.dkiri(0, N + 2, 0, D, '#9ccfc6'); this.dkanan(0, N + 2, 0, D, '#c3e6da');
    for (let i = 0; i < 6; i++) { this.dkiri(i * 16 + 5, i * 16 + 9, 0, D, '#8fc4bb'); this.dkanan(i * 16 + 5, i * 16 + 9, 0, D, '#b5dccf'); }
    this.dkiri(0, N + 2, 0, 5, '#e9dcc3'); this.dkanan(0, N + 2, 0, 5, '#fff4e0');
    this.bid([[-4, -4, D], [N + 2, -4, D], [N + 2, 0, D], [0, 0, D], [0, N + 2, D], [-4, N + 2, D]], '#fff4e0');
    this.jendela(); this.benda.lukisan.gambar();
    this.kotak(0, 72, 36, 8, 20, 2, KAYU);
    ['#d8566d', '#f0b65a', '#5c93a8', '#e9dcc3'].forEach((c, i) => this.kotak(1, 74 + i * 4, 38, 6, 3, 9 + (i % 2) * 2, [c, c, mix('#3a2433', '#f0b65a', .35)]));
    // Karpet
    p = this.P(50, 56, 0); ell(p[0], p[1], 33, 16, '#8e4257'); ell(p[0], p[1], 31, 15, '#e07a84'); ell(p[0], p[1], 25, 12, '#f6c9b8'); ell(p[0], p[1], 21, 10, '#e9929a');
    // Lemari
    this.kotak(2, 8, 0, 18, 32, 20, ['#c98f62', '#6f4636', '#8d5b44']);
    [[10, 23], [25, 38]].forEach(a => this.bid([[20, a[0], 3], [20, a[1], 3], [20, a[1], 17], [20, a[0], 17]], '#a56b4c'));
    // Meja
    this.kotak(40, 2, 0, 3, 20, 22, KAYU); this.kotak(86, 2, 0, 3, 20, 22, KAYU); this.kotak(39, 1, 22, 51, 22, 3, ['#d79a63', '#8d5b44', '#b97648']);
    p = this.P(84, 9, 25); lampu(p[0] - 4, p[1] - 13); this.kotak(76, 5, 25, 4, 4, 6, ['#a7d0de', '#39698a', '#4f86a8']);
    // Kasur
    this.kotak(2, 48, 0, 30, 42, 7, ['#7d5040', '#5c3a30', '#7d5040']); this.kotak(3, 49, 7, 28, 40, 5, ['#fffaf0', '#dfd3c6', '#efe5d8']);
    this.kotak(6, 51, 12, 20, 10, 3, ['#ffffff', '#cfdbe6', '#e4edf4']); this.kotak(2, 64, 8, 30, 26, 6, ['#4f86a8', '#2f5d7c', '#39698a']); this.alas(2, 64, 14.2, 30, 4, '#a7d0de');
    this.kotak(62, 25, 0, 12, 11, 11, ['#f0b65a', '#b97a2e', '#d39440']);
    this.benda.buku.gambar(); this.benda.radio.gambar(); this.benda.kucing.gambar();
    p = this.P(46, 58, 0); tokoh(p[0], p[1]);
    this.kotak(66, 55, 0, 20, 20, 11, KAYU); this.benda.celengan.gambar(); this.benda.tanaman.gambar();
    p = this.P(16, 24, 40); nada(p[0] - 3, p[1], mix('#fff3b0', '#ffe08a', n));
    p = this.P(77, 65, 24); koinJatuh(p[0] + 1, p[1] + 3, 12);
    this.y = awal;
  },

  cahaya() {  // titik tengah dan jari-jari cahaya pada malam hari
    const t = (x, y, z, r) => { const p = this.P(x, y, z); return [p[0], p[1], r]; };
    return [t(84, 9, 30, 62), t(16, 24, 26, 30), t(76, 65, 18, 28)];
  },
};
