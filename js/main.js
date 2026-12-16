// Kamera, cahaya, sentuhan, dialog, dan perpindahan ke proyek.
import * as B from './benda.js';
import { tenda, gunung } from './tenda.js';
const { THREE } = B, $ = i => document.getElementById(i), akar = document.documentElement, badan = document.body;
const diam = matchMedia('(prefers-reduced-motion: reduce)').matches, DETIK_TEMA = 2.6;

// --- Siang dan malam ---
const gelapkah = matchMedia('(prefers-color-scheme: dark)');
const simpanan = () => { try { const t = localStorage.getItem('tema'); return t === 'gelap' || t === 'terang' ? t : ''; } catch { return ''; } };
const malam = () => akar.dataset.tema === 'gelap';
function pasangTema(t) { akar.dataset.tema = t; $('tema').setAttribute('aria-label', t === 'gelap' ? 'Ganti ke siang' : 'Ganti ke malam'); document.querySelector('meta[name=theme-color]').content = t === 'gelap' ? '#14205a' : '#d0e3ee'; }
$('tema').onclick = () => { const t = malam() ? 'terang' : 'gelap'; try { localStorage.setItem('tema', t); } catch {} pasangTema(t); };
const ikutPerangkat = () => pasangTema(simpanan() || (gelapkah.matches ? 'gelap' : 'terang'));
gelapkah.addEventListener?.('change', ikutPerangkat); addEventListener('storage', e => e.key === 'tema' && ikutPerangkat()); pasangTema(akar.dataset.tema);

// --- Adegan ---
const R = new THREE.WebGLRenderer({ canvas: $('kanvas'), antialias: false }); R.setPixelRatio(1); R.toneMapping = THREE.NeutralToneMapping;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.BasicShadowMap; R.shadowMap.autoUpdate = false;  // dihitung ulang hanya saat cahaya berubah
const adegan = new THREE.Scene(), dunia = B.grup(adegan), alam = B.grup(adegan, 0, -.5, 0), ada = {}, lampu = [];
adegan.fog = new THREE.Fog('#d9ecf7', 66, 96);
const titik = (p, x, y, z, warna, kuat, jauh) => { const l = new THREE.PointLight(warna, 0, jauh, 1.6); l.position.set(x, y, z); p.add(l); lampu.push({ l, kuat: kuat / 2 }); };
tenda(dunia, (nama, g, tinggi) => { ada[nama] = { g, tinggi, y: g.position.y }; }, titik); gunung(alam, titik);
const tombol = [...$('benda').children], pintu = PROYEK.map((p, i) => ({ ...ada[p.benda], p, a: tombol[i] }));
pintu.forEach(q => { B.hidup(q.g); B.satukan(q.g); q.kotak = new THREE.Box3().setFromObject(q.g); }); B.satukan(dunia); B.satukan(alam);

const langit = new THREE.HemisphereLight(), sinar = new THREE.DirectionalLight(); adegan.add(langit, sinar, sinar.target);
sinar.castShadow = true; sinar.shadow.mapSize.set(2048, 2048); sinar.shadow.bias = -.0006; sinar.shadow.normalBias = .03; sinar.target.position.set(0, 2.5, 0); Object.assign(sinar.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 75 });

