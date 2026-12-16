// Ukuran layar, kamera, siang dan malam, dialog, dan perpindahan ke proyek.
const $ = id => document.getElementById(id), akar = document.documentElement;
const cv = $('kamar'), lapis = $('benda'), dlg = $('dialog');
const ruang = kanvas(), sinar = kanvas(), salin = kanvas(), sorot = kanvas(), garis = kanvas();
const DETIK_TEMA = 2.6, DETIK_PINDAH = 1.5;
let W = 0, H = 0, S = 1, dekat = false, pusat = 0, waktu = 0, pindah = null;
const kam = { x: 0, kx: 0 };  // geseran kamera: sekarang dan tujuan

// --- Siang dan malam ---
const gelapkah = matchMedia('(prefers-color-scheme: dark)');
const simpanan = () => { try { const t = localStorage.getItem('tema'); return t === 'gelap' || t === 'terang' ? t : ''; } catch { return ''; } };
const malam = () => akar.dataset.tema === 'gelap';
function pasangTema(t) {
  akar.dataset.tema = t; $('tema').setAttribute('aria-label', t === 'gelap' ? 'Ganti ke siang' : 'Ganti ke malam');
  document.querySelector('meta[name=theme-color]').content = t === 'gelap' ? '#12122a' : '#ffffff';
}
$('tema').onclick = () => { const t = malam() ? 'terang' : 'gelap'; try { localStorage.setItem('tema', t); } catch {} pasangTema(t); };
gelapkah.addEventListener('change', () => simpanan() || pasangTema(gelapkah.matches ? 'gelap' : 'terang'));
addEventListener('storage', e => e.key === 'tema' && pasangTema(simpanan() || (gelapkah.matches ? 'gelap' : 'terang')));

// Langit di luar kamar. Matahari turun ke satu sisi, bulan naik dari sisi lain dan berhenti di tempatnya.
function langit() {
  const atas = mix3('#ffffff', '#9a82c4', '#12122a', n), bawah = mix3('#ffffff', '#ffbe94', '#262350', n), L = 9;
    for (let i = 0; i < L; i++) R(0, Math.floor(i * H / L), W, Math.ceil(H / L) + 1, mix(atas, bawah, i / (L - 1)));
  for (let i = 0; i < W * H / 420; i++) {
    const kedip = diam ? 1 : .6 + Math.sin(T * 2 + i) * .4; g.globalAlpha = Math.max(0, (n - .55) / .45) * kedip;
    const x = acak(i) * W, y = acak(i + 70) * H, q = i % 9 ? 1 : 2; if (g.globalAlpha > .02) R(x, y, q, q, '#fff6d8');
  }
  g.globalAlpha = 1;
  const r = dekat ? 8 : 11, t = d => { const s = d * Math.PI / 180; return [W / 2 + Math.cos(s) * W * (dekat ? .46 : .44), H * .62 - Math.sin(s) * H * (dekat ? .55 : .5)]; };
  const k = t(dekat ? 58 - n * 122 : 128 + n * 112), m = t(dekat ? 240 - n * 182 : -62 + n * 190);
  if (n < .995) matahari(Math.round(k[0]), Math.round(k[1]), r);
  if (n > .005) bulan(Math.round(m[0]), Math.round(m[1]), r);
}

// --- Ukuran dan kamera ---
function ukur() {
  dekat = innerWidth < 620 && innerWidth < innerHeight;
  // Di HP, kamera mendekat sampai semua benda proyek pas di layar.
  kamar.x = kamar.y = 0;
  const k = PROYEK.map(p => kamar.area(p.benda)), kiri = Math.min(...k.map(a => a.x)), kanan = Math.max(...k.map(a => a.x + a.w));
  pusat = dekat ? (kiri + kanan) / 2 : 0;
  const uk = dekat ? [Math.max(90, kanan - kiri + 8), 176] : [200, 184];
  S = Math.max(1, Math.floor(Math.min(innerWidth / uk[0], innerHeight / uk[1]) * 4) / 4);
  W = Math.ceil(innerWidth / S); H = Math.ceil(innerHeight / S);
  [cv.getContext('2d'), ruang, sinar, salin, sorot, garis].forEach(c => { c.canvas.width = W; c.canvas.height = H; });
  cv.style.width = W * S + 'px'; cv.style.height = H * S + 'px';
  kam.x = kam.kx = 0; letak();
}
function letak() {
  kamar.x = Math.round(W / 2 - pusat + kam.x); kamar.y = Math.round(H / 2 - 12 + (dekat ? 4 + Math.min(8, Math.max(0, H - 176) / 4) : 0));
  PROYEK.forEach((p, i) => {
    const a = kamar.area(p.benda), s = lapis.children[i].style; p.area = a;
    s.left = a.x * S + 'px'; s.top = a.y * S + 'px'; s.width = a.w * S + 'px'; s.height = a.h * S + 'px';
  });
}
const keBenda = p => { if (dekat) kam.kx = Math.max(-26, Math.min(26, kam.x + (W / 2 - (p.area.x + p.area.w / 2)) * .25)); };

