// =========================================================================
// 1. MENGATUR TAMPILAN TEMPLAT RUMUS INPUT SESUAI JENIS INTEGRAL
// =========================================================================
function gantiTemplate(val1, val2, val3) {
  const jenis = document.getElementById("jenisIntegral").value;
  const wadah = document.getElementById("templateIntegran");

  if (jenis === "dasar") {
    const a = val1 !== undefined ? val1 : 3;
    const b = val2 !== undefined ? val2 : -2;
    const c = val3 !== undefined ? val3 : 0;
    wadah.innerHTML =
      '( <input type="number" id="inA" class="angka-tinta" value="' + a + '" step="any"> x&sup2; + ' +
      '<input type="number" id="inB" class="angka-tinta" value="' + b + '" step="any"> x + ' +
      '<input type="number" id="inC" class="angka-tinta" value="' + c + '" step="any"> )';
  } else if (jenis === "sub1") {
    const a = val1 !== undefined ? val1 : 2;
    const b = val2 !== undefined ? val2 : 1;
    const n = val3 !== undefined ? val3 : 3;
    wadah.innerHTML =
      '( <input type="number" id="inA" class="angka-tinta" value="' + a + '" step="any"> x + ' +
      '<input type="number" id="inB" class="angka-tinta" value="' + b + '" step="any"> )' +
      '<input type="number" id="inN" class="angka-tinta pangkat-tinta" value="' + n + '" step="any" title="Pangkat n">';
  } else if (jenis === "sub2") {
    const a = val1 !== undefined ? val1 : 1;
    const b = val2 !== undefined ? val2 : 1;
    const n = val3 !== undefined ? val3 : 3;
    wadah.innerHTML =
      'x ( <input type="number" id="inA" class="angka-tinta" value="' + a + '" step="any"> x&sup2; + ' +
      '<input type="number" id="inB" class="angka-tinta" value="' + b + '" step="any"> )' +
      '<input type="number" id="inN" class="angka-tinta pangkat-tinta" value="' + n + '" step="any" title="Pangkat n">';
  } else if (jenis === "parsial") {
    const a = val1 !== undefined ? val1 : 1;
    const b = val2 !== undefined ? val2 : 1;
    const n = val3 !== undefined ? val3 : 1;
    wadah.innerHTML =
      'x ( <input type="number" id="inA" class="angka-tinta" value="' + a + '" step="any"> x + ' +
      '<input type="number" id="inB" class="angka-tinta" value="' + b + '" step="any"> )' +
      '<input type="number" id="inN" class="angka-tinta pangkat-tinta" value="' + n + '" step="any" title="Pangkat n">';
  }
}

// Jalankan saat halaman pertama kali dibuka
gantiTemplate();

// Fungsi tombol preset uji cepat
function isiContoh(jenis, bA, bB, v1, v2, v3) {
  document.getElementById("jenisIntegral").value = jenis;
  document.getElementById("batasA").value = bA;
  document.getElementById("batasB").value = bB;
  gantiTemplate(v1, v2, v3);
  hitungIntegral();
}

// =========================================================================
// 2. FUNGSI BANTU FORMAT MATEMATIKA DASAR (PECAHAN, PANGKAT, & STEPPER)
// =========================================================================

// Mengubah desimal sederhana menjadi pecahan (contoh: 1.875 -> 15/8)
function kePecahan(angka) {
  if (Math.abs(angka) < 0.0000001) return "0";
  if (Number.isInteger(angka)) return angka.toString();

  for (let penyebut = 2; penyebut <= 1000; penyebut++) {
    const pembilang = angka * penyebut;
    if (Math.abs(pembilang - Math.round(pembilang)) < 0.000001) {
      return Math.round(pembilang) + "/" + penyebut;
    }
  }
  return Number(angka.toFixed(4)).toString();
}

// Membuat tampilan pecahan bertingkat HTML agar kotretan mudah dibaca
function htmlPecahan(atas, bawah) {
  return (
    '<span class="pecahan"><span>' + atas + '</span><span>' + bawah + '</span></span>'
  );
}

