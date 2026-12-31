// Aturan game selain ular tangga. Tiap game: baru(lama), aksi(d, a, i, nama, hoki) -> true bila berubah, detak(d) opsional, lihat(d, i, nama, gi, hoki).
// lihat() menyaring rahasia: yang belum boleh diketahui pemain i tidak pernah dikirim.
const crypto = require("crypto"), { KOMPAK, KATA, TANTANGAN } = require("./bank.js");
const acak = n => crypto.randomInt(n);
const kocokDaftar = a => { for (let i = a.length-1; i > 0; i--) { const j = acak(i+1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const bulat = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
const mujur = h => h > 0 && Math.random() < h;
// Ambil n nomor yang belum dipakai; kalau habis, mulai lagi dari awal
function ambil(bekas, jumlah, n) {
  let sisa = [...Array(jumlah).keys()].filter(i => !bekas.includes(i));
  if (sisa.length < n) { bekas.length = 0; sisa = [...Array(jumlah).keys()]; }
  const h = kocokDaftar(sisa).slice(0, n); bekas.push(...h); return h;
}

const kompak = {
  baru(l) { const bekas = l ? l.bekas : []; return { bekas, soal:ambil(bekas, KOMPAK.length, 10), ke:0, pilih:[null,null], catat:[], fase:"pilih", usai:false, menang:null }; },
  aksi(d, a, i) {
    if (a.ke !== d.ke) return;
    if (a.tipe === "pilih" && d.fase === "pilih" && d.pilih[i] === null && bulat(a.v, 2)) {
      d.pilih[i] = a.v;
      if (d.pilih[1-i] !== null) { d.fase = "buka"; d.catat.push([...d.pilih]); }
      return true;
    }
    if (a.tipe === "lanjut" && d.fase === "buka") {
      if (d.ke === 9) { d.fase = "usai"; d.usai = true; } else { d.ke++; d.fase = "pilih"; d.pilih = [null,null]; }
      return true;
    }
  },
  lihat(d, i, nama) {
    const soal = n => { const [t, x, y] = KOMPAK[d.soal[n]]; return { t, o:x === null ? nama : [x, y] }; };
    return { fase:d.fase, usai:d.usai, menang:null, ke:d.ke, soal:soal(d.ke), hasil:d.catat.map(c => c[0] === c[1]), sudah:d.pilih.map(p => p !== null),
      pilih:d.fase === "pilih" ? d.pilih.map((p, x) => x === i ? p : null) : d.pilih,
      beda:d.usai ? d.catat.map((c, n) => ({ ...soal(n), p:c })).filter(c => c.p[0] !== c.p[1]) : [] };
  }
};

const suit = {
  baru(l) { return { skor:[0,0], pilih:[null,null], ronde:1, fase:"pilih", hasil:null, batas:null, bekas:l ? l.bekas : [], tantangan:null, usai:false, menang:null }; },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.tipe === "pilih" && d.fase === "pilih" && a.ronde === d.ronde && d.pilih[i] === null && bulat(a.v, 3)) {
      d.pilih[i] = a.v;
      if (d.pilih[1-i] !== null) {                // 0 batu, 1 gunting, 2 kertas: angka n mengalahkan n+1
        const kalah = d.pilih[0] === d.pilih[1] ? -1 : (d.pilih[0]+1)%3 === d.pilih[1] ? 1 : 0;
        if (kalah >= 0 && mujur(hoki[kalah]*.7)) d.pilih[kalah] = (d.pilih[1-kalah] + (acak(2) ? 2 : 0))%3;   // jadi menang atau seri
        const [x, y] = d.pilih; d.hasil = x === y ? -1 : (x+1)%3 === y ? 0 : 1;
        if (d.hasil >= 0) d.skor[d.hasil]++;
        d.fase = "buka"; d.batas = Date.now() + 3600;
      }
      return true;
    }
    if (a.tipe === "acak" && d.usai && i === d.menang) { d.tantangan = ambil(d.bekas, TANTANGAN.length, 1)[0]; return true; }
  },
  detak(d) {
    if (d.fase !== "buka" || Date.now() < d.batas) return;
    d.batas = null;
    const m = d.skor.indexOf(3);
    if (m >= 0) { d.fase = "usai"; d.usai = true; d.menang = m; d.tantangan = ambil(d.bekas, TANTANGAN.length, 1)[0]; }
    else { d.fase = "pilih"; d.pilih = [null,null]; d.hasil = null; d.ronde++; }
    return true;
  },
  lihat(d, i) {
    return { fase:d.fase, usai:d.usai, menang:d.menang, skor:d.skor, ronde:d.ronde, hasil:d.hasil, sudah:d.pilih.map(p => p !== null),
      pilih:d.fase === "pilih" ? d.pilih.map((p, x) => x === i ? p : null) : d.pilih, tantangan:d.usai ? TANTANGAN[d.tantangan] : null };
  }
};

const GARIS4 = [];
for (let b = 0; b < 6; b++) for (let k = 0; k < 7; k++) for (const [db, dk] of [[0,1],[1,0],[1,1],[1,-1]])
  if (b+3*db < 6 && k+3*dk < 7 && k+3*dk >= 0) GARIS4.push([0,1,2,3].map(s => (b+s*db)*7+k+s*dk));
function taksir(p, i) {
  let n = 0;
  for (const g of GARIS4) { let a = 0, l = 0; for (const x of g) p[x] === i ? a++ : p[x] >= 0 && l++; if (a === 4) return 1e5; if (l === 4) return -1e5; if (!l) n += [0,1,5,22][a]; else if (!a) n -= [0,1,5,22][l]; }
  return n;
}
const jatuhDi = (p, k) => { let b = 5; while (b >= 0 && p[b*7+k] !== -1) b--; return b*7+k; };
function cari(p, i, dalam, a, b) {
  const t = taksir(p, i); if (Math.abs(t) >= 1e5) return t < 0 ? t - dalam : t + dalam; if (!dalam) return t;
  let ada = false;
  for (const k of [3,2,4,1,5,0,6]) { if (p[k] !== -1) continue; ada = true; const x = jatuhDi(p, k); p[x] = i; const n = -cari(p, 1-i, dalam-1, -b, -a); p[x] = -1; if (n > a) a = n; if (a >= b) break; }
  return ada ? a : 0;
}
function arahkan(p, i, pilihan) {                  // kolom pilihan dipakai kecuali jauh lebih buruk dari yang terbaik
  let terbaik = pilihan, maks = -Infinity, punya = 0;
  for (const k of [3,2,4,1,5,0,6]) { if (p[k] !== -1) continue; const x = jatuhDi(p, k); p[x] = i; const n = -cari(p, 1-i, 5, -Infinity, Infinity); p[x] = -1; if (k === pilihan) punya = n; if (n > maks) { maks = n; terbaik = k; } }
  return maks - punya > 12 ? terbaik : pilihan;
}

const empat = {                                   // 7 kolom x 6 baris, indeks = baris*7+kolom, baris 0 paling atas
  baru(l) { const mulai = l ? 1 - l.mulai : 0; return { papan:Array(42).fill(-1), mulai, giliran:mulai, akhir:null, garis:[], n:0, usai:false, menang:null }; },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.tipe !== "jatuh" || d.usai || d.giliran !== i || !bulat(a.k, 7) || a.n !== d.n || d.papan[a.k] !== -1) return;
    if (mujur(hoki[i])) a = { ...a, k:arahkan([...d.papan], i, a.k) };
    const b = (jatuhDi(d.papan, a.k) - a.k)/7;
    d.papan[b*7+a.k] = i; d.akhir = b*7+a.k; d.n++;
    for (const [db, dk] of [[0,1],[1,0],[1,1],[1,-1]]) {
      const g = [b*7+a.k];
      for (const arah of [1,-1]) for (let s = 1; s < 7; s++) {
        const y = b+db*s*arah, x = a.k+dk*s*arah;
        if (y < 0 || y > 5 || x < 0 || x > 6 || d.papan[y*7+x] !== i) break;
        g.push(y*7+x);
      }
      if (g.length >= 4) { d.garis.push(...g); d.usai = true; d.menang = i; }
    }
    if (d.n === 42) d.usai = true;
    d.giliran = 1 - i; return true;
  },
  lihat:d => d
};

