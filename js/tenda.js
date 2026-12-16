// Isi tenda, dan pegunungan di sekelilingnya.
import * as B from './benda.js';
const { THREE, cat, grup, box, tab, bola, cincin, bergerak, hidup } = B;
const acak = i => { const s = Math.sin(i * 73.1 + 5.3) * 31415.9; return s - Math.floor(s); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mesh = (p, geo, c, o) => { const m = new THREE.Mesh(geo, c.isMaterial ? c : cat(c, o)); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const batang = (p, a, b, r, c) => { const d = b.clone().sub(a), m = mesh(p, new THREE.CylinderGeometry(r, r, d.length(), 8), c); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const kerucut = (p, r, h, x, y, z, c, s = 9, o) => { const m = mesh(p, new THREE.ConeGeometry(r, h, s), c, o); m.position.set(x, y + h / 2, z); return m; };

// Isi koordinat: lantai x -4,2..4,2 dan z -4..4, bubungan sejajar z pada x = 0.
export function tenda(p, jadiPintu, sinar) {
  const X = 4.2, Z = 4, T = 7, K = '#fbe6c0', K2 = '#f0cf9c', M = '#d9573f', kayu = '#b87549', tua = '#8f5638';
  box(p, 9.1, .4, 8.7, 0, -.42, 0, '#7a4a35', .05); for (let i = 0; i < 13; i++) { const z = -4.02 + i * .67, q = 1.8 + acak(i) * 5; box(p, q - .02, .1, .64, -4.5 + q / 2, -.02, z, i % 2 ? '#c98a58' : '#d59a66', .02); box(p, 9 - q - .02, .1, .64, -4.5 + q + (9 - q) / 2, -.02, z, i % 2 ? '#d59a66' : '#c18150', .02); }
  // Kain sisi kiri, miring ke bubungan
  const L = Math.hypot(X, T), a = Math.atan2(T, X), n = 8; for (let i = 0; i < n; i++) { const m = box(p, L, .07, Z * 2 / n + .01, 0, 0, 0, i % 2 ? K : K2, 0); m.position.set(-X / 2, T / 2 + .08, -Z + (i + .5) * Z * 2 / n); m.rotation.z = a; }
  [.06, .3].forEach((t, i) => { const m = box(p, i ? .12 : .5, .1, Z * 2 + .02, 0, 0, 0, M, 0); m.position.set(-X + X * t, .08 + T * t, 0); m.rotation.z = a; });
  // Kain belakang berbentuk segitiga
  const t = x => T * (1 - Math.abs(x) / X); for (let i = 0; i < 12; i++) { const x1 = -X + i * .7, x2 = x1 + .7, s = new THREE.Shape(); s.moveTo(x1, 0); s.lineTo(x2, 0); s.lineTo(x2, t(x2)); s.lineTo(x1, t(x1)); s.closePath(); mesh(p, new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: false }), i % 2 ? K : K2).position.set(0, .08, -Z - .07); }
  box(p, X * 2 - .3, .45, .05, 0, .08, -Z + .03, M, 0); box(p, X * 2 * .7, .1, .05, 0, .08 + T * .3, -Z + .03, M, 0);
  // Sisi kanan digulung ke atas, rangka kayu
  for (let i = 0; i < n; i++) { const m = box(p, 1.75, .07, Z * 2 / n + .01, 0, 0, 0, i % 2 ? '#f6d9ab' : M, 0); m.position.set(.46, T - .64, -Z + (i + .5) * Z * 2 / n); m.rotation.z = -a; }
  const g = tab(p, .23, .23, Z * 2 + .1, 0, 0, 0, '#f6d9ab', 14); g.rotation.x = Math.PI / 2; g.position.set(.98, T - 1.5, 0); [-3, -1, 1, 3].forEach(z => { const c = cincin(p, .25, .04, .98, T - 1.5, z, '#8a5a3c'); c.rotation.x = 0; });
  batang(p, V(0, T + .1, -Z - .5), V(0, T + .1, Z + .5), .11, tua); batang(p, V(-X - .12, 0, -Z), V(.35, T + .7, -Z), .1, tua); batang(p, V(X + .12, 0, -Z), V(-.35, T + .7, -Z), .1, tua); batang(p, V(-X - .12, 0, Z), V(.35, T + .7, Z), .1, tua); batang(p, V(0, T, Z), V(.42, T + .7, Z), .1, tua);
  // Tali dan pasak
  [[V(0, T, Z + .4), V(-3.4, -.4, 8.2)], [V(-2.1, 3.6, Z), V(-6.6, -.4, 5.4)], [V(-2.1, 3.6, -1), V(-7, -.4, -1)], [V(2.1, 3.6, -Z), V(6.8, -.4, -5.2)]].forEach(([q, w]) => { batang(p, q, w, .022, '#fff3dc'); batang(p, w.clone().add(V(0, -.1, 0)), w.clone().add(V(-.06, .38, 0)), .06, tua); });
  // Bendera kecil dan lampu
  const warna = ['#d9566c', '#4c8ea5', '#f0b34e', '#6b9c78']; for (let i = 0; i < 9; i++) { const u = i / 8, x = -1.9 + u * 3.8, y = 3.9 - Math.sin(u * Math.PI) * .42, s = new THREE.Shape(); s.moveTo(-.19, 0); s.lineTo(.19, 0); s.lineTo(0, -.42); s.closePath(); mesh(p, new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }), warna[i % 4]).position.set(x, y, -Z + .12); }
  B.lampuHias(p, [-3.75, .95, -3.8], [-.1, 6.7, -3.8], 7); B.lampuHias(p, [.1, 6.7, -3.8], [3.75, .95, -3.8], 7); B.lampuHias(p, [-.35, 6.5, -3.8], [-.35, 6.5, 3.9], 9);
  const l = hidup(grup(p, -.1, 6.9, .2)); batang(l, V(0, 0, 0), V(0, -1.5, 0), .02, '#4a3a44'); tab(l, .2, .26, .12, 0, -1.6, 0, '#3f6f74', 12); tab(l, .19, .19, .42, 0, -2.02, 0, '#ffe9b0', 12, { nyala: '#ffc45e', kuat: 2.4 }); tab(l, .27, .27, .1, 0, -2.12, 0, '#3f6f74', 12); bergerak.push(w => { l.rotation.z = Math.sin(w * 1.1) * .05; });

  // Musik di atas peti
  const peti = (x, z, w, h, d, r = 0) => { const q = grup(p, x, .08, z, r); box(q, w - .1, h - .1, d - .1, 0, .03, 0, '#6e432e', 0); const b = Math.round(h / .34); for (let i = 0; i < b; i++) { [1, -1].forEach(s => { box(q, w, h / b - .06, .07, 0, i * h / b, s * (d / 2 - .03), i % 2 ? kayu : '#c98a58', .02); box(q, .07, h / b - .06, d, s * (w / 2 - .03), i * h / b, 0, i % 2 ? kayu : '#c98a58', .02); }); } box(q, w, .09, d, 0, h - .06, 0, '#d59a66', .02); return q; };
  B.karpet(grup(p, .5, .09, .9), 2.7, ['#8d3f58', '#d9667c', '#f3c9a4', '#d9667c']);
  peti(-1.15, -2.95, 1.9, 1.15, 1.35); peti(.85, -2.95, 1.9, 1.15, 1.35); const mu = grup(p, -.15, 1.24, -2.9); B.piringan(grup(mu)); B.pelantang(grup(mu, -1.42, 0, -.05)); B.pelantang(grup(mu, 1.42, 0, -.05)); jadiPintu('radio', mu, 1.75);
  // Meja lipat dan buku harian
  const mj = grup(p, 3.05, .08, -.35, Math.PI / 2); box(mj, 2.9, .13, 1.6, 0, 1.15, 0, '#d59a66', .03); [-1.1, 1.1].forEach(x => { batang(mj, V(x, 0, -.65), V(x, 1.15, .6), .06, tua); batang(mj, V(x, 0, .65), V(x, 1.15, -.6), .06, tua); });
  const bu = grup(p, 3.0, 1.37, -.1, .2); B.buku(bu); jadiPintu('buku', bu, .8); const lt = grup(p, 3.2, 1.36, -1.4); tab(lt, .2, .22, .1, 0, 0, 0, '#d8433f', 14); tab(lt, .15, .15, .36, 0, .1, 0, '#ffe9b0', 14, { nyala: '#ffc45e', kuat: 2.6 }); tab(lt, .1, .21, .16, 0, .46, 0, '#d8433f', 14); const ct = cincin(lt, .16, .02, 0, .68, 0, '#4a3a44'); ct.rotation.x = 0; tab(p, .13, .11, .24, 3.5, 1.36, .85, '#f4efe4', 14);
  // Celengan
  peti(.35, 1.75, 1.95, .85, 1.6); const ce = grup(p, .3, .95, 1.68, -.35); B.celengan(ce); jadiPintu('celengan', ce, 1.75); B.koin(p, 1.05, .95, 2.25, 4); B.koin(p, .62, .95, 2.36, 2);
  // Kasur lipat, kantong tidur, kucing
  const ks = grup(p, -2.75, .08, .95); [-1.5, 0, 1.5].forEach(z => { batang(ks, V(-.75, 0, z), V(.75, .5, z), .05, tua); batang(ks, V(.75, 0, z), V(-.75, .5, z), .05, tua); }); box(ks, 1.75, .16, 3.8, 0, .48, 0, '#6f7f5a', .05); box(ks, 1.5, .34, 2.75, 0, .62, .42, '#3f7d96', .16); box(ks, 1.52, .12, .5, 0, .9, -.75, '#f0b34e', .05); box(ks, 1.25, .3, .72, 0, .64, -1.35, '#fff6e6', .14); for (let i = 0; i < 4; i++) box(ks, 1.52, .02, .04, 0, .965, -.1 + i * .48, '#2f657c', 0); const kc = grup(p, -2.7, 1.04, 1.75, .5); B.kucing(kc); jadiPintu('kucing', kc, .8);
  // Ransel, matras, sepatu, tanaman
  const rs = grup(p, 2.6, .08, 3.1, .5); jadiPintu('ransel', rs, 1.6); box(rs, .95, 1.2, .62, 0, 0, 0, '#d8783a', .16); box(rs, .72, .5, .2, 0, .12, .36, '#b95f2b', .08); box(rs, .98, .32, .7, 0, 1.0, 0, '#4f7a66', .1); const gl = tab(rs, .2, .2, 1.15, 0, 0, 0, '#4c8ea5', 14); gl.rotation.z = Math.PI / 2; gl.position.set(0, 1.46, 0); B.tanaman(grup(p, 3.75, .08, 2.35), .7).scale.setScalar(.72); const gt = grup(p, 2.75, .12, -3.45); B.gitar(gt).rotation.x = -.14; jadiPintu('gitar', gt, 2.6);
  sinar(p, -.1, 4.3, .6, '#ffb45c', 30, 10); sinar(p, 3.3, 2.7, -.4, '#ffb45c', 13, 6); sinar(p, 1.8, 3.2, 4, '#ffa65c', 11, 8);
}