// --- Gambar pixel: resolusi rendah, lalu garis tepi dari kedalaman dan arah permukaan ---
const tajam = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }, rt = new THREE.WebGLRenderTarget(4, 4, { ...tajam, type: THREE.HalfFloatType }), rn = new THREE.WebGLRenderTarget(4, 4, tajam), normal = new THREE.MeshNormalMaterial();
rt.depthTexture = new THREE.DepthTexture(4, 4);
const olah = new THREE.ShaderMaterial({ uniforms: { a: { value: rt.texture }, d: { value: rt.depthTexture }, r: { value: rn.texture }, s: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
    varying vec2 u;uniform sampler2D a,d,r;uniform vec2 s;float D(vec2 o){return texture2D(d,u+o*s).r*120.;}vec3 N(vec2 o){return texture2D(r,u+o*s).rgb*2.-1.;}
    void main(){vec4 c=texture2D(a,u);float z=D(vec2(0.)),e=0.,k=0.;vec3 n=N(vec2(0.));vec2 q[4];q[0]=vec2(1,0);q[1]=vec2(-1,0);q[2]=vec2(0,1);q[3]=vec2(0,-1);
    for(int i=0;i<4;i++){float x=D(q[i])-z;e+=smoothstep(.28,.5,x);vec3 m=N(q[i]);if(abs(x)<.28)k+=step(.35,1.-dot(n,m))*step(0.,dot(n-m,vec3(.4,1.,.5)));}
    if(c.a>.75){if(e>.0)c.rgb*=mix(1.,.34,min(e,1.));else if(k>0.)c.rgb*=1.32;}gl_FragColor=vec4(c.rgb,c.a>.25?1.:0.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
const lembar = new THREE.Scene(); lembar.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), olah)); lembar.children[0].frustumCulled = false;

// --- Kamera isometrik. x dan y pada bidang layar, s = pixel per satuan ---
const kam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 120), pandang = {}, tuju = {}, geser = { x: 0, y: 0 }, v = new THREE.Vector3();
kam.position.set(1, .86, 1).normalize().multiplyScalar(50); kam.lookAt(0, 0, 0); kam.updateMatrixWorld();
const layar = (x, y, z) => v.set(x, y, z).applyMatrix4(kam.matrixWorldInverse), tempat = q => layar(q.g.position.x, q.y, q.g.position.z);
let W, H, KW, KH, dasar, buka = -1, sorot = -1, pindah = false, bayangan = true;
const keDasar = () => Object.assign(tuju, { x: dasar.x + geser.x, y: dasar.y + geser.y, s: dasar.s });
function dekati(q) { const l = layar(q.g.position.x, q.y + q.tinggi * .45, q.g.position.z), s = Math.min(W / 5.2, H / 6.4); Object.assign(tuju, { x: l.x, y: l.y - H * .13 / s, s }); }
function ukur() {
  W = innerWidth; H = innerHeight; const hp = W < 620 && W < H, l = [];
  if (hp) pintu.forEach(q => { const { x, y } = tempat(q); l.push([x - 1.25, y - 1.2], [x + 1.25, y + 1.6]); });  // di HP cukup benda proyek yang harus muat
  else for (const a of [[-4.6, 5.6, -4.4], [4.6, 5.6, -4.4], [-4.6, 5.6, 4.4], [4.6, -.5, 4.4], [4.6, -.5, -4.4], [-4.6, -.5, 4.4]]) { const { x, y } = layar(...a); l.push([x, y]); }
  const X = l.map(a => a[0]), Y = l.map(a => a[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y), bawah = hp ? 24 : 34;
  const s = hp ? Math.min(W / (b - a), (H - 70 - bawah) / 10.6) * .8 : Math.min((W - 80) / (b - a), (H - 70 - bawah) / (d - c)) * (H < 480 ? 1.6 : .88);  // layar pendek: tenda diperbesar
  dasar = { x: (a + b) / 2, y: (c + d) / 2 + (70 - bawah) / 2 / s - (hp ? .3 : .45), s }; buka < 0 ? keDasar() : dekati(pintu[buka]); Object.assign(pandang, tuju);
  const u = hp ? 2 : Math.max(2, Math.round(H / 400)), w = Math.ceil(W / u), h = Math.ceil(H / u); KW = w * u; KH = h * u;  // u = besar satu pixel gambar
  R.setSize(w, h, false); rt.setSize(w, h); rn.setSize(w, h); olah.uniforms.s.value.set(1 / w, 1 / h); $('kanvas').style.width = KW + 'px'; $('kanvas').style.height = KH + 'px';
}

// --- Geser dengan jari atau tetikus. Setelah dilepas, kamera meluncur sedikit ---
let seret = null, baruGeser = false; const jepit = (x, b) => Math.max(-b, Math.min(b, x));
function pindahkan(x, y) { geser.x = jepit(x, 6); geser.y = jepit(y, 4.5); keDasar(); }
addEventListener('pointerdown', e => { baruGeser = false; if (buka < 0 && !pindah && !seret && e.button === 0 && e.target.closest('#kanvas,#benda')) seret = { id: e.pointerId, x: e.clientX, y: e.clientY, gx: geser.x, gy: geser.y, jalan: false, vx: 0, vy: 0, t: e.timeStamp, lx: e.clientX, ly: e.clientY }; });
addEventListener('pointermove', e => {
  if (!seret) { if (e.pointerType === 'mouse' && e.target === $('kanvas')) { sorot = kena(e); $('kanvas').style.cursor = sorot < 0 ? '' : 'pointer'; } return; }
  if (e.pointerId !== seret.id) return; const a = e.clientX - seret.x, b = e.clientY - seret.y;
  if (!seret.jalan) { if (Math.hypot(a, b) < 8) return; seret.jalan = true; badan.classList.add('geser'); }
  const d = Math.max(1, e.timeStamp - seret.t); seret.vx = seret.vx * .6 + (e.clientX - seret.lx) / d * .4; seret.vy = seret.vy * .6 + (e.clientY - seret.ly) / d * .4; Object.assign(seret, { t: e.timeStamp, lx: e.clientX, ly: e.clientY });
  pindahkan(seret.gx - a / pandang.s, seret.gy + b / pandang.s); Object.assign(pandang, tuju);
});
const lepas = e => { if (!seret || e.pointerId !== seret.id) return; if (seret.jalan) { baruGeser = true; if (!diam && e.timeStamp - seret.t < 80) pindahkan(geser.x - seret.vx * 160 / pandang.s, geser.y + seret.vy * 160 / pandang.s); } seret = null; badan.classList.remove('geser'); };
addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas);
addEventListener('click', e => { if (baruGeser && e.detail) { e.stopPropagation(); e.preventDefault(); } baruGeser = false; }, true);

// --- Benda dan dialog ---
const garis = new THREE.Raycaster(), arah = new THREE.Vector2();
function kena(e) { garis.setFromCamera(arah.set(e.clientX / KW * 2 - 1, 1 - e.clientY / KH * 2), kam); let i = -1, j = Infinity; pintu.forEach((q, k) => { if (garis.ray.intersectBox(q.kotak, v)) { const d = v.distanceTo(garis.ray.origin); if (d < j) { j = d; i = k; } } }); return i; }
$('kanvas').onclick = e => { if (pindah) return; if (buka >= 0) return tutup(); const i = kena(e); if (i >= 0) pilih(i); };
pintu.forEach((q, i) => {
  q.a.onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); pilih(i, !e.detail); };  // tab baru tetap bisa
  q.a.onpointerenter = q.a.onfocus = () => { sorot = i; }; q.a.onpointerleave = q.a.onblur = () => { sorot = -1; };
});
let ketik = 0;
function pilih(i, papanKetik) {
  const { p } = pintu[i]; buka = i; dekati(pintu[i]); $('judul').textContent = p.judul; $('ya').textContent = 'Buka ' + p.nama; $('ya').href = p.url; $('dialog').hidden = false; badan.classList.add('dekat');
  // Kalimat lengkap sudah ada sejak awal supaya ukuran kotak tetap, hurufnya muncul satu per satu.
  clearInterval(ketik); let k = diam ? p.teks.length : 0; const tulis = () => { $('teks').replaceChildren(p.teks.slice(0, k), Object.assign(document.createElement('i'), { textContent: p.teks.slice(k) })); if (k++ >= p.teks.length) clearInterval(ketik); }; tulis(); if (!diam) ketik = setInterval(tulis, 18);
  if (papanKetik) $('ya').focus();
}
function tutup() { if (buka < 0) return; const f = $('dialog').contains(document.activeElement), a = pintu[buka].a; clearInterval(ketik); buka = -1; keDasar(); $('dialog').hidden = true; badan.classList.remove('dekat'); if (f) a.focus(); }
$('nanti').onclick = tutup; addEventListener('keydown', e => { if (e.key === 'Escape') tutup(); });
$('ya').onclick = e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (pindah || buka < 0) return; const { p } = pintu[buka]; pindah = true; clearInterval(ketik); $('dialog').hidden = true; tuju.s *= 4;
  $('menuju').style.background = p.warna; $('menuju').innerHTML = '<b></b><span></span>'; $('menuju').firstChild.textContent = p.nama; $('menuju').lastChild.textContent = 'Membuka ' + new URL(p.url).host; badan.classList.add('pindah'); setTimeout(() => location.assign(p.url), diam ? 300 : 1300);
};
addEventListener('pageshow', e => { if (e.persisted && pindah) { pindah = false; badan.classList.remove('pindah'); tutup(); Object.assign(pandang, tuju); } });

