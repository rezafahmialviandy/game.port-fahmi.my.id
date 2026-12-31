// Game yang lebih panjang. Bentuknya sama dengan games.js.
const crypto = require("crypto"), { OBROLAN, KEJUTAN } = require("./bank.js"), { PETAK, sewaPetak } = require("./public/petak.js");
const acak = n => crypto.randomInt(n), bulat = (x, n) => Number.isInteger(x) && x >= 0 && x < n, mujur = h => h > 0 && Math.random() < h;
const pilihAcak = (a, n) => { a = [...a]; const h = []; while (h.length < n && a.length) h.push(a.splice(acak(a.length), 1)[0]); return h; };
const selesai = (d, m) => { d.usai = true; d.menang = m; };

/* ===== KAPAL PERANG: laut 8x8 ===== */
const UKURAN = [4,3,3,2,2];
function selKapal(k, u) {
  if (!k || !bulat(k.b, 8) || !bulat(k.k, 8) || (k.t ? k.b : k.k) + u > 8) return null;
  return Array.from({length:u}, (_, s) => k.t ? (k.b+s)*8+k.k : k.b*8+k.k+s);
}
const kapal = {
  baru(l) { const mulai = l ? 1 - l.mulai : 0; return { fase:"susun", kapal:[null,null], tembak:[[],[]], mulai, giliran:mulai, n:0, akhir:null, usai:false, menang:null }; },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.tipe === "susun" && d.fase === "susun" && !d.kapal[i] && Array.isArray(a.kapal) && a.kapal.length === 5) {
      const s = a.kapal.map((k, n) => selKapal(k, UKURAN[n]));
      if (s.some(x => !x) || new Set(s.flat()).size !== 14) return;
      d.kapal[i] = s; if (d.kapal[1-i]) d.fase = "perang"; return true;
    }
    if (a.tipe === "tembak" && d.fase === "perang" && d.giliran === i && a.n === d.n && bulat(a.s, 64) && !d.tembak[i].includes(a.s)) {
      const sasaran = d.kapal[1-i].flat(); let s = a.s;
      if (!sasaran.includes(s) && mujur(hoki[i]*.45)) {       // meleset tipis: digeser ke kapal di sebelahnya
        const dekat = [s-8, s+8, s%8 ? s-1 : -1, s%8 < 7 ? s+1 : -1].filter(x => sasaran.includes(x) && !d.tembak[i].includes(x)); if (dekat.length) s = dekat[acak(dekat.length)];
      }
      d.tembak[i].push(s); d.n++; const kena = sasaran.includes(s), k = d.kapal[1-i].find(x => x.includes(s));
      d.akhir = { pemain:i, s, kena, karam:!!k && k.every(x => d.tembak[i].includes(x)) };
      if (sasaran.every(x => d.tembak[i].includes(x))) { d.fase = "usai"; selesai(d, i); } else if (!kena) d.giliran = 1 - i;
      return true;
    }
  },
  lihat(d, i) {
    const l = 1 - i, hasil = (x, y) => d.tembak[x].map(s => [s, d.kapal[y].flat().includes(s) ? 1 : 0]), karam = (x, y) => d.kapal[y] ? d.kapal[y].filter(k => k.every(s => d.tembak[x].includes(s))) : [];
    return { fase:d.fase, usai:d.usai, menang:d.menang, giliran:d.giliran, n:d.n, akhir:d.akhir, siap:d.kapal.map(k => !!k), kapalku:d.kapal[i], keluar:hasil(i, l), masuk:hasil(l, i), karam:karam(i, l), karamku:karam(l, i), kapalmu:d.usai ? d.kapal[l] : null, sisa:[0,1].map(x => 5 - karam(1-x, x).length) };
  }
};