// Di HP kamar dapat digeser dengan jari.
let seret = null;
cv.onpointerdown = e => { tutup(); if (dekat) { seret = [e.clientX, kam.x]; cv.setPointerCapture(e.pointerId); } };
cv.onpointermove = e => { if (seret) kam.x = kam.kx = Math.max(-50, Math.min(50, seret[1] + (e.clientX - seret[0]) / S)); };
cv.onpointerup = cv.onpointercancel = () => { seret = null; };

// --- Benda dan dialog ---
lapis.innerHTML = PROYEK.map(() => '<a><span></span></a>').join('');
PROYEK.forEach((p, i) => { const a = lapis.children[i]; a.href = p.url; a.firstChild.textContent = p.nama; a.setAttribute('aria-label', `${p.judul}, menuju ${p.nama}`); });
const dari = e => PROYEK[[...lapis.children].indexOf(e.target.closest('a'))];
lapis.onpointerover = e => { if (e.pointerType === 'mouse' && dlg.hidden) aktif = dari(e) || null; };
lapis.onpointerout = () => { if (dlg.hidden) aktif = null; };
lapis.onfocusin = e => { if (dlg.hidden && e.target.matches(':focus-visible')) aktif = dari(e); };
lapis.onfocusout = () => { if (dlg.hidden) aktif = null; };
lapis.onclick = e => {
  const p = dari(e); if (!p || e.ctrlKey || e.metaKey || e.shiftKey) return;  // tab baru tetap bisa
  e.preventDefault(); if (!pindah) buka(p, e.detail === 0);
};
let ketik = 0, asal = null;
function buka(p, papanKetik) {
  clearInterval(ketik); aktif = p; keBenda(p); asal = lapis.children[PROYEK.indexOf(p)];
  $('judul').textContent = p.judul; $('ya').textContent = 'Buka ' + p.nama; $('ya').href = p.url; dlg.hidden = false;
  // Kalimat lengkap sudah ada sejak awal supaya ukuran kotak tidak berubah, hurufnya muncul satu per satu.
  const el = $('teks'); let i = diam ? p.teks.length : 0;
  const tulis = () => { el.replaceChildren(p.teks.slice(0, i), Object.assign(document.createElement('i'), { textContent: p.teks.slice(i) })); if (i++ >= p.teks.length) clearInterval(ketik); };
  tulis(); if (!diam) ketik = setInterval(tulis, 18);
  if (papanKetik) $('ya').focus();
}
function tutup() { if (dlg.hidden) return; const f = dlg.contains(document.activeElement); clearInterval(ketik); dlg.hidden = true; aktif = null; kam.kx = 0; if (f) asal?.focus(); }
$('nanti').onclick = tutup;
$('ya').onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); masuk(aktif); };
addEventListener('keydown', e => { if (e.key === 'Escape') tutup(); });

// --- Pindah ke proyek ---
function masuk(p) {
  if (pindah || !p) return;
  clearInterval(ketik); dlg.hidden = true; aktif = null; pindah = { p, t: 0 }; document.body.classList.add('pindah');
  $('menuju').innerHTML = '<b></b><span></span>'; $('menuju').firstChild.textContent = p.nama; $('menuju').lastChild.textContent = 'Membuka ' + new URL(p.url).host;
  setTimeout(() => location.assign(p.url), diam ? 300 : DETIK_PINDAH * 1000);
}
// Saat kembali dengan tombol kembali, kamar tampil lagi.
addEventListener('pageshow', e => { if (e.persisted) { pindah = null; kam.x = kam.kx = 0; document.body.classList.remove('pindah'); } });

