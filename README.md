# randomhub

Halaman induk `randomhub.online`: tenda pixel di puncak gunung dengan benda yang menjadi pintu ke tiap proyek. HTML, CSS, dan JavaScript biasa, tanpa build. Gambar 3D memakai three.js dari CDN, versinya dikunci di `js/benda.js` dan `index.html`.

## Menambah proyek

Buka `js/proyek.js`, salin satu blok, lalu ganti isinya. Benda `kucing`, `gitar`, dan `ransel` sudah ada di tenda dan siap dijadikan pintu. Benda baru dibuat di `js/tenda.js`, lalu didaftarkan dengan `jadiPintu`.

Tambahkan juga tautannya di bagian `<noscript>` pada `index.html`.

GitHub Pages menyimpan berkas lama sekitar 10 menit, jadi perubahan baru terlihat setelah itu.

## Isi folder

- `js/proyek.js`: daftar proyek
- `js/benda.js`: alat bentuk dan benda kecil
- `js/tenda.js`: isi tenda dan pegunungan
- `js/main.js`: kamera, siang dan malam, sentuhan, dialog, perpindahan halaman
- `js/tema.js`: memasang tema sebelum halaman tampil
- `css/main.css`: tampilan teks, tombol, dan dialog