/* ===== PENCARIAN LANGKAH (dam & balik keping) ===== */
function terbaik(main, posisi, punya, dalam, batas) {   // langkah pemain dipakai kecuali jauh lebih buruk
  let m = -Infinity, pilih = punya, nilaiku = -Infinity;
  for (const l of main.langkah(posisi)) { const q = main.jalan(posisi, l), n = (q.i === posisi.i ? 1 : -1) * dalami(main, q, dalam-1, -1e9, 1e9); if (main.sama(l, punya)) nilaiku = n; if (n > m) { m = n; pilih = l; } }
  return m - nilaiku > batas ? pilih : punya;
}
function dalami(main, p, dalam, a, b) {
  const l = main.langkah(p); if (!dalam || !l.length) return main.nilai(p, !l.length);
  for (const x of l) { const q = main.jalan(p, x), n = q.i === p.i ? dalami(main, q, dalam-1, a, b) : -dalami(main, q, dalam-1, -b, -a); if (n > a) a = n; if (a >= b) break; }
  return a;
}

/* ===== BALIK KEPING (Othello) ===== */
const ARAH = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
function terbalik(p, i, s) {
  if (p[s] !== -1) return []; const h = [];
  for (const [db, dk] of ARAH) { const x = []; let b = (s>>3)+db, k = s%8+dk; while (b >= 0 && b < 8 && k >= 0 && k < 8 && p[b*8+k] === 1-i) { x.push(b*8+k); b += db; k += dk; } if (x.length && b >= 0 && b < 8 && k >= 0 && k < 8 && p[b*8+k] === i) h.push(...x); }
  return h;
}
const SEL = [...Array(64).keys()], bolehTaruh = (p, i) => SEL.filter(s => terbalik(p, i, s).length);
const BOBOT = [100,-25,10,5,5,10,-25,100,-25,-45,1,1,1,1,-45,-25,10,1,3,2,2,3,1,10,5,1,2,1,1,2,1,5];
const mesinBalik = {
  langkah:p => bolehTaruh(p.p, p.i), sama:(a, b) => a === b,
  jalan(p, s) { const q = [...p.p]; for (const x of [s, ...terbalik(q, p.i, s)]) q[x] = p.i; const l = 1-p.i; return { p:q, i:bolehTaruh(q, l).length ? l : p.i }; },
  nilai(p, buntu) { let n = 0; for (const s of SEL) if (p.p[s] >= 0) n += (p.p[s] === p.i ? 1 : -1) * (buntu ? 200 : BOBOT[s < 32 ? s : 63-s]); return n; }
};
const balik = {
  baru(l) { const mulai = l ? 1 - l.mulai : 0, papan = Array(64).fill(-1); papan[27] = papan[36] = 1; papan[28] = papan[35] = 0; return { papan, mulai, giliran:mulai, n:0, akhir:null, lewat:null, usai:false, menang:null }; },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.tipe !== "taruh" || d.usai || d.giliran !== i || a.n !== d.n || !bulat(a.s, 64) || !terbalik(d.papan, i, a.s).length) return;
    const s = mujur(hoki[i]) ? terbaik(mesinBalik, { p:d.papan, i }, a.s, 4, 25) : a.s, b = terbalik(d.papan, i, s);
    for (const x of [s, ...b]) d.papan[x] = i; d.akhir = { s, b, pemain:i }; d.n++; d.lewat = null;
    if (bolehTaruh(d.papan, 1-i).length) d.giliran = 1-i;
    else if (bolehTaruh(d.papan, i).length) d.lewat = 1-i;
    else { const [x, y] = [0,1].map(q => d.papan.filter(v => v === q).length); selesai(d, x === y ? null : x > y ? 0 : 1); }
    return true;
  },
  lihat:(d, i) => ({ ...d, boleh:!d.usai && d.giliran === i ? bolehTaruh(d.papan, i) : [] })
};