const kartu = {
  baru(l) { const mulai = l ? 1 - l.mulai : 0; return { kartu:kocokDaftar([...Array(20).keys()].map(i => i>>1)), milik:Array(20).fill(-1), buka:[], lihatan:[], mulai, giliran:mulai, skor:[0,0], batas:null, usai:false, menang:null }; },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.tipe !== "buka" || d.usai || d.giliran !== i || d.batas || !bulat(a.i, 20) || d.milik[a.i] !== -1 || d.buka.includes(a.i)) return;
    if (d.buka.length === 1 && d.lihatan && mujur(hoki[i]*.8)) {   // tukar dengan pasangannya, hanya antar kartu yang belum pernah terlihat
      const x = d.buka[0], y = d.kartu.findIndex((k, n) => k === d.kartu[x] && n !== x);
      if (y !== a.i && !d.lihatan.includes(y) && !d.lihatan.includes(a.i)) [d.kartu[y], d.kartu[a.i]] = [d.kartu[a.i], d.kartu[y]];
    }
    d.buka.push(a.i); if (d.lihatan && !d.lihatan.includes(a.i)) d.lihatan.push(a.i);
    if (d.buka.length === 2) {
      const [x, y] = d.buka;
      if (d.kartu[x] === d.kartu[y]) {
        d.milik[x] = d.milik[y] = i; d.skor[i]++; d.buka = [];
        if (d.skor[0]+d.skor[1] === 10) { d.usai = true; d.menang = d.skor[0] === d.skor[1] ? null : d.skor[0] > d.skor[1] ? 0 : 1; }
      } else d.batas = Date.now() + 1900;
    }
    return true;
  },
  detak(d) { if (d.batas && Date.now() >= d.batas) { d.batas = null; d.buka = []; d.giliran = 1 - d.giliran; return true; } },
  lihat(d) { const { kartu, batas, lihatan, ...h } = d; h.tahan = !!batas; h.isi = kartu.map((k, i) => d.milik[i] !== -1 || d.buka.includes(i) ? k : null); return h; }
};