// Format bentuk (ax + b) atau (ax² + b) dengan tanda + / − yang rapi
function formatDalamKurung(a, b, variabel) {
  const bagianA = a === 1 ? variabel : a === -1 ? "&minus;" + variabel : a + variabel;
  if (b === 0) return bagianA;
  if (b > 0) return bagianA + " + " + b;
  return bagianA + " &minus; " + Math.abs(b);
}

// Membuat satu item langkah bernomor bulat (1, 2, 3, dst.)
function buatKartuLangkah(nomor, judul, isiHtml) {
  return (
    '<div class="step-item">' +
      '<div class="step-kiri">' +
        '<div class="step-nomor">' + nomor + '</div>' +
        '<div class="step-garis"></div>' +
      '</div>' +
      '<div class="step-kartu">' +
        '<div class="step-judul">' + judul + '</div>' +
        '<div class="step-isi">' + isiHtml + '</div>' +
      '</div>' +
    '</div>'
  );
}

// =========================================================================
// 3. FUNGSI UTAMA: MENGHITUNG INTEGRAL STEP-BY-STEP SESUAI MATERI VIDEO
// =========================================================================
function hitungIntegral() {
  const jenis = document.getElementById("jenisIntegral").value;
  const strA = document.getElementById("batasA").value.trim();
  const strB = document.getElementById("batasB").value.trim();
  const kotakHasil = document.getElementById("areaHasil");
  kotakHasil.style.display = "block";

  // Validasi kelengkapan batas integral tentu
  const adalahTentu = strA !== "" && strB !== "";
  if ((strA === "" && strB !== "") || (strA !== "" && strB === "")) {
    kotakHasil.innerHTML =
      '<div class="kotak-jawaban gagal"><b>Input Batas Belum Lengkap:</b> Isi kedua batas (<b>a</b> dan <b>b</b>) untuk integral tentu, atau kosongkan keduanya untuk integral tak tentu.</div>';
    return;
  }

  const batasA = adalahTentu ? parseFloat(strA) : 0;
  const batasB = adalahTentu ? parseFloat(strB) : 0;

  let daftarLangkah = "";
  let noLangkah = 1;
  let teksHasilTakTentu = "";
  let fungsiF; // Anti-turunan F(x)
  let fungsiIntegran; // Integran awal f(x)

  // -----------------------------------------------------------------------
  // KASUS 1: INTEGRAL DASAR POLINOMIAL ∫ (ax² + bx + c) dx
  // -----------------------------------------------------------------------
  if (jenis === "dasar") {
    const a = parseFloat(document.getElementById("inA").value) || 0;
    const b = parseFloat(document.getElementById("inB").value) || 0;
    const c = parseFloat(document.getElementById("inC").value) || 0;

    // Langkah 1: Pisahkan integral per suku
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Identifikasi Soal &amp; Pisahkan Integrasi Per Suku",
      'Gunakan sifat linearitas integral dengan memecah fungsi polinomial menjadi penjumlahan integral tiap suku:' +
      '<div class="rumus-baris">&int; (' + a + 'x&sup2; + (' + b + ')x + (' + c + ')) dx = ' +
      '&int; ' + a + 'x&sup2; dx + &int; (' + b + ')x dx + &int; (' + c + ') dx</div>'
    );

    // Langkah 2: Terapkan kaidah pangkat per suku
    const koefX3 = kePecahan(a / 3);
    const koefX2 = kePecahan(b / 2);

    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Terapkan Kaidah Pangkat Per Suku",
      'Gunakan rumus dasar <b>&int; k &middot; x<sup>n</sup> dx = ' + htmlPecahan("k", "n + 1") + ' x<sup>n+1</sup></b> untuk setiap suku:' +
      '<div class="rumus-baris">' +
        '&bull; Suku x&sup2;: ' + htmlPecahan(a, "2 + 1") + ' x<sup>2+1</sup> = ' + htmlPecahan(a, "3") + ' x&sup3; = <b>(' + koefX3 + ')x&sup3;</b><br>' +
        '&bull; Suku x&sup1;: ' + htmlPecahan(b, "1 + 1") + ' x<sup>1+1</sup> = ' + htmlPecahan(b, "2") + ' x&sup2; = <b>(' + koefX2 + ')x&sup2;</b><br>' +
        '&bull; Suku konstanta: ' + htmlPecahan(c, "0 + 1") + ' x<sup>0+1</sup> = <b>(' + c + ')x</b>' +
      '</div>'
    );

    // Susun bentuk ringkas F(x)
    const bagianF = [];
    if (a !== 0) {
      bagianF.push((a / 3 === 1 ? "" : a / 3 === -1 ? "&minus;" : koefX3) + "x&sup3;");
    }
    if (b !== 0) {
      const nilaiB2 = b / 2;
      const tandaB = bagianF.length > 0 ? (nilaiB2 > 0 ? " + " : " &minus; ") : (nilaiB2 < 0 ? "&minus;" : "");
      const absB2 = Math.abs(nilaiB2) === 1 ? "" : kePecahan(Math.abs(nilaiB2));
      bagianF.push(tandaB + absB2 + "x&sup2;");
    }
    if (c !== 0) {
      const tandaC = bagianF.length > 0 ? (c > 0 ? " + " : " &minus; ") : (c < 0 ? "&minus;" : "");
      bagianF.push(tandaC + Math.abs(c) + "x");
    }
    teksHasilTakTentu = bagianF.length > 0 ? bagianF.join("") : "0";

    // Langkah 3: Susun anti-turunan F(x)
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Gabungkan Menjadi Anti-Turunan F(x)",
      'Jumlahkan seluruh hasil integrasi suku menjadi fungsi anti-turunan <b>F(x)</b>:' +
      '<div class="rumus-baris">F(x) = <span class="sorot-biru">' + teksHasilTakTentu + '</span>' + (adalahTentu ? '' : ' + C') + '</div>'
    );

    fungsiF = function (x) {
      return (a / 3) * Math.pow(x, 3) + (b / 2) * Math.pow(x, 2) + c * x;
    };
    fungsiIntegran = function (x) {
      return a * Math.pow(x, 2) + b * x + c;
    };
  }

  // -----------------------------------------------------------------------
  // KASUS 2: SUBSTITUSI 1 -> ∫ (ax + b)ⁿ dx
  // -----------------------------------------------------------------------
  else if (jenis === "sub1") {
    const a = parseFloat(document.getElementById("inA").value) || 0;
    const b = parseFloat(document.getElementById("inB").value) || 0;
    const n = parseFloat(document.getElementById("inN").value);

    // Validasi input tidak didukung (a = 0 atau n = -1)
    if (a === 0 || n === -1 || isNaN(n)) {
      kotakHasil.innerHTML =
        '<div class="kotak-jawaban gagal"><b>Input Tidak Didukung:</b> Nilai <b>a</b> tidak boleh 0 dan pangkat <b>n</b> tidak boleh <b>&minus;1</b> pada templat substitusi (karena n + 1 = 0 menyebabkan pembagian dengan nol / menghasilkan bentuk ln).</div>';
      return;
    }

    const ekspresiU = formatDalamKurung(a, b, "x");
    const nBaru = n + 1;
    const penyebut = a * nBaru;
    teksHasilTakTentu = "(" + ekspresiU + ")<sup>" + nBaru + "</sup> / (" + penyebut + ")";

    // Langkah 1: Pemisalan u
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Pemisalan Variabel u (Bagian di Dalam Kurung)",
      'Sesuai ciri khusus integral substitusi, misalkan bentuk di dalam kurung sebagai <b>u</b>:' +
      '<div class="rumus-baris">u = <span class="sorot-biru">' + ekspresiU + '</span></div>'
    );

    // Langkah 2: Turunan du dan nyatakan dx
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Turunkan u untuk Mencari du dan Nyatakan dx",
      'Diferensialkan <b>u</b> terhadap <b>x</b>, lalu ubah persamaan ke bentuk <b>dx = &hellip;</b>:' +
      '<div class="rumus-baris">' +
        htmlPecahan("du", "dx") + ' = ' + a + ' &rArr; du = ' + a + ' dx &rArr; <b>dx = ' + htmlPecahan("du", a) + '</b>' +
      '</div>'
    );

    // Langkah 3: Substitusi u dan dx ke soal awal
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Substitusikan u dan dx ke Integral Awal",
      'Ganti <b>(' + ekspresiU + ')</b> menjadi <b>u</b> dan <b>dx</b> menjadi <b>du / ' + a + '</b>:' +
      '<div class="rumus-baris">' +
        '&int; (' + ekspresiU + ')<sup>' + n + '</sup> dx = &int; u<sup>' + n + '</sup> &middot; ' + htmlPecahan("du", a) +
      '</div>'
    );

    // Langkah 4: Keluarkan konstanta dan integralkan terhadap u
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Keluarkan Konstanta &amp; Integralkan terhadap u",
      'Keluarkan konstanta <b>1/' + a + '</b> ke depan tanda integral, lalu terapkan kaidah pangkat pada <b>u<sup>' + n + '</sup></b>:' +
      '<div class="rumus-baris">' +
        '= ' + htmlPecahan("1", a) + ' &int; u<sup>' + n + '</sup> du = ' +
        htmlPecahan("1", a) + ' &middot; ' + htmlPecahan("u<sup>" + n + " + 1</sup>", n + " + 1") +
        ' = ' + htmlPecahan("u<sup>" + nBaru + "</sup>", a + " &middot; (" + nBaru + ")") +
        ' = <b>' + htmlPecahan("u<sup>" + nBaru + "</sup>", penyebut) + '</b>' +
      '</div>'
    );

    // Langkah 5: Kembalikan u ke variabel x
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Kembalikan Pemisalan u ke Bentuk x Awal",
      'Substitusikan kembali <b>u = ' + ekspresiU + '</b> ke hasil integrasi:' +
      '<div class="rumus-baris">F(x) = <span class="sorot-biru">' +
        htmlPecahan("(" + ekspresiU + ")<sup>" + nBaru + "</sup>", penyebut) +
      '</span>' + (adalahTentu ? '' : ' + C') + '</div>'
    );

    // Langkah 6 (jika integral tentu): Perubahan batas variabel u
    if (adalahTentu) {
      const uA = a * batasA + b;
      const uB = a * batasB + b;
      daftarLangkah += buatKartuLangkah(
        noLangkah++,
        "Perubahan Batas Variabel u (Integral Tentu)",
        'Hitung nilai batas baru dalam variabel <b>u = ' + ekspresiU + '</b>:' +
        '<div class="rumus-baris">' +
          '&bull; Batas bawah: saat x = ' + batasA + ' &rarr; u = ' + a + '(' + batasA + ') + (' + b + ') = <b>' + uA + '</b><br>' +
          '&bull; Batas atas: saat x = ' + batasB + ' &rarr; u = ' + a + '(' + batasB + ') + (' + b + ') = <b>' + uB + '</b>' +
        '</div>'
      );
    }

    fungsiF = function (x) {
      return Math.pow(a * x + b, nBaru) / penyebut;
    };
    fungsiIntegran = function (x) {
      return Math.pow(a * x + b, n);
    };
  }

  // -----------------------------------------------------------------------
  // KASUS 3: SUBSTITUSI 2 -> ∫ x(ax² + b)ⁿ dx
  // -----------------------------------------------------------------------
  else if (jenis === "sub2") {
    const a = parseFloat(document.getElementById("inA").value) || 0;
    const b = parseFloat(document.getElementById("inB").value) || 0;
    const n = parseFloat(document.getElementById("inN").value);

    if (a === 0 || n === -1 || isNaN(n)) {
      kotakHasil.innerHTML =
        '<div class="kotak-jawaban gagal"><b>Input Tidak Didukung:</b> Nilai <b>a</b> tidak boleh 0 dan pangkat <b>n</b> tidak boleh <b>&minus;1</b> pada templat substitusi (karena pembagian dengan nol / menghasilkan bentuk ln).</div>';
      return;
    }

    const ekspresiU = formatDalamKurung(a, b, "x&sup2;");
    const turunanU = 2 * a;
    const nBaru = n + 1;
    const penyebut = turunanU * nBaru;
    teksHasilTakTentu = "(" + ekspresiU + ")<sup>" + nBaru + "</sup> / (" + penyebut + ")";

    // Langkah 1: Pemisalan u
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Identifikasi Hubungan Turunan &amp; Pemisalan u",
      'Terdapat hubungan turunan antara <b>x</b> di luar kurung dan <b>' + ekspresiU + '</b> di dalam kurung. Misalkan bentuk di dalam kurung sebagai <b>u</b>:' +
      '<div class="rumus-baris">u = <span class="sorot-biru">' + ekspresiU + '</span></div>'
    );

    // Langkah 2: Turunan du dan nyatakan dx
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Turunkan u untuk Mencari du dan Nyatakan dx",
      'Diferensialkan <b>u</b> terhadap <b>x</b> untuk memperoleh persamaan <b>dx</b>:' +
      '<div class="rumus-baris">' +
        htmlPecahan("du", "dx") + ' = ' + turunanU + 'x &rArr; du = ' + turunanU + 'x dx &rArr; <b>dx = ' + htmlPecahan("du", turunanU + "x") + '</b>' +
      '</div>'
    );

    // Langkah 3: Substitusi dan pencoretan variabel x yang sama
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Substitusikan ke Soal &amp; Coret Variabel x yang Sama",
      'Masukkan <b>u</b> dan <b>dx</b> ke soal awal, lalu coret variabel <b>x</b> yang sama pada pembilang dan penyebut:' +
      '<div class="rumus-baris">' +
        '&int; x(' + ekspresiU + ')<sup>' + n + '</sup> dx = &int; <span class="coret">x</span> &middot; u<sup>' + n + '</sup> &middot; ' +
        htmlPecahan("du", turunanU + '<span class="coret">x</span>') +
        ' = &int; ' + htmlPecahan("1", turunanU) + ' u<sup>' + n + '</sup> du' +
      '</div>'
    );

    // Langkah 4: Keluarkan konstanta dan integralkan terhadap u
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Keluarkan Konstanta &amp; Integralkan terhadap u",
      'Keluarkan konstanta <b>1/' + turunanU + '</b> ke depan tanda integral, lalu integralkan <b>u<sup>' + n + '</sup></b>:' +
      '<div class="rumus-baris">' +
        '= ' + htmlPecahan("1", turunanU) + ' &int; u<sup>' + n + '</sup> du = ' +
        htmlPecahan("1", turunanU) + ' &middot; ' + htmlPecahan("u<sup>" + n + " + 1</sup>", n + " + 1") +
        ' = ' + htmlPecahan("u<sup>" + nBaru + "</sup>", turunanU + " &middot; (" + nBaru + ")") +
        ' = <b>' + htmlPecahan("u<sup>" + nBaru + "</sup>", penyebut) + '</b>' +
      '</div>'
    );

    // Langkah 5: Kembalikan u ke bentuk x
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Kembalikan Pemisalan u ke Bentuk x Awal",
      'Ganti kembali variabel <b>u</b> dengan <b>' + ekspresiU + '</b>:' +
      '<div class="rumus-baris">F(x) = <span class="sorot-biru">' +
        htmlPecahan("(" + ekspresiU + ")<sup>" + nBaru + "</sup>", penyebut) +
      '</span>' + (adalahTentu ? '' : ' + C') + '</div>'
    );

    // Langkah 6 (jika integral tentu): Perubahan batas u
    if (adalahTentu) {
      const uA = a * Math.pow(batasA, 2) + b;
      const uB = a * Math.pow(batasB, 2) + b;
      daftarLangkah += buatKartuLangkah(
        noLangkah++,
        "Perubahan Batas Variabel u (Integral Tentu)",
        'Hitung perubahan batas dari variabel <b>x</b> ke variabel <b>u = ' + ekspresiU + '</b>:' +
        '<div class="rumus-baris">' +
          '&bull; Batas bawah: saat x = ' + batasA + ' &rarr; u = ' + a + '(' + batasA + ')&sup2; + (' + b + ') = <b>' + uA + '</b><br>' +
          '&bull; Batas atas: saat x = ' + batasB + ' &rarr; u = ' + a + '(' + batasB + ')&sup2; + (' + b + ') = <b>' + uB + '</b>' +
        '</div>'
      );
    }

    fungsiF = function (x) {
      return Math.pow(a * Math.pow(x, 2) + b, nBaru) / penyebut;
    };
    fungsiIntegran = function (x) {
      return x * Math.pow(a * Math.pow(x, 2) + b, n);
    };
  }

  // -----------------------------------------------------------------------
  // KASUS 4: INTEGRAL PARSIAL -> ∫ x(ax + b)ⁿ dx
  // -----------------------------------------------------------------------
  else if (jenis === "parsial") {
    const a = parseFloat(document.getElementById("inA").value) || 0;
    const b = parseFloat(document.getElementById("inB").value) || 0;
    const n = parseFloat(document.getElementById("inN").value);

    if (a === 0 || n === -1 || n === -2 || isNaN(n)) {
      kotakHasil.innerHTML =
        '<div class="kotak-jawaban gagal"><b>Input Tidak Didukung:</b> Nilai <b>a</b> tidak boleh 0, serta nilai <b>n</b> tidak boleh <b>&minus;1</b> atau <b>&minus;2</b> pada integral parsial (menghindari pembagian dengan nol).</div>';
      return;
    }

    const ekspresiLinear = formatDalamKurung(a, b, "x");
    const n1 = n + 1;
    const n2 = n + 2;
    const peny1 = a * n1;
    const peny2 = a * a * n1 * n2;

    teksHasilTakTentu =
      "x(" + ekspresiLinear + ")<sup>" + n1 + "</sup> / (" + peny1 + ") &minus; (" +
      ekspresiLinear + ")<sup>" + n2 + "</sup> / (" + peny2 + ")";

    // Langkah 1: Pemilihan u dan dv
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Pemilihan u dan dv (Rumus: &int; u dv = u &middot; v &minus; &int; v du)",
      'Karena tidak ada hubungan turunan yang saling mencoret antara <b>x</b> dan <b>(' + ekspresiLinear + ')<sup>' + n + '</sup></b>, pisahkan soal menjadi <b>u</b> (yang diturunkan) dan <b>dv</b> (yang diintegralkan):' +
      '<div class="rumus-baris">' +
        '&bull; Pilih <b>u = x</b><br>' +
        '&bull; Pilih <b>dv = (' + ekspresiLinear + ')<sup>' + n + '</sup> dx</b>' +
      '</div>'
    );

    // Langkah 2: Hitung du dan v
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Hitung Turunan du dan Integral v",
      'Turunkan <b>u</b> untuk mendapat <b>du</b>, dan integralkan <b>dv</b> menggunakan rumus dasar &int; (ax + b)<sup>n</sup> dx = ' +
      htmlPecahan("(ax + b)<sup>n+1</sup>", "a(n + 1)") + ':' +
      '<div class="rumus-baris">' +
        '&bull; Turunan u: <b>du = 1 dx = dx</b><br>' +
        '&bull; Integral dv: <b>v</b> = ' + htmlPecahan("(" + ekspresiLinear + ")<sup>" + n + " + 1</sup>", a + " &middot; (" + n + " + 1)") +
        ' = <b>' + htmlPecahan("(" + ekspresiLinear + ")<sup>" + n1 + "</sup>", peny1) + '</b>' +
      '</div>'
    );

    // Langkah 3: Masukkan ke rumus u*v - ∫ v du
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Substitusikan u, v, dan du ke Rumus Integral Parsial",
      'Masukkan komponen yang sudah diperoleh ke dalam rumus <b>&int; u dv = u &middot; v &minus; &int; v du</b>:' +
      '<div class="rumus-baris">' +
        '&int; x(' + ekspresiLinear + ')<sup>' + n + '</sup> dx = x &middot; ' +
        htmlPecahan("(" + ekspresiLinear + ")<sup>" + n1 + "</sup>", peny1) +
        ' &minus; &int; ' + htmlPecahan("(" + ekspresiLinear + ")<sup>" + n1 + "</sup>", peny1) + ' &middot; dx' +
      '</div>'
    );

    // Langkah 4: Keluarkan konstanta dan selesaikan integral sisa ∫ v du
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Keluarkan Konstanta &amp; Selesaikan Integral Sisa (&int; v du)",
      'Keluarkan konstanta <b>1/(' + peny1 + ')</b> dari integral kedua, lalu integralkan kembali <b>(' + ekspresiLinear + ')<sup>' + n1 + '</sup></b>:' +
      '<div class="rumus-baris">' +
        '= ' + htmlPecahan("x(" + ekspresiLinear + ")<sup>" + n1 + "</sup>", peny1) +
        ' &minus; ' + htmlPecahan("1", peny1) + ' &int; (' + ekspresiLinear + ')<sup>' + n1 + '</sup> dx<br>' +
        '= ' + htmlPecahan("x(" + ekspresiLinear + ")<sup>" + n1 + "</sup>", peny1) +
        ' &minus; ' + htmlPecahan("1", peny1) + ' &middot; ' +
        htmlPecahan("(" + ekspresiLinear + ")<sup>" + n1 + " + 1</sup>", a + " &middot; (" + n1 + " + 1)") +
      '</div>'
    );

    // Langkah 5: Hasil akhir anti-turunan + Ringkasan Metode Tanzalin (Materi Video)
    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Sederhanakan Anti-Turunan F(x) &amp; Pengecekan Tabel Tanzalin",
      'Kalikan penyebut pada suku kedua sehingga diperoleh hasil anti-turunan lengkap:' +
      '<div class="rumus-baris">F(x) = <span class="sorot-biru">' +
        htmlPecahan("x(" + ekspresiLinear + ")<sup>" + n1 + "</sup>", peny1) +
        ' &minus; ' +
        htmlPecahan("(" + ekspresiLinear + ")<sup>" + n2 + "</sup>", peny2) +
      '</span>' + (adalahTentu ? '' : ' + C') + '</div>' +
      '<p style="margin-top:10px; font-size:0.86rem; color:#475569;"><b>Pengecekan Metode Tanzalin (Sesuai Materi Video):</b> Kolom kiri diturunkan sampai 0, kolom kanan diintegralkan sampai sejajar, dengan tanda selang-seling (+, &minus;, +):</p>' +
      '<table>' +
        '<tr><th>Bagian Turun (u)</th><th>Tanda</th><th>Bagian Naik / Integral (dv)</th></tr>' +
        '<tr><td>x</td><td><b>(+)</b></td><td>(' + ekspresiLinear + ')<sup>' + n + '</sup></td></tr>' +
        '<tr><td>1</td><td><b>(&minus;)</b></td><td>' + htmlPecahan("(" + ekspresiLinear + ")<sup>" + n1 + "</sup>", peny1) + '</td></tr>' +
        '<tr><td>0</td><td><b>(+)</b></td><td>' + htmlPecahan("(" + ekspresiLinear + ")<sup>" + n2 + "</sup>", peny2) + '</td></tr>' +
      '</table>'
    );

    fungsiF = function (x) {
      const suku1 = (x * Math.pow(a * x + b, n1)) / peny1;
      const suku2 = Math.pow(a * x + b, n2) / peny2;
      return suku1 - suku2;
    };
    fungsiIntegran = function (x) {
      return x * Math.pow(a * x + b, n);
    };
  }

  // -----------------------------------------------------------------------
  // 4. EVALUASI INTEGRAL TENTU F(b) - F(a) & BANNER HASIL UTAMA
  // -----------------------------------------------------------------------
  let bannerHasil = "";
  if (!adalahTentu) {
    bannerHasil =
      '<div class="kotak-jawaban sukses">' +
        '<b>Hasil Integral Tak Tentu (Memuat Konstanta + C):</b><br>' +
        'F(x) = ' + teksHasilTakTentu + ' + C' +
      '</div>';
  } else {
    const nilaiB = fungsiF(batasB);
    const nilaiA = fungsiF(batasA);
    const hasilTentu = nilaiB - nilaiA;

    daftarLangkah += buatKartuLangkah(
      noLangkah++,
      "Evaluasi Integral Tentu: F(b) &minus; F(a)",
      'Substitusikan batas atas <b>b = ' + batasB + '</b> dan batas bawah <b>a = ' + batasA + '</b> ke dalam anti-turunan <b>F(x)</b> (tanpa konstanta C):' +
      '<div class="rumus-baris">' +
        '&bull; Batas atas F(' + batasB + ') = <b>' + kePecahan(nilaiB) + '</b>' +
        (Number.isInteger(nilaiB) ? '' : ' (' + Number(nilaiB.toFixed(6)) + ')') + '<br>' +
        '&bull; Batas bawah F(' + batasA + ') = <b>' + kePecahan(nilaiA) + '</b>' +
        (Number.isInteger(nilaiA) ? '' : ' (' + Number(nilaiA.toFixed(6)) + ')') + '<br>' +
        '&bull; F(' + batasB + ') &minus; F(' + batasA + ') = (' + kePecahan(nilaiB) + ') &minus; (' + kePecahan(nilaiA) + ') = ' +
        '<span class="sorot-biru">' + kePecahan(hasilTentu) + '</span>' +
      '</div>'
    );

    bannerHasil =
      '<div class="kotak-jawaban sukses">' +
        '<b>Hasil Integral Tentu (&int; dari ' + batasA + ' ke ' + batasB + '):</b><br>' +
        'Nilai = <b>' + kePecahan(hasilTentu) + '</b> (desimal: ' + Number(hasilTentu.toFixed(4)) + ')<br>' +
        '<span style="font-size:0.88rem; color:#166534;">Anti-turunan: F(x) = ' + teksHasilTakTentu + '</span>' +
      '</div>';
  }

  // -----------------------------------------------------------------------
  // 5. LANGKAH VERIFIKASI TURUNAN F'(x) = f(x) PADA x = 0, 1, DAN 2
  // -----------------------------------------------------------------------
  const h = 0.00001;
  const titikUji = [0, 1, 2];
  let barisTabel = "";

  for (let i = 0; i < titikUji.length; i++) {
    const xUji = titikUji[i];
    const nilaiAsli = fungsiIntegran(xUji);
    const turunanF = (fungsiF(xUji + h) - fungsiF(xUji - h)) / (2 * h);
    const cocok = Math.abs(nilaiAsli - turunanF) < 0.001;

    barisTabel +=
      "<tr>" +
        "<td>x = " + xUji + "</td>" +
        "<td>" + Number(nilaiAsli.toFixed(4)) + "</td>" +
        "<td>" + Number(turunanF.toFixed(4)) + "</td>" +
        '<td class="' + (cocok ? "status-lulus" : "") + '">' +
          (cocok ? "Lulus &#10004;" : "Tidak Cocok &#10008;") +
        "</td>" +
      "</tr>";
  }

  daftarLangkah += buatKartuLangkah(
    noLangkah++,
    "Verifikasi Hasil dengan Menurunkan F(x) di x = 0, 1, dan 2",
    'Untuk memastikan hasil integrasi benar, turunkan kembali <b>F(x)</b> menjadi <b>F\'(x)</b> dan bandingkan nilainya dengan integran awal <b>f(x)</b>:' +
    '<table>' +
      '<tr>' +
        '<th>Titik Uji</th>' +
        '<th>Integran Awal f(x)</th>' +
        '<th>Turunan Hasil F\'(x)</th>' +
        '<th>Status</th>' +
      '</tr>' +
      barisTabel +
    '</table>'
  );

  // Gabungkan semua ke area hasil
  kotakHasil.innerHTML =
    bannerHasil +
    '<div class="judul-kotretan">Kotretan Langkah demi Langkah:</div>' +
    '<div class="stepper-list">' +
      daftarLangkah +
    '</div>';
}