// --- Tiap bingkai, sekitar 30 kali per detik ---
const warna = (o, a, b, c, n) => n < .5 ? o.set(a).lerp(sela.set(b), n * 2) : o.set(b).lerp(sela.set(c), n * 2 - 1), sela = new THREE.Color();
let lalu = 0, T = 0, m = +malam(), n = m, dulu = -1;
function cahaya() {
  warna(langit.color, '#fffaf2', '#ffc9b0', '#6f7fd6', n); warna(langit.groundColor, '#e3bd9c', '#b87868', '#2c2556', n); langit.intensity = 1.6 - n * .95; warna(adegan.fog.color, '#d9ecf7', '#f0b6a4', '#1d2454', n);
  warna(sinar.color, '#fff0d2', '#ff9a5e', '#8ea0ff', n); sinar.intensity = 2.1 - n * 1.55; const s = -.15 + n * .9; sinar.position.set(Math.cos(s) * 17, 23.5 - Math.sin(n * Math.PI) * 11, 12 + Math.sin(s) * 5);
  lampu.forEach(l => { l.l.intensity = l.kuat * Math.max(0, (n - .3) / .7); }); B.menyala.forEach(l => { l.m.emissiveIntensity = l.k * Math.max(0, (n - .25) / .75); }); bayangan = true;
}
function putar(w) {
  requestAnimationFrame(putar); if (w - lalu < 30) return; const d = Math.min(.1, (w - lalu) / 1000); lalu = w; if (!diam) T += d;
  const t = +malam(); m = diam ? t : t > m ? Math.min(t, m + d / DETIK_TEMA) : Math.max(t, m - d / DETIK_TEMA); n = m * m * (3 - 2 * m); if (n !== dulu) { dulu = n; cahaya(); }
  const k = diam ? 1 : 1 - Math.exp(-d * 5); for (const a of ['x', 'y', 's']) pandang[a] += (tuju[a] - pandang[a]) * k;
  const a = KW / 2 / pandang.s, b = KH / 2 / pandang.s; Object.assign(kam, { left: pandang.x - a, right: pandang.x + a, top: pandang.y + b, bottom: pandang.y - b }); kam.updateProjectionMatrix();
  B.bergerak.forEach(f => f(T, n)); pintu.forEach((q, i) => { q.g.position.y += (q.y + (sorot === i && buka < 0 ? .16 : 0) - q.g.position.y) * (diam ? 1 : Math.min(1, d * 12)); });
  R.shadowMap.needsUpdate = bayangan; bayangan = false;
  R.setRenderTarget(rt); R.render(adegan, kam); adegan.overrideMaterial = normal; R.setRenderTarget(rn); R.render(adegan, kam); adegan.overrideMaterial = null; R.setRenderTarget(null); R.render(lembar, kam);
  pintu.forEach((q, i) => { v.set(q.g.position.x, q.g.position.y + q.tinggi + .25 + (diam ? 0 : Math.sin(T * 2.4 + i) * .05), q.g.position.z).project(kam); q.a.style.transform = `translate(${((v.x + 1) / 2 * KW).toFixed(1)}px,${((1 - v.y) / 2 * KH).toFixed(1)}px) translate(-50%,-100%)`; });
  badan.classList.add('siap');
}
ukur(); addEventListener('resize', ukur); requestAnimationFrame(putar);
$('kanvas').addEventListener('webglcontextrestored', () => { bayangan = true; });
