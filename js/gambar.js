// Alat gambar pixel dan gambar kecil (tokoh, kucing, celengan, dan lainnya).
const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kanvas = () => document.createElement('canvas').getContext('2d');
let g = null;      // kanvas yang sedang digambari
let T = 0;         // waktu animasi, dalam detik
let n = 0;         // 0 = siang, 1 = malam
let aktif = null;  // benda yang sedang disorot

const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

function ell(cx, cy, rx, ry, c) {
  g.fillStyle = c; cx = Math.round(cx); cy = Math.round(cy);
  for (let y = -ry; y <= ry; y++) {
    const h = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + .5) ** 2))));
    g.fillRect(cx - h, cy + Math.round(y), h * 2 + 1, 1);
  }
}

// Segi banyak tanpa tepi halus, supaya tetap terlihat pixel.
function poly(p, c) {
  g.fillStyle = c;
  const ys = p.map(a => a[1]), a = Math.floor(Math.min(...ys)), b = Math.ceil(Math.max(...ys));
  for (let y = a; y < b; y++) {
    const x = [], m = y + .5;
    p.forEach((q, i) => { const r = p[(i + 1) % p.length]; if ((q[1] <= m) !== (r[1] <= m)) x.push(q[0] + (m - q[1]) * (r[0] - q[0]) / (r[1] - q[1])); });
    x.sort((i, j) => i - j);
    for (let i = 0; i + 1 < x.length; i += 2) { const l = Math.round(x[i]), r = Math.round(x[i + 1]); if (r > l) g.fillRect(l, y, r - l, 1); }
  }
}

function spr(m, p, x, y) {
  x = Math.round(x); y = Math.round(y);
  m.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = p[r[i]]; if (c) { g.fillStyle = c; g.fillRect(x + i, y + j, 1, 1); } } });
}