// Awan tidak memakai garis tepi: alfa 0,5 dibaca sebagai tanda oleh pengolah gambar.
function bahanAwan(c) { const m = new THREE.MeshToonMaterial({ color: c, gradientMap: cat('#ffffff').gradientMap, blending: THREE.NoBlending }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=.5;'); }; return m; }

export function gunung(p, sinar) {
  // Tebing: lapisan rumput dan batu yang tepinya tidak rata. arah: 0 = kanan bawah di layar
  const pulau = (x, z, r, y, tebal, c, benih, k = .13, s = 30, o) => { const q = new THREE.Shape(); for (let i = 0; i < s; i++) { const a = i / s * Math.PI * 2, j = r * (1 + (acak(i + benih) - .5) * k + Math.sin(a * 3 + benih) * .045); i ? q.lineTo(Math.cos(a) * j, Math.sin(a) * j) : q.moveTo(Math.cos(a) * j, Math.sin(a) * j); } q.closePath(); const m = mesh(p, new THREE.ExtrudeGeometry(q, { depth: tebal, bevelEnabled: false }), c, o); m.rotation.x = -Math.PI / 2; m.position.set(x, y - tebal, z); return m; };
  pulau(1.4, 1.4, 11.3, .02, .55, '#8fbf66', 3); pulau(1.4, 1.4, 11.2, -.5, 1.1, '#a98b6c', 3); pulau(1.2, 1.2, 11.8, -1.5, 1.6, '#93775d', 9, .2); pulau(1, 1, 12.6, -3, 5, '#7c6552', 15, .24); pulau(1.4, 1.4, 10.4, .04, .05, '#9acb70', 3).castShadow = false;
  [[-6.5, 1, 1.7], [4, 7.6, 2.1], [8, -2.8, 1.5], [1, -7.6, 1.6], [9.4, 6.6, 1.6]].forEach((a, i) => { pulau(a[0], a[1], a[2], .055 + i * .004, .03, i % 2 ? '#84b55c' : '#a9d67e', i * 7, .25, 13).castShadow = false; });
  // Teras lebih tinggi di kiri belakang
  pulau(-8.6, -3.6, 3.3, 1.2, 1.4, '#a98b6c', 21, .2, 18); pulau(-8.6, -3.6, 3.3, 1.5, .34, '#8fbf66', 21, .2, 18);
  const pinus = (x, z, s, y = 0, w = 0) => { const g = grup(p, x, y, z); g.scale.setScalar(s); tab(g, .17, .24, .9, 0, 0, 0, '#6f4732', 9); [[1.35, 1.75], [1.12, 1.6], [.86, 1.45], [.56, 1.2]].forEach((q, i) => { const m = kerucut(g, q[0], q[1], 0, .6 + i * .88, 0, (w ? ['#4d8f7a', '#5aa088'] : ['#3f7d57', '#4d9065'])[i % 2], 10); m.rotation.y = i * .5; }); };
  [[-8.9, -4.6, 1.15, 1.5], [-10.3, -2.6, .95, 1.5, 1], [-7.4, -2.4, .8, 1.5], [-6.6, -7.4, 1.1, 0, 1], [-4.2, -8.6, .95], [3.6, -8, 1.05], [5.8, -7.4, .85, 0, 1], [8.8, -5.6, 1.15], [10.9, -2.6, .9], [-7.8, 5, 1.15], [-6.7, 7.6, .9, 0, 1], [-4.8, 9.6, 1.1], [11.4, 1.2, .85, 0, 1], [-.6, 11.6, .9]].forEach(a => pinus(...a));
  const batu = (x, z, s, i, y = 0) => { const m = mesh(p, new THREE.DodecahedronGeometry(s, 0), i % 2 ? '#a7a29c' : '#938d88'); m.position.set(x, y + s * .42, z); m.rotation.set(i, i * 2, i * .7); m.scale.y = .75; };
  [[-6.1, 3.2, .55], [-6.8, 3.7, .35], [6.2, -4.6, .6], [7, -4.2, .36], [8.9, 8, .7], [10.3, 4.4, .55], [2.2, 10.4, .6], [-2.4, 8.4, .4], [-9.5, 1.2, .9], [-5.8, -5.6, .5]].forEach((a, i) => batu(a[0], a[1], a[2], i));
  // Api unggun dan bangku kayu
  const A = grup(p, 7.3, .05, 3.5); for (let i = 0; i < 9; i++) { const a = i * .698, m = mesh(A, new THREE.DodecahedronGeometry(.2, 0), i % 2 ? '#a7a29c' : '#857f7a'); m.position.set(Math.cos(a) * .72, .1, Math.sin(a) * .72); } tab(A, .62, .62, .05, 0, 0, 0, '#4a3a38', 16); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; batang(A, V(Math.cos(a) * .5, .05, Math.sin(a) * .5), V(-Math.cos(a) * .1, .62, -Math.sin(a) * .1), .08, '#7a4a35'); }
  const api = [[.36, 1.05, '#f0632e', '#ff5a1e'], [.25, .8, '#f9a03a', '#ff9a2e'], [.14, .5, '#ffe08a', '#ffe08a']].map(([r, h, c, e], i) => { const m = hidup(kerucut(A, r, h, 0, 0, 0, c, 7, { nyala: e, kuat: .8 })); m.geometry.translate(0, h / 2, 0); m.position.set(i * .07, .12, i * .07); m.castShadow = false; return m; }); bergerak.push(w => api.forEach((m, i) => { m.scale.set(1 + Math.sin(w * 9 + i * 2) * .1, 1 + Math.sin(w * 11 + i * 1.7) * .16 + Math.sin(w * 17 + i) * .08, 1); m.rotation.y = w * 2 + i; }));
  [[1.75, .1, 1.45], [-.2, 1.8, .15], [-.6, -1.75, .25]].forEach(a => { const g = grup(A, a[0], 0, a[1], a[2]), m = tab(g, .3, .3, 1.7, 0, 0, 0, '#8a5a3c', 12); m.rotation.z = Math.PI / 2; m.position.y = .3; [-.86, .86].forEach(x => { const c = tab(g, .24, .24, .02, 0, 0, 0, '#e0b17c', 12); c.rotation.z = Math.PI / 2; c.position.set(x, .3, 0); }); }); const ktl = grup(A, 1, 0, -1.0); tab(ktl, .2, .24, .32, 0, 0, 0, '#4c8ea5', 14); tab(ktl, .08, .2, .1, 0, .32, 0, '#4c8ea5', 14);
  // Papan arah, jalan setapak, jemuran handuk, bunga
  const pr = grup(p, 4.2, .05, 7.7, .3); batang(pr, V(0, 0, 0), V(0, 2.1, 0), .09, '#7a4a35'); [[1.6, 1], [1.12, -1]].forEach(([y, s], i) => { box(pr, 1.25, .34, .09, s * .22, y, .08, i ? '#c98a58' : '#e0b17c', .03); box(pr, .66, .06, .02, s * .22, y + .14, .135, '#7a4a35', 0); });
  for (let i = 0; i < 9; i++) { const t = i / 8, m = tab(p, .42 + acak(i) * .14, .46 + acak(i) * .14, .07, 5.2 + t * 4.8 + Math.sin(t * 5) * .5, .03, -1.6 + t * .6 - Math.cos(t * 4) * .7, i % 2 ? '#c9c0b4' : '#b8afa4', 8); m.castShadow = false; }
  const rumput = [], bunga = [[], [], []]; for (let i = 0; i < 420; i++) { const a = acak(i) * 6.283, r = Math.sqrt(acak(i + 500)) * 10, x = 1.4 + Math.cos(a) * r, z = 1.4 + Math.sin(a) * r; if (Math.abs(x) < 5.2 && Math.abs(z) < 5 || Math.hypot(x - 7.3, z - 3.5) < 2.5) continue; i % 5 ? rumput.push([x, .16, z]) : bunga[i % 3].push([x, .26, z]); }
  const banyak = (geo, c, l) => { const m = new THREE.InstancedMesh(geo, cat(c), l.length), o = new THREE.Object3D(); l.forEach((t, i) => { o.position.set(...t); o.rotation.y = i; o.scale.setScalar(.7 + acak(i) * .6); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.receiveShadow = true; m.frustumCulled = false; p.add(m); }; banyak(new THREE.ConeGeometry(.1, .3, 4), '#6ea550', rumput); bunga.forEach((l, i) => banyak(new THREE.SphereGeometry(.1, 6, 5), ['#fff6e6', '#f2c14e', '#e58aa0'][i], l));

  // Puncak lain yang muncul dari awan. d = jauh ke belakang, s = ke kanan layar
  const puncak = (s, d, h, r, y, c, i) => { const g = grup(p, (s + d) / 1.414, y, (d - s) / 1.414, i); const q = new THREE.ConeGeometry(r, h, 11, 7), a = q.attributes.position;
    for (let k = 0; k < a.count; k++) { const f = (h / 2 - a.getY(k)) / h, sd = Math.round(Math.atan2(a.getZ(k), a.getX(k)) * 11 / 6.2832 + 11) % 11, j = 1 + (acak(sd + i * 9) - .5) * .5 + (acak(sd * 3 + i + Math.round(f * 7) * 7) - .5) * .28; a.setX(k, a.getX(k) * j); a.setZ(k, a.getZ(k) * j); }
    // Salju: sisi di atas batas yang bergerigi
    const z = q.toNonIndexed(), v = z.attributes.position, l = [[], []]; for (let k = 0; k < v.count; k += 3) { const y0 = (v.getY(k) + v.getY(k + 1) + v.getY(k + 2)) / 3 / h + .5, at = Math.atan2(v.getZ(k), v.getX(k)), t = l[y0 > .8 + Math.sin(at * 5 + i) * .05 ? 1 : 0]; for (let e = 0; e < 3; e++) t.push(v.getX(k + e), v.getY(k + e), v.getZ(k + e)); }
    l.forEach((t, k) => { if (!t.length) return; const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(t, 3)); o.computeVertexNormals(); mesh(g, o, c[k]).position.y = h / 2; }); };
  const jauh = ['#6f9bb0', '#f6f4ee'], dekat = ['#6a9a86', '#f6f4ee']; [[-11.5, -14, 11, 6.5, -11, dekat], [-4.5, -19, 12.5, 7, -13, jauh], [3.5, -17.5, 10, 6, -11.5, dekat], [11, -14, 11.5, 6.5, -11.5, jauh], [17, -9, 9, 5.5, -10.5, dekat], [-18, -8, 10, 6, -10, jauh], [-16, 5, 7.5, 5, -10, dekat], [16.5, 5, 7, 4.6, -10, jauh]].forEach((a, i) => puncak(...a, i + 1));
  // Lautan awan
  const w1 = bahanAwan('#ffffff'), w2 = bahanAwan('#b9d6ea'), dasar = mesh(p, new THREE.PlaneGeometry(160, 160), w2); dasar.rotation.x = -Math.PI / 2; dasar.position.y = -8.4; dasar.castShadow = false; dasar.userData.hidup = true;
  const geo = new THREE.SphereGeometry(1, 14, 9); [w1, w2].forEach((m, k) => { const J = 120, q = new THREE.InstancedMesh(geo, m, J), o = new THREE.Object3D(); q.frustumCulled = false; q.receiveShadow = false; p.add(q); const d = Array.from({ length: J }, (_, i) => { const u = i + k * 400; return { s: (acak(u) - .5) * 64, d: -27 + acak(u + 99) * 50, r: 1.5 + acak(u + 55) * 2.4, y: -8.3 + acak(u + 12) * .9 + k * -.3, v: .12 + acak(u + 3) * .16 }; }); bergerak.push(t => { d.forEach((c, i) => { const s = ((c.s + t * c.v + 32) % 64 + 64) % 64 - 32; o.position.set((s + c.d) / 1.414, c.y, (c.d - s) / 1.414); o.scale.set(c.r * 1.25, c.r * .55, c.r * 1.25); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.instanceMatrix.needsUpdate = true; }); });
  // Burung dan kunang-kunang
  for (let i = 0; i < 4; i++) { const g = hidup(grup(p)), s = [-1, 1].map(k => { const q = grup(g); box(q, .5, .04, .16, k * .25, 0, 0, '#4a4150', 0).castShadow = false; return q; }); bergerak.push((t, n) => { const q = (t * .9 + i * 1.3) % 46 - 23; g.visible = n < .5; g.position.set((q - 9 - i * .8) / 1.414, -1 + Math.sin(t + i) * .3, (-9 - i * .8 - q) / 1.414); g.rotation.y = Math.PI / 4; s[0].rotation.z = -Math.sin(t * 7 + i) * .5; s[1].rotation.z = Math.sin(t * 7 + i) * .5; }); }
  for (let i = 0; i < 14; i++) { const b = hidup(bola(p, .06, .06, .06, 0, 0, 0, '#fff0a8', { nyala: '#f6ff8a', kuat: 4 })), a = i * 2.4, r = 6.5 + (i % 4) * 1.1; b.castShadow = false; bergerak.push((t, n) => { b.visible = n > .6 && Math.sin(t * 1.3 + i * 2) > -.4; b.position.set(1.4 + Math.cos(a) * r + Math.sin(t * .5 + i) * .8, .9 + Math.sin(t * .9 + i * 3) * .5, 1.4 + Math.sin(a) * r + Math.cos(t * .4 + i) * .8); }); }
  sinar(p, 7.3, 1.5, 3.5, '#ff8a3c', 44, 11);
}
