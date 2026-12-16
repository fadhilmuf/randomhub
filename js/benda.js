// Alat bentuk dan benda 3D. Satuan bebas, y = atas. Semua benda berdiri di y = 0.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
export { THREE };

export const bergerak = [];   // fungsi(t, n) tiap bingkai. t = detik, n = 0 siang sampai 1 malam
export const menyala = [];    // { m, k } bahan yang menyala saat malam
export const hidup = g => { g.userData.hidup = true; return g; };  // tandai benda yang bergerak, supaya tidak ikut digabung

const simpan = new Map(), tangga = new THREE.DataTexture(new Uint8Array([95, 150, 205, 255]), 4, 1, THREE.RedFormat);
tangga.minFilter = tangga.magFilter = THREE.NearestFilter; tangga.needsUpdate = true;
export function cat(c, o = {}) {
  const kunci = c + (o.nyala ?? '') + (o.kuat ?? ''); if (simpan.has(kunci)) return simpan.get(kunci);
  const m = new THREE.MeshToonMaterial({ color: c, gradientMap: tangga });
  if (o.nyala) { m.emissive = new THREE.Color(o.nyala); m.emissiveIntensity = 0; menyala.push({ m, k: o.kuat ?? 1.6 }); }
  simpan.set(kunci, m); return m;
}

// Kotak dengan sudut tumpul.
function kotakTumpul(w, h, d, r) {
  const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3).toNonIndexed(), p = g.attributes.position, q = g.attributes.normal, v = new THREE.Vector3(), b = [w / 2 - r, h / 2 - r, d / 2 - r], s = 1 / 6;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const t = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)]; v.x -= t[0] * s; v.y -= t[1] * s; v.z -= t[2] * s; v.normalize(); q.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, b[0] * t[0] + v.x * r, b[1] * t[1] + v.y * r, b[2] * t[2] + v.z * r); }
  return g;
}

