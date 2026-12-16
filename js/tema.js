// Dimuat paling awal supaya halaman tidak berkedip putih. Tanpa pilihan tersimpan, mengikuti perangkat.
(() => {
  let t = ''; try { t = localStorage.getItem('tema'); } catch {}
  document.documentElement.dataset.tema = t === 'gelap' || t === 'terang' ? t : matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang';
})();
