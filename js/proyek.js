// Daftar proyek. Untuk menambah proyek, salin satu blok lalu ganti isinya.
// "benda" menentukan benda di tenda yang menjadi pintunya. Yang tersedia:
//   buku, radio, celengan  (sudah dipakai)
//   kucing, gitar, ransel  (sudah ada di tenda, tinggal dipakai)
// "warna" adalah warna layar saat berpindah ke proyek itu.
const PROYEK = [
  {
    nama: 'Cerita',
    url: 'https://cerita.randomhub.online/',
    benda: 'buku',
    judul: 'Buku harian',
    teks: 'Sebuah buku harian. Ada cerita yang menunggu dibaca di dalamnya.',
    warna: '#8e3046',
  },
  {
    nama: 'Music',
    url: 'https://music.randomhub.online/',
    benda: 'radio',
    judul: 'Pemutar musik',
    teks: 'Piringan hitamnya masih berputar. Lagunya terdengar pelan.',
    warna: '#235a78',
  },
  {
    nama: 'Wallet',
    url: 'https://wallet.randomhub.online/',
    benda: 'celengan',
    judul: 'Celengan',
    teks: 'Sebuah koin baru saja masuk. Catatan uang tersimpan di sini.',
    warna: '#2f6b4f',
  },
];

// Tautan biasa. Tampil sebagai daftar sampai tenda siap, dan tetap dipakai kalau 3D tidak bisa jalan.
document.getElementById('benda').append(...PROYEK.map(p => {
  const a = document.createElement('a'); a.href = p.url; a.textContent = p.nama; a.setAttribute('aria-label', p.judul + ', menuju ' + p.nama); a.draggable = false; return a;
}));