const hx = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number);
const mix = (a, b, k) => { const p = hx(a), q = hx(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * k))})`; };
const mix3 = (a, b, c, k) => k < .5 ? mix(a, b, k * 2) : mix(b, c, k * 2 - 1);  // siang, senja, malam
const acak = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };

const W_TOKOH = { k: '#3a2433', h: '#70402f', H: '#95593f', s: '#f6cba5', e: '#2b1b28', b: '#ec9c8a', t: '#e8b04a', T: '#c98a2e', p: '#46507c', w: '#fffaf0' };
const KEPALA = ['....kkkkkk....', '..kkhhhhhhkk..', '.khhHHhhhhhhk.', '.khHhhhhhhhhk.', 'khhhhhhhhhhhhk', 'khhshhsshhshhk', 'khsssssssssshk'];
const MELEK = ['khsesssssseshk', 'khsesssssseshk', '.kbssssssssbk.'], KEDIP = ['khsssssssssshk', 'khsesssssseshk', '.kbssssssssbk.'];
const BADAN = ['..kkksssskkk..', '.kttttttttttk.', 'kskttttttttksk', 'kskTttttttTksk', '.kkTTTTTTTTkk.', '..kppppppppk..', '..kpppkkpppk..', '..kwwk..kwwk..', '...kk....kk...'];
function tokoh(x, y) {
  g.globalAlpha = .22; ell(x, y, 7, 2, '#20142a'); g.globalAlpha = 1;
  spr([...KEPALA, ...(T % 4 < .15 ? KEDIP : MELEK), ...BADAN], W_TOKOH, x - 7, y - 19);
}

function kucing(x, y) {
  const merem = T % 5 < .3 || T % 9 > 6;
  spr(['..k....k...........', '..kk..kk.......kk..', '..kkkkkk........kk.', '.kkkkkkkk.......kk.', merem ? '.kdkkdkkkkkkk..kk.' : '.kykkykkkkkkk..kk.', '.kkkppkkkkkkkkkkkk.', '..kkkkkkkkkkkkkkk..', '..kkkkkkkkkkkkkkk..', '..kkkkkkkkkkkkkkk..', '..kk.kk....kk.kk...'],
    { k: '#3d3747', y: '#f6cf5a', d: '#201b28', p: '#e79aa3' }, x, y - 1);
}

const celengan = (x, y) => spr(['...oo....oo......', '..oPPooooPPoo....', '..oPPPPPPPkkPoo..', '.oPPPPPPPPPPPPPo.', 'oPPoPPPPPPPPPPPoo', 'oSSoPPPPPPPPPPPPo', 'SDSDPPPPPPPPPPPPo', 'oSSSPPPPPPPPPPPpo', '.oPbbPPPPPPPPPppo', '.oPPPPPPPPPPPppo.', '..oPPPPPPPPpppo..', '..oppoooooppoo...', '..oooo...oooo....'],
  { o: '#8c3b55', P: '#f7a8b5', p: '#dd8399', S: '#ffd0d4', D: '#8c3b55', k: '#6d2a42', b: '#f0808f' }, x, y);

function koinJatuh(x, y, j) {
  if (diam) return;
  const p = (T * .7) % 1.6;
  if (p < 1) { R(x, y - j + p * p * j, 4, 4, '#f7c948'); R(x + 1, y - j + p * p * j + 1, 1, 2, '#fff3bd'); }
}

function nada(x, y, c) {
  if (diam) return;
  for (let i = 0; i < 2; i++) {
    const p = (T * .45 + i * .5) % 1, a = x + i * 9 + Math.sin(p * 7) * 3, b = y - p * 20;
    g.globalAlpha = 1 - p; R(a + 3, b - 6, 1, 6, c); R(a + 3, b - 6, 3, 2, c); R(a, b - 1, 4, 3, c); g.globalAlpha = 1;
  }
}

function lampu(x, y) {
  R(x + 3, y + 5, 2, 7, '#6b4a3d'); R(x, y + 12, 8, 2, '#6b4a3d'); R(x + 1, y, 6, 2, '#f3c45e'); R(x, y + 2, 8, 3, '#f7d780');
  if (n > .3) R(x + 2, y + 5, 4, 1, '#fffbe0');
}

function tanaman(x, y) {
  R(x + 2, y + 14, 10, 9, '#c86a44'); R(x + 1, y + 13, 12, 3, '#df8258'); R(x + 3, y + 21, 8, 2, '#9c4c30');
  [[7, 0, 3, 14], [2, 4, 3, 9], [11, 3, 3, 10], [4, 2, 3, 9], [0, 8, 4, 4], [10, 8, 5, 3]].forEach((a, i) => R(x + a[0] - 1, y + a[1], a[2], a[3], i % 2 ? '#4f9a68' : '#6bb57d'));
}

function matahari(x, y, r) {
  const a = mix('#ffd25e', '#ff8a5c', Math.min(1, n * 2)), b = mix('#ffe99a', '#ffc078', Math.min(1, n * 2)), j = r + 4 + (diam ? 0 : Math.floor(T * 2) % 2), p = Math.max(3, Math.round(r * .35)), m = Math.round(j * .74);
  [[0, -j, 2, p], [0, j, 2, p], [-j, 0, p, 2], [j, 0, p, 2]].forEach(q => R(x + q[0] - q[2] / 2, y + q[1] - q[3] / 2, q[2], q[3], a));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => R(x + q[0] * m - 1, y + q[1] * m - 1, 3, 3, a));
  ell(x, y, r, r, a); ell(x - 1, y - 1, Math.round(r * .68), Math.round(r * .68), b);
}

function bulan(x, y, r) {
  ell(x, y, r, r, '#e6dcb2'); ell(x - 1, y - 1, r - 1, r - 1, '#fbf4d4');
  ell(x - r * .35, y - r * .2, Math.round(r * .2), Math.round(r * .2), '#ddd2a6'); ell(x + r * .3, y + r * .35, Math.round(r * .25), Math.round(r * .2), '#ddd2a6'); R(x + r * .2, y - r * .5, 2, 2, '#ddd2a6');
}