// Gabungkan benda diam yang warnanya sama supaya ringan digambar.
export function satukan(g) {
  g.updateMatrixWorld(true); const balik = g.matrixWorld.clone().invert(), per = new Map(), buang = [];
  const jalan = o => {
    if (o !== g && o.userData.hidup) return;
    if (o.isMesh && !o.isInstancedMesh) {
      const k = o.material.uuid + o.castShadow; if (!per.has(k)) per.set(k, { m: o.material, s: o.castShadow, l: [] });
      per.get(k).l.push((o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(balik.clone().multiply(o.matrixWorld))); buang.push(o);
    }
    o.children.forEach(jalan);
  };
  jalan(g); buang.forEach(o => o.removeFromParent());
  per.forEach(({ m, s, l }) => {
    const q = new THREE.BufferGeometry(); for (const a of ['position', 'normal']) { const isi = new Float32Array(l.reduce((j, x) => j + x.attributes[a].array.length, 0)); let k = 0; l.forEach(x => { isi.set(x.attributes[a].array, k); k += x.attributes[a].array.length; }); q.setAttribute(a, new THREE.BufferAttribute(isi, 3)); }
    l.forEach(x => x.dispose()); const o = new THREE.Mesh(q, m); o.castShadow = s; o.receiveShadow = true; g.add(o);
  });
}

const taruh = (p, geo, c, x, y, z, o) => { const m = new THREE.Mesh(geo, c.isMaterial ? c : cat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
export const grup = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
export const box = (p, w, h, d, x, y, z, c, r = .06, o) => taruh(p, r ? kotakTumpul(w, h, d, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, o);
export const tab = (p, a, b, h, x, y, z, c, s = 40, o) => taruh(p, new THREE.CylinderGeometry(a, b, h, s), c, x, y + h / 2, z, o);
export const bola = (p, a, b, d, x, y, z, c, o) => { const m = taruh(p, new THREE.SphereGeometry(1, 36, 24), c, x, y, z, o); m.scale.set(a, b, d); return m; };
export const cincin = (p, r, t, x, y, z, c, o) => { const m = taruh(p, new THREE.TorusGeometry(r, t, 12, 48), c, x, y, z, o); m.rotation.x = Math.PI / 2; return m; };
const acak = i => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };

export function buku(p, c = '#c8415a') {
  const g = grup(p); box(g, 1.86, .07, 1.3, 0, 0, 0, c, .03);
  [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) { const h = box(g, .84 - i * .015, .05, 1.16, s * .435, .07 + i * .045, 0, i % 2 ? '#f3e6cd' : '#fff8ea', .02); h.rotation.z = s * -.035 * i; } for (let i = 0; i < 6; i++) if (!(s > 0 && i > 3)) { const b = box(g, i === 5 ? .34 : .6, .012, .035, s * .45 - (i === 5 ? .13 : 0), .275, -.42 + i * .16, '#b79f8c', 0); b.rotation.z = s * -.1; b.castShadow = false; } });
  const hati = grup(g, .46, .285, .34); [[-.07, 0], [.07, 0], [0, .08]].forEach(a => bola(hati, .085, .02, .085, a[0], 0, a[1], '#e2607a'));
  box(g, .1, .02, .62, .04, .29, .42, '#f2b441', 0); const pensil = grup(g, 1.15, .06, .1, .35); const k = tab(pensil, .05, .05, 1, 0, 0, 0, '#f2b441', 8); k.rotation.x = Math.PI / 2; k.position.y = .05; const u = tab(pensil, .0, .05, .15, 0, 0, 0, '#f6d9b0', 8); u.rotation.x = Math.PI / 2; u.position.set(0, .05, .57);
  return g;
}
export function piringan(p, w = {}) {
  const g = grup(p); box(g, 1.9, .34, 1.6, 0, .06, 0, w.kotak ?? '#a9633c', .09); box(g, 1.78, .05, 1.48, 0, .38, 0, w.atas ?? '#f3dfc0', .03);
  [[-.8, -.65], [.8, -.65], [-.8, .65], [.8, .65]].forEach(a => tab(g, .09, .09, .08, a[0], 0, a[1], '#3b2c33', 16));
  const v = hidup(grup(g, -.22, .43, 0)); tab(v, .68, .68, .05, 0, 0, 0, '#26212b', 56); [.6, .5, .4].forEach(r => cincin(v, r, .008, 0, .055, 0, '#4a4252'));
  tab(v, .25, .25, .02, 0, .05, 0, w.label ?? '#ee6a4d', 32); box(v, .16, .015, .05, .13, .07, 0, '#fff4dc', 0); tab(v, .03, .03, .08, 0, .05, 0, '#e8e2d8', 10);
  const l = grup(g, .68, .43, -.5); tab(l, .11, .13, .16, 0, 0, 0, '#d9cfc2', 24); const a = tab(l, .028, .028, .95, 0, 0, 0, '#e8e2d8', 10); a.rotation.x = Math.PI / 2; a.position.set(-.13, .18, .42); a.rotation.z = .3; box(l, .12, .08, .2, -.28, .1, .87, '#3b2c33', .02);
  tab(g, .08, .08, .06, .7, .43, .5, '#ee6a4d', 20); bergerak.push(t => { v.rotation.y = -t * 1.6; }); return g;
}
export function pelantang(p, c = '#a9633c') {
  const g = grup(p); box(g, .85, 1.5, .8, 0, 0, 0, c, .08); box(g, .73, 1.36, .04, 0, .07, .4, '#3b2c33', .02);
  const k = (y, r) => { const q = hidup(grup(g, 0, y, .42)); [[r, '#57485a'], [r * .78, '#e9d8bd'], [r * .36, '#3b2c33']].forEach((a, i) => { const m = tab(q, a[0], a[0], .05, 0, 0, 0, a[1], 32); m.rotation.x = Math.PI / 2; m.position.set(0, 0, i * .025); }); bergerak.push(t => { const s = 1 + Math.max(0, Math.sin(t * 7.5)) ** 4 * .07; q.scale.set(s, s, 1); }); };
  k(.5, .29); k(1.08, .17); return g;
}
export function celengan(p, c = '#f4a0ae') {
  const g = grup(p), b = hidup(grup(g, 0, .78, 0)), g2 = '#e07f93'; bola(b, .82, .68, .66, 0, 0, 0, c); const m = tab(b, .25, .27, .24, 0, 0, 0, '#f8bcc4', 28); m.rotation.z = Math.PI / 2; m.position.set(.82, -.02, 0);
  [-.09, .09].forEach(z => bola(b, .03, .06, .035, .95, -.02, z, '#a14a62')); [-.24, .24].forEach(z => { bola(b, .05, .065, .05, .66, .2, z, '#3b2430'); bola(b, .018, .018, .018, .705, .225, z, '#ffffff'); bola(b, .05, .07, .09, .63, -.06, z * 1.65, '#ee7f93'); const e = taruh(b, new THREE.ConeGeometry(.17, .32, 20), g2, .4, .62, z * 1.35); e.rotation.set(z * 1.6, 0, -.35); });
  [[-.42, -.32], [-.42, .32], [.4, -.32], [.4, .32]].forEach(a => tab(g, .15, .13, .34, a[0], 0, a[1], g2, 20)); box(b, .42, .03, .09, -.05, .665, 0, '#8b3a51', .01);
  const e = taruh(b, new THREE.TorusGeometry(.11, .035, 10, 24, 5), g2, -.86, .1, 0); e.rotation.y = .6;
  const u = hidup(tab(g, .2, .2, .06, 0, 0, 0, '#f6c445', 28)); u.castShadow = false; bergerak.push(t => { const q = (t * .42) % 1; u.position.set(-.05, 1.45 + (1 - Math.min(1, q * 1.25)) ** .5 * 1.0, 0); u.rotation.set(Math.PI / 2, 0, 0); u.visible = q < .8; b.scale.y = 1 - Math.max(0, 1 - Math.abs(q - .82) * 14) * .07; });
  return g;
}
export const koin = (p, x, y, z, j) => { for (let i = 0; i < j; i++) tab(p, .2, .2, .07, x + (acak(i + x) - .5) * .05, y + i * .075, z + (acak(i + z) - .5) * .05, i % 2 ? '#e5a92f' : '#f6c445', 28); };
export function kucing(p, c = '#4a4150') {
  const g = grup(p), b = hidup(bola(g, .72, .36, .52, 0, .3, 0, c)); bola(g, .31, .28, .29, .52, .34, .26, c); [-.14, .14].forEach(q => { const e = taruh(g, new THREE.ConeGeometry(.1, .2, 14), c, .56 + q, .64, .24 - q * .5); e.rotation.z = -q; }); bola(g, .1, .07, .06, .63, .27, .5, '#f3e6dc');
  [-.1, .1].forEach(q => box(g, .09, .015, .02, .6 + q, .37, .53 - q * .3, '#f3e6dc', 0)); const e = taruh(g, new THREE.TorusGeometry(.6, .09, 12, 32, 2.6), c, 0, .12, 0); e.rotation.set(Math.PI / 2, 0, .4); bergerak.push(t => { b.scale.y = .36 + Math.sin(t * 1.7) * .018; }); return g;
}
export function tanaman(p, h = 1, pot = '#d9774f') {
  const g = grup(p); tab(g, .36, .27, .55, 0, 0, 0, pot, 32); tab(g, .41, .41, .13, 0, .5, 0, pot, 32); tab(g, .34, .34, .02, 0, .62, 0, '#5b4033', 24); const d = hidup(grup(g, 0, .6, 0));
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .16 + (i % 3) * .15, t = (.45 + acak(i) * .75) * h, q = grup(d, 0, 0, 0, a), b = tab(q, .02, .03, t, 0, 0, 0, '#4f8a55', 8); b.position.set(r * .5, t / 2, 0); b.rotation.z = -r * .7; const l = bola(q, .34, .035, .19, r + .2, t, 0, ['#5fa568', '#74b878', '#478c59'][i % 3]); l.rotation.z = .35 - r * 1.8; }
  bergerak.push(t => { d.rotation.z = Math.sin(t * .9) * .015; }); return g;
}
export function karpet(p, r, c) { const g = grup(p); c.forEach((q, i) => tab(g, r * (1 - i * .2), r * (1 - i * .2), .03, 0, i * .012, 0, q, 64)); return g; }
export function lampuHias(p, a, b, n = 11) {  // untaian lampu
  const v = i => { const t = i / n; return new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI * 2) ** 2 * .32, a[2] + (b[2] - a[2]) * t); };
  const l = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => v(i))), 60, .016, 5), cat('#6b4a3d')); p.add(l); for (let i = 0; i <= n; i++) { const q = v(i); bola(p, .075, .095, .075, q.x, q.y - .1, q.z, '#ffe6a8', { nyala: '#ffc65c', kuat: 2.6 }); }
}
export function gitar(p, c = '#d98a3d') { const g = grup(p); bola(g, .46, .42, .12, 0, .44, 0, c); bola(g, .34, .34, .12, 0, .92, 0, c); const l = tab(g, .13, .13, .02, 0, 0, 0, '#3b2c33', 24); l.rotation.x = Math.PI / 2; l.position.set(0, .74, .12); box(g, .13, 1.25, .08, 0, 1.1, .06, '#6b4030', .02); box(g, .21, .32, .08, 0, 2.3, .05, '#3b2c33', .03); box(g, .3, .06, .05, 0, .34, .12, '#3b2c33', .01); return g; }