// --- Gambar tiap bingkai ---
function gambar() {
  g = ruang; g.clearRect(0, 0, W, H); kamar.gambar();
  // Cahaya malam: kamar digelapkan, lalu diterangi di sekitar lampu.
  if (n > .01) {
    g = salin; g.clearRect(0, 0, W, H); g.drawImage(ruang.canvas, 0, 0);
    g = sinar; const redup = mix3('#ffffff', '#f0b9a6', '#6468ac', n); R(0, 0, W, H, redup);
    const c = kamar.cahaya(), k = Math.max(0, (n - .35) / .65);
    if (k) for (let s = 0; s < 4; s++) c.forEach(l => { const r = Math.round(l[2] * (1 - s * .22) * (1 + Math.sin(T * 3 + l[0]) * .015) * (.6 + k * .4)); ell(l[0], l[1], r, Math.round(r * .8), mix(redup, ['#8780a8', '#b39a9c', '#dcb994', '#fff0cc'][s], k)); });
    g = ruang; g.globalCompositeOperation = 'multiply'; g.drawImage(sinar.canvas, 0, 0);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(salin.canvas, 0, 0); g.globalCompositeOperation = 'source-over';
  }
  if (aktif && !pindah) {  // garis terang di sekeliling benda yang dipilih
    g = sorot; g.clearRect(0, 0, W, H); kamar.benda[aktif.benda].gambar();
    garis.globalCompositeOperation = 'source-over'; garis.clearRect(0, 0, W, H); garis.drawImage(sorot.canvas, 0, 0); garis.globalCompositeOperation = 'source-in'; garis.fillStyle = '#fff3b0'; garis.fillRect(0, 0, W, H);
    g = ruang; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => g.drawImage(garis.canvas, ...d)); g.drawImage(sorot.canvas, 0, 0);
  }
  g = cv.getContext('2d'); langit(); g.drawImage(ruang.canvas, 0, 0);
  if (!pindah) return PROYEK.forEach((p, i) => {  // panah kecil di atas benda
    const x = Math.round(p.area.x + p.area.w / 2), y = p.area.y - 4 + (diam ? 0 : Math.round(Math.sin(T * 4 + i) * 1.5));
    R(x - 4, y - 4, 9, 2, '#3a2433'); R(x - 3, y - 2, 7, 1, '#3a2433'); R(x - 2, y - 1, 5, 1, '#3a2433'); R(x - 1, y, 3, 1, '#3a2433'); R(x - 2, y - 3, 5, 1, '#fff3b0'); R(x - 1, y - 2, 3, 1, '#fff3b0'); R(x, y - 1, 1, 1, '#fff3b0');
  });
  const p = diam ? 2 : pindah.t / .65, q = Math.max(6, Math.round(W / 22));
  for (let y = 0, i = 0; y < H; y += q) for (let x = 0; x < W; x += q, i++) if (acak(i) * .8 + Math.hypot(x - W / 2, y - H / 2) / Math.hypot(W, H) * .4 < p) R(x, y, q, q, pindah.p.warna);
}
let lalu = 0, m = 0;
function putar(t) {
  requestAnimationFrame(putar); if (t - lalu < 33) return;
  const d = Math.min(.1, (t - lalu) / 1000); lalu = t; if (!diam) T += d;
  const tuju = +malam(); m = diam ? tuju : tuju > m ? Math.min(1, m + d / DETIK_TEMA) : Math.max(0, m - d / DETIK_TEMA); n = m * m * (3 - 2 * m);
  if (Math.abs(kam.kx - kam.x) > .1) { kam.x += (kam.kx - kam.x) * (diam ? 1 : Math.min(1, d * 6)); letak(); }
  if (pindah) pindah.t += d;
  gambar();
}
pasangTema(akar.dataset.tema); n = m = +malam(); ukur(); addEventListener('resize', ukur); requestAnimationFrame(putar);