/* ===== DAM: biji 0/1, raja 2/3. Biji maju, makan ke segala arah, wajib makan ===== */
const milik = v => v < 0 ? -1 : v%2;
function langkahBiji(p, s, hanyaMakan) {
  const v = p[s], i = v%2, raja = v > 1, b0 = s>>3, k0 = s%8, makan = [], geser = [];
  for (const [db, dk] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
    let b = b0+db, k = k0+dk, korban = -1;
    for (let j = 1; b >= 0 && b < 8 && k >= 0 && k < 8; j++, b += db, k += dk) {
      const x = b*8+k, isi = p[x];
      if (isi < 0) { if (korban >= 0) { makan.push({ d:s, k:x, m:korban }); if (!raja) break; } else { if (raja || db === (i ? 1 : -1)) geser.push({ d:s, k:x, m:-1 }); if (!raja && j === 1) break; } }
      else { if (milik(isi) === i || korban >= 0 || (!raja && j > 1)) break; korban = x; }
    }
  }
  return makan.length || hanyaMakan ? makan : geser;
}
const mesinDam = {
  langkah(p) {
    if (p.lanjut >= 0) return langkahBiji(p.p, p.lanjut, true);
    const l = SEL.filter(s => milik(p.p[s]) === p.i).flatMap(s => langkahBiji(p.p, s)), m = l.filter(x => x.m >= 0); return m.length ? m : l;
  },
  sama:(a, b) => a.d === b.d && a.k === b.k,
  jalan(p, l) {
    const q = [...p.p]; let v = q[l.d]; q[l.d] = -1; if (l.m >= 0) q[l.m] = -1;
    const naik = v < 2 && (l.k>>3) === (v ? 7 : 0); if (naik) v += 2; q[l.k] = v;
    return l.m >= 0 && !naik && langkahBiji(q, l.k, true).length ? { p:q, i:p.i, lanjut:l.k } : { p:q, i:1-p.i, lanjut:-1 };
  },
  nilai(p, buntu) { if (buntu) return -1e5; let n = 0; for (const s of SEL) { const v = p.p[s]; if (v < 0) continue; const maju = v > 1 ? 0 : v ? s>>3 : 7-(s>>3); n += (v%2 === p.i ? 1 : -1) * (v > 1 ? 300 : 100 + maju*3); } return n; }
};
const posisiDam = d => ({ p:d.papan, i:d.giliran, lanjut:d.lanjut });
const dam = {
  baru(l) { const mulai = l ? 1 - l.mulai : 0; return { papan:SEL.map(s => ((s>>3)+s%8)%2 ? (s < 24 ? 1 : s > 39 ? 0 : -1) : -1), mulai, giliran:mulai, lanjut:-1, n:0, tenang:0, akhir:null, usai:false, menang:null }; },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.tipe !== "jalan" || d.usai || d.giliran !== i || a.n !== d.n) return;
    let l = mesinDam.langkah(posisiDam(d)).find(x => mesinDam.sama(x, a)); if (!l) return;
    if (mujur(hoki[i])) l = terbaik(mesinDam, posisiDam(d), l, 6, 70);
    const biji = d.papan[l.d] < 2, q = mesinDam.jalan(posisiDam(d), l); d.papan = q.p; d.giliran = q.i; d.lanjut = q.lanjut; d.n++; d.akhir = { ...l, pemain:i };
    d.tenang = l.m >= 0 || biji ? 0 : d.tenang+1;
    if (!mesinDam.langkah(posisiDam(d)).length) selesai(d, 1-d.giliran); else if (d.tenang >= 40) selesai(d, null);
    return true;
  },
  lihat:(d, i) => ({ ...d, boleh:!d.usai && d.giliran === i ? mesinDam.langkah(posisiDam(d)) : [], sisa:[0,1].map(x => d.papan.filter(v => milik(v) === x).length) })
};