const rapi = t => String(t ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
function selisih(a, b) {                          // jarak ketik, untuk petunjuk "dikit lagi"
  let p = [...Array(b.length+1).keys()];
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j]+1, q[j-1]+1, p[j-1]+(a[i-1] !== b[j-1])); p = q; }
  return p[b.length];
}
const LAMA = 80e3;
const gambar = {
  baru(l) { const mulai = l ? 1 - l.mulai : 0, d = { bekas:l ? l.bekas : [], mulai, ronde:-1, skor:[0,0], kv:0, usai:false, menang:null }; gambar.ronde(d); return d; },
  ronde(d) { d.ronde++; d.juru = (d.mulai + d.ronde)%2; d.fase = "pilih"; d.opsi = ambil(d.bekas, KATA.length, 3); d.kata = null; d.gores = []; d.titik = 0; d.kv++; d.tebakan = []; d.batas = null; d.bantu = false; d.benar = false; },
  aksi(d, a, i) {
    if (a.ronde !== d.ronde) return;
    const juru = i === d.juru;
    if (a.tipe === "pilih" && d.fase === "pilih" && juru && bulat(a.i, 3)) { d.kata = d.opsi[a.i]; d.fase = "gambar"; d.batas = Date.now() + LAMA; return true; }
    if (a.tipe === "lanjut" && d.fase === "buka") {
      if (d.ronde === 5) { d.fase = "usai"; d.usai = true; d.menang = d.skor[0] === d.skor[1] ? null : d.skor[0] > d.skor[1] ? 0 : 1; } else gambar.ronde(d);
      return true;
    }
    if (d.fase !== "gambar") return;
    if (a.tipe === "gores" && juru && Array.isArray(a.b)) {
      for (const g of a.b.slice(0, 40)) {
        if (!g || !bulat(g.w, 8) || !bulat(g.u, 3) || !bulat(g.s, 1e5) || !Array.isArray(g.p) || g.p.length < 2 || g.p.length > 800 || g.p.length%2 || !g.p.every(x => bulat(x, 1001))) continue;
        if ((d.titik += g.p.length) > 60000) break;
        d.gores.push({ w:g.w, u:g.u, s:g.s, p:g.p });
      }
      return true;
    }
    if (a.tipe === "bersih" && juru) { d.gores = []; d.titik = 0; d.kv++; return true; }
    if (a.tipe === "urung" && juru && d.gores.length) { const s = d.gores[d.gores.length-1].s; d.gores = d.gores.filter(g => g.s !== s); d.kv++; return true; }
    if (a.tipe === "nyerah" && !juru) { d.fase = "buka"; d.batas = null; return true; }
    if (a.tipe === "tebak" && !juru) {
      const teks = String(a.teks ?? "").trim().slice(0, 40), x = rapi(teks), y = rapi(KATA[d.kata]); if (!x) return;
      if (x === y) { d.benar = true; d.skor[i] += 2; d.skor[d.juru]++; d.fase = "buka"; d.batas = null; }
      else { d.tebakan.push({ teks, dekat:selisih(x, y) === 1 }); if (d.tebakan.length > 30) d.tebakan.shift(); }
      return true;
    }
  },
  detak(d) {
    if (d.fase !== "gambar") return;
    const sisa = d.batas - Date.now();
    if (sisa <= 0) { d.fase = "buka"; d.batas = null; return true; }
    if (!d.bantu && sisa < LAMA/2) { d.bantu = true; return true; }
  },
  lihat(d, i, nama, gi, hoki = [0,0]) {
    const tahu = i === d.juru || d.fase === "buka" || d.fase === "usai", sama = Array.isArray(gi) && gi[0] === d.ronde && gi[1] === d.kv;
    const dari = sama ? Math.min(d.gores.length, Math.max(0, gi[2]|0)) : 0, kata = d.kata === null ? null : KATA[d.kata];
    return { fase:d.fase, usai:d.usai, menang:d.menang, skor:d.skor, ronde:d.ronde, juru:d.juru, kv:d.kv, tebakan:d.tebakan, benar:d.benar, dari, gores:d.gores.slice(dari),
      opsi:d.fase === "pilih" && i === d.juru ? d.opsi.map(o => KATA[o]) : null, kata:tahu ? kata : null,
      pola:kata && [...kata].map((c, n) => /[a-z]/.test(c) ? ((d.bantu && n === 0) || (hoki[i] > 0 && i !== d.juru && n%2 === 0) ? c : "_") : c).join("") };
  }
};
module.exports = { kompak, gambar, empat, kartu, suit, ...require("./games2.js"), ...require("./games3.js"), ...require("./games4.js"), ...require("./games5.js"), ...require("./games6.js"), ...require("./games7.js"), ...require("./games8.js"), ...require("./games9.js"), ...require("./games10.js") }; delete module.exports.alat; delete module.exports.alat7;