/* ===== JURAGAN: 20 putaran, terkaya menang ===== */
const nilaiKota = (d, i) => PETAK[i].h*(1 + d.tingkat[i]*.5), kekayaan = (d, i) => d.uang[i] + PETAK.reduce((n, p, x) => n + (d.milik[x] === i ? nilaiKota(d, x) : 0), 0);
const juragan = {
  baru(l) { const mulai = l ? 1 - l.mulai : 0; return { fase:"kocok", uang:[1000,1000], posisi:[0,0], milik:Array(24).fill(-1), tingkat:Array(24).fill(0), libur:[0,0], mulai, giliran:mulai, ke:0, n:0, lempar:null, catatan:[], bekas:[], usai:false, menang:null }; },
  bayar(d, i, n, nama) {                          // uang kurang: kota termurah dijual setengah harga
    d.uang[i] -= n; let dapat = n;
    while (d.uang[i] < 0) { const k = PETAK.map((_, x) => x).filter(x => d.milik[x] === i).sort((a, b) => nilaiKota(d, a) - nilaiKota(d, b))[0]; if (k === undefined) { dapat += d.uang[i]; d.uang[i] = 0; d.bangkrut = i; break; } d.uang[i] += nilaiKota(d, k)/2; d.milik[k] = -1; d.tingkat[k] = 0; d.catatan.push(nama[i] + " terpaksa menjual " + PETAK[k].n + "."); }
    return dapat;
  },
  lanjut(d) {
    if (d.bangkrut !== undefined) return selesai(d, 1-d.bangkrut);
    d.ke++; d.fase = "kocok"; d.giliran = 1-d.giliran;
    if (d.libur[d.giliran]) { d.libur[d.giliran] = 0; d.ke++; d.giliran = 1-d.giliran; }
    if (d.ke >= 40) { const [a, b] = [0,1].map(i => kekayaan(d, i)); selesai(d, a === b ? null : a > b ? 0 : 1); }
  },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (d.usai || d.giliran !== i || a.n !== d.n) return;
    const catat = t => { d.catatan.push(t); if (d.catatan.length > 8) d.catatan.splice(0, d.catatan.length-8); };
    if (a.tipe === "kocok" && d.fase === "kocok") {
      const lempar = () => [acak(6)+1, acak(6)+1]; let dadu = lempar();
      if (mujur(hoki[i]*.75)) { const nilai = x => { const t = (d.posisi[i]+x[0]+x[1])%24, p = PETAK[t]; return p.h ? (d.milik[t] === 1-i ? -sewaPetak(t, d.tingkat[t]) : d.milik[t] < 0 ? 60 : 80) : p.j === "pajak" ? -p.p : p.j === "nyasar" ? -90 : 30; }; for (let q = 0; q < 2; q++) { const x = lempar(); if (nilai(x) > nilai(dadu)) dadu = x; } }
      const dari = d.posisi[i], jumlah = dadu[0]+dadu[1], t = (dari+jumlah)%24, p = PETAK[t]; d.posisi[i] = t; d.n++; d.lempar = { n:d.n, pemain:i, dari, dadu, ke:t };
      let kabar = nama[i] + " sampai di " + p.n + ".";
      if (dari+jumlah >= 24) { d.uang[i] += 150; kabar = nama[i] + " lewat Mulai, dapat 150. Sampai di " + p.n + "."; }
      if (p.h) {
        const m = d.milik[t];
        if (m === 1-i) { const s = sewaPetak(t, d.tingkat[t]); d.uang[m] += juragan.bayar(d, i, s, nama); kabar += " Bayar sewa " + s + " ke " + nama[m] + "."; }
        else if (m < 0 && d.uang[i] >= p.h) d.fase = "beli";
        else if (m === i && d.tingkat[t] < 3 && d.uang[i] >= p.h/2) d.fase = "bangun";
      } else if (p.j === "pajak") { juragan.bayar(d, i, p.p, nama); kabar += " Bayar pajak " + p.p + "."; }
      else if (p.j === "nyasar") { d.libur[i] = 1; kabar += " Giliran berikutnya dilewati."; }
      else if (p.j === "kencan") { d.uang[0] += 75; d.uang[1] += 75; kabar += " Kalian berdua dapat 75."; }
      else if (p.j === "kejutan") { let sisa = KEJUTAN.map((_, x) => x).filter(x => !d.bekas.includes(x)); if (!sisa.length) { d.bekas = []; sisa = KEJUTAN.map((_, x) => x); } const x = sisa[acak(sisa.length)], [teks, u] = KEJUTAN[x]; d.bekas.push(x); if (u > 0) d.uang[i] += u; else juragan.bayar(d, i, -u, nama); kabar += " " + teks + " (" + (u > 0 ? "+" : "") + u + ")"; }
      catat(kabar); if (d.fase === "kocok") juragan.lanjut(d); return true;
    }
    if ((a.tipe === "ya" || a.tipe === "tidak") && (d.fase === "beli" || d.fase === "bangun")) {
      const t = d.posisi[i], p = PETAK[t];
      if (a.tipe === "ya") { if (d.fase === "beli") { d.uang[i] -= p.h; d.milik[t] = i; catat(nama[i] + " membeli " + p.n + "."); } else { d.uang[i] -= p.h/2; d.tingkat[t]++; catat(nama[i] + " membangun di " + p.n + "."); } }
      d.n++; juragan.lanjut(d); return true;
    }
  },
  lihat(d) { const { bekas, ...h } = d; h.kaya = [0,1].map(i => kekayaan(d, i)); return h; }
};

/* ===== OBROLAN DALAM: 3 babak, 6 pertanyaan per babak ===== */
const obrolan = {
  baru(l) { const bekas = l ? l.bekas : []; const d = { bekas, soal:[], ke:0, jawab:[null,null], catat:[], fase:"tulis", usai:false, menang:null }; for (let b = 0; b < 3; b++) for (let q = 0; q < 6; q++) d.soal.push(obrolan.ambil(d, b, q%3 === 2)); return d; },
  ambil(d, b, uang = false) { const L = OBROLAN[b].map((_, x) => b*100+x).filter(x => (x%100 >= 50) === uang); let s = L.filter(x => !d.bekas.includes(x)); if (!s.length) { d.bekas = d.bekas.filter(x => !L.includes(x)); s = L.filter(x => !d.soal.includes(x)); } const x = s[acak(s.length)]; d.bekas.push(x); return x; },
  aksi(d, a, i) {
    if (a.ke !== d.ke || a.soal !== d.soal[d.ke] || d.usai) return;
    if (a.tipe === "jawab" && d.fase === "tulis" && d.jawab[i] === null) { const t = String(a.teks ?? "").trim().slice(0, 1500); if (!t) return; d.jawab[i] = t; if (d.jawab[1-i] !== null) { d.fase = "buka"; d.catat.push([d.soal[d.ke], ...d.jawab]); } return true; }
    if (a.tipe === "ganti" && d.fase === "tulis") { d.soal[d.ke] = obrolan.ambil(d, d.ke/6|0, a.uang === true); d.jawab = [null,null]; return true; }
    if (a.tipe === "lanjut" && d.fase === "buka") { if (d.ke === 17) { d.fase = "usai"; selesai(d, null); } else { d.ke++; d.fase = "tulis"; d.jawab = [null,null]; } return true; }
  },
  lihat(d, i) { const t = x => OBROLAN[x/100|0][x%100]; return { fase:d.fase, usai:d.usai, menang:null, ke:d.ke, soal:d.soal[d.ke], uang:d.soal[d.ke]%100 >= 50, teks:t(d.soal[d.ke]), sudah:d.jawab.map(j => j !== null), jawab:d.fase === "tulis" ? d.jawab.map((j, x) => x === i ? j : null) : d.jawab, catat:d.usai ? d.catat.map(([s, ...j]) => ({ t:t(s), j })) : [] }; }
};
module.exports = { kapal, juragan, dam, balik, obrolan };
