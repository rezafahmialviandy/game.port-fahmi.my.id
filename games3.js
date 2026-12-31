// Game berdua yang jenisnya lain-lain: kartu, gertak, fisika, kerja sama, kata, adu cepat. Bentuknya sama dengan games.js.
const crypto = require("crypto"), { LIMA } = require("./bank.js"), GOLF = require("./public/golf.js");
const acak = n => crypto.randomInt(n), bulat = (x, n) => Number.isInteger(x) && x >= 0 && x < n, mujur = h => h > 0 && Math.random() < h;
const kocokDaftar = a => { for (let i = a.length-1; i > 0; i--) { const j = acak(i+1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const deret = n => [...Array(n).keys()], selesai = (d, m) => { d.usai = true; d.fase = "usai"; d.menang = m; };

/* ===== KARTU WARNA: kartu = warna*15 + isi. isi 0-9 angka, 10 lewati, 12 ambil 2, 13 ganti warna, 14 ganti warna + ambil 4; warna 4 = bebas ===== */
const isiK = k => k%15, warnaK = k => k/15|0, cocokK = (k, d) => warnaK(k) === 4 || warnaK(k) === d.warna || isiK(k) === isiK(d.atas);
const warna = {
  baru(l) { const d = { menangRonde:[0,0], mulai:l ? 1 - l.mulai : 0, ronde:0, n:0, usai:false, menang:null }; warna.bagi(d, d.mulai); return d; },
  bagi(d, giliran) {
    const p = []; for (let w = 0; w < 4; w++) { p.push(w*15); for (let v = 1; v <= 9; v++) p.push(w*15+v, w*15+v); for (let q = 0; q < 3; q++) p.push(w*15+10); p.push(w*15+12, w*15+12); }
    for (let q = 0; q < 4; q++) p.push(73, 74); kocokDaftar(p);
    d.tangan = [p.splice(0, 7), p.splice(0, 7)]; const a = p.findIndex(k => isiK(k) < 10); d.atas = p.splice(a, 1)[0]; d.warna = warnaK(d.atas); d.dek = p; d.buang = [];
    d.fase = "main"; d.giliran = giliran; d.rawan = null; d.akhir = null; d.ronde++; d.n++;
  },
  tarik(d, i, jumlah, hoki = [0,0]) {
    for (let q = 0; q < jumlah; q++) {
      if (!d.dek.length) { d.dek = kocokDaftar(d.buang); d.buang = []; } if (!d.dek.length) return;
      let x = 0; const lihat = d.dek.slice(0, 9);
      if (mujur(hoki[i]*.4)) { const nilai = k => (warnaK(k) === 4 ? 5 : isiK(k) > 9 ? 3 : 0) + (cocokK(k, d) ? 4 : 0); x = lihat.reduce((m, k, n) => nilai(k) > nilai(lihat[m]) ? n : m, 0); }
      else if (mujur(hoki[1-i]*.2)) { const n = lihat.findIndex(k => !cocokK(k, d) && isiK(k) < 10); if (n >= 0) x = n; }
      d.tangan[i].push(d.dek.splice(x, 1)[0]);
    }
  },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.tipe === "lanjut" && d.fase === "buka" && a.n === d.n) { warna.bagi(d, 1 - d.juara); return true; }
    if (d.fase === "buka") return;
    if (a.tipe === "satu" && d.rawan === i) { d.rawan = null; d.n++; d.akhir = { pemain:i, tipe:"satu" }; return true; }
    if (a.tipe === "tangkap" && d.rawan === 1-i) { d.rawan = null; warna.tarik(d, 1-i, 2); d.n++; d.akhir = { pemain:i, tipe:"tangkap" }; return true; }
    if (d.giliran !== i || a.n !== d.n) return;
    const t = d.tangan[i];
    if (a.tipe === "ambil" && d.fase === "main") {
      if (d.rawan === 1-i) d.rawan = null;
      warna.tarik(d, i, 1, hoki); d.n++; d.akhir = { pemain:i, tipe:"ambil" };
      if (cocokK(t[t.length-1], d)) d.fase = "ambil"; else d.giliran = 1-i; return true;
    }
    if (a.tipe === "lewat" && d.fase === "ambil") { d.fase = "main"; d.giliran = 1-i; d.n++; d.akhir = { pemain:i, tipe:"lewat" }; return true; }
    if (a.tipe === "main" && bulat(a.k, t.length) && (d.fase === "main" || a.k === t.length-1)) {
      const k = t[a.k], bebas = warnaK(k) === 4; if (!cocokK(k, d) || bebas && !bulat(a.w, 4)) return;
      if (d.rawan === 1-i) d.rawan = null;
      t.splice(a.k, 1); d.buang.push(d.atas); d.atas = k; d.warna = bebas ? a.w : warnaK(k); d.fase = "main"; d.n++; d.akhir = { pemain:i, tipe:"main", kartu:k };
      const v = isiK(k); if (v === 12) warna.tarik(d, 1-i, 2, hoki.map((h, x) => x === i ? h : 0)); if (v === 14) warna.tarik(d, 1-i, 4, hoki.map((h, x) => x === i ? h : 0));
      if (!t.length) { d.menangRonde[i]++; d.juara = i; d.rawan = null; if (d.menangRonde[i] === 3) selesai(d, i); else d.fase = "buka"; return true; }
      d.giliran = [10,12,14].includes(v) ? i : 1-i; d.rawan = t.length === 1 ? i : null; return true;
    }
  },
  lihat(d, i) {
    const buka = d.fase === "buka" || d.usai, t = d.tangan[i], main = !buka && d.giliran === i;
    return { fase:d.fase, usai:d.usai, menang:d.menang, juara:d.juara, giliran:d.giliran, n:d.n, ronde:d.ronde, menangRonde:d.menangRonde, atas:d.atas, warna:d.warna, akhir:d.akhir, rawan:d.rawan, tanganku:t, jumlah:d.tangan.map(x => x.length),
      boleh:main ? deret(t.length).filter(x => cocokK(t[x], d) && (d.fase === "main" || x === t.length-1)) : [], tanganmu:buka ? d.tangan[1-i] : null };
  }
};

/* ===== DADU BOHONG ===== */
const bohong = {
  baru(l) { const d = { jumlah:[5,5], mulai:l ? 1 - l.mulai : 0, n:0, ronde:0, usai:false, menang:null }; bohong.kocok(d, d.mulai); return d; },
  kocok(d, giliran) { d.dadu = d.jumlah.map(j => Array.from({length:j}, () => 1+acak(6)).sort()); d.giliran = giliran; d.tawar = null; d.catat = []; d.hasil = null; d.fase = "tawar"; d.ronde++; d.n++; },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.n !== d.n) return;
    if (a.tipe === "lanjut" && d.fase === "buka") { bohong.kocok(d, d.hasil.kalah); return true; }
    if (d.fase !== "tawar" || d.giliran !== i) return;
    if (a.tipe === "tawar" && Number.isInteger(a.j) && a.j >= 1 && a.j <= d.jumlah[0]+d.jumlah[1] && Number.isInteger(a.m) && a.m >= 2 && a.m <= 6) {
      if (d.tawar && !(a.j > d.tawar.j || a.j === d.tawar.j && a.m > d.tawar.m)) return;
      d.tawar = { pemain:i, j:a.j, m:a.m }; d.catat.push(d.tawar); d.giliran = 1-i; d.n++; return true;
    }
    if (a.tipe === "bohong" && d.tawar) {
      const { j, m } = d.tawar, pas = x => x === m || x === 1, hitung = () => d.dadu.flat().filter(pas).length;
      for (const p of [0,1]) if (mujur(hoki[p]*.45)) {        // dadu p baru terlihat lawan saat dibuka
        const butuh = p === i ? hitung()-j+1 : j-hitung(); if (butuh < 1 || butuh > 2) continue;
        const x = deret(d.dadu[p].length).filter(q => pas(d.dadu[p][q]) === (p === i)); if (x.length < butuh) continue;
        for (const q of x.slice(0, butuh)) d.dadu[p][q] = p === i ? [2,3,4,5,6].filter(v => v !== m)[acak(4)] : m;
        d.dadu[p].sort(); break;
      }
      const ada = hitung(), kalah = ada >= j ? i : 1-i; d.jumlah[kalah]--; d.hasil = { ada, kalah, penuduh:i }; d.n++; d.fase = "buka";
      if (!d.jumlah[kalah]) selesai(d, 1-kalah); return true;
    }
  },
  lihat(d, i) { const buka = d.fase !== "tawar"; return { fase:d.fase, usai:d.usai, menang:d.menang, giliran:d.giliran, n:d.n, ronde:d.ronde, jumlah:d.jumlah, tawar:d.tawar, catat:d.catat, hasil:d.hasil, dadu:d.dadu.map((x, p) => p === i || buka ? x : null) }; }
};

/* ===== GOLF MINI: 6 lubang ===== */
const MAKS_PUKUL = 8;
const golf = {
  baru(l) { const d = { lubang:kocokDaftar(deret(GOLF.LAPANGAN.length)).slice(0, 6).sort((a, b) => GOLF.LAPANGAN[a].par - GOLF.LAPANGAN[b].par), ke:-1, skor:[[],[]], mulai:l ? 1 - l.mulai : 0, n:0, akhir:null, usai:false, menang:null }; golf.pasang(d); return d; },
  pasang(d) { d.ke++; const m = GOLF.LAPANGAN[d.lubang[d.ke]].m; d.bola = [[...m],[...m]]; d.pukul = [0,0]; d.masuk = [false,false]; d.giliran = (d.mulai+d.ke)%2; d.fase = "main"; },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.n !== d.n) return;
    if (a.tipe === "lanjut" && d.fase === "buka") { golf.pasang(d); d.n++; return true; }
    if (a.tipe !== "pukul" || d.fase !== "main" || d.giliran !== i || !Number.isFinite(a.s) || !Number.isFinite(a.k) || a.k < .03 || a.k > 1) return;
    const l = GOLF.LAPANGAN[d.lubang[d.ke]]; let h = GOLF.pukul(l, d.bola[i], a.s, a.k);
    if (!h.masuk && mujur(hoki[i]*.6)) {                       // cari pukulan sangat mirip yang masuk, atau setidaknya tidak tercebur
      const coba = []; for (let s = -6; s <= 6; s++) for (let k = -4; k <= 4; k++) if (s || k) coba.push([s*.013, k*.035]);
      coba.sort((x, y) => Math.abs(x[0])*4+Math.abs(x[1]) - Math.abs(y[0])*4-Math.abs(y[1])); let kering = null;
      for (const [s, k] of coba) { const q = GOLF.pukul(l, d.bola[i], a.s+s, Math.max(.03, Math.min(1, a.k+k))); if (q.masuk) { h = q; kering = null; break; } if (h.air && !q.air && !kering) kering = q; }
      if (kering) h = kering;
    }
    d.pukul[i] += h.air ? 2 : 1; d.akhir = { pemain:i, jalur:h.jalur, masuk:h.masuk, air:h.air }; d.bola[i] = h.bola; d.n++;
    if (h.masuk || d.pukul[i] >= MAKS_PUKUL) { d.pukul[i] = Math.min(MAKS_PUKUL, d.pukul[i]); d.masuk[i] = true; }
    if (d.masuk[0] && d.masuk[1]) {
      [0,1].forEach(x => d.skor[x].push(d.pukul[x]));
      if (d.ke === 5) { const [x, y] = d.skor.map(s => s.reduce((t, v) => t+v, 0)); selesai(d, x === y ? null : x < y ? 0 : 1); } else d.fase = "buka";
    } else if (!d.masuk[1-i]) d.giliran = 1-i;
    return true;
  },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:d.menang, giliran:d.giliran, n:d.n, ke:d.ke, lap:d.lubang[d.ke], bola:d.bola, pukul:d.pukul, masuk:d.masuk, skor:d.skor, akhir:d.akhir })
};

/* ===== JINAKKAN BOM: kerja sama, satu melihat bom, satu memegang buku panduan ===== */
const KABEL = ["merah","biru","kuning","hijau","putih"], KE = ["pertama","kedua","ketiga","keempat"];
const TINGKAT = [[["kabel","simbol"],210],[["simbol","angka"],240],[["kabel","labirin"],270],[["kabel","simbol","angka","labirin"],420]];
const SYARAT = {
  lebih:[(k, w) => k.filter(x => x === w).length > 1, w => `kabel ${w} lebih dari satu`], tidak:[(k, w) => !k.includes(w), w => `tidak ada kabel ${w}`],
  satu:[(k, w) => k.filter(x => x === w).length === 1, w => `kabel ${w} tepat satu`], akhir:[(k, w) => k[k.length-1] === w, w => `kabel paling bawah ${w}`], awal:[(k, w) => k[0] === w, w => `kabel paling atas ${w}`]
};
const MODUL = {
  kabel() {
    const k = Array.from({length:4+acak(2)}, () => KABEL[acak(5)]), jenis = kocokDaftar(Object.keys(SYARAT)).slice(0, 4), aturan = jenis.map(j => [j, KABEL[acak(5)], acak(5)]), lain = acak(4);
    const kena = aturan.find(([j, w]) => SYARAT[j][0](k, w)), p = kena ? kena[2] : lain, potong = x => x === 4 ? "potong kabel paling bawah" : `potong kabel ${KE[x]} dari atas`;
    return { kabel:k, benar:p === 4 ? k.length-1 : p, putus:[], buku:[...aturan.map(([j, w, x]) => [SYARAT[j][1](w), potong(x)]), [null, potong(lain)]] };
  },
  simbol() {
    for (;;) { const kolom = [0,1,2].map(() => kocokDaftar(deret(16)).slice(0, 6)), k = acak(3), s = kocokDaftar(deret(6)).slice(0, 4).sort().map(x => kolom[k][x]);
      if (kolom.every((c, x) => x === k || s.some(q => !c.includes(q)))) return { urut:s, tombol:kocokDaftar([...s]), tekan:0, buku:kolom }; }
  },
  angka() { const tahap = () => ({ layar:1+acak(4), tombol:kocokDaftar([1,2,3,4]) }); return { tahap:[tahap(), tahap(), tahap()], ke:0, buku:deret(3).map(() => deret(4).map(() => [acak(2) ? "posisi" : "angka", 1+acak(4)])) }; },
  labirin() {                                                    // buka[s]: bit 1 atas, 2 kanan, 4 bawah, 8 kiri
    const buka = Array(25).fill(0), lewat = new Set([0]), tumpuk = [0], A = [[-5,1,4],[1,2,8],[5,4,1],[-1,8,2]], tetangga = (s, [g]) => s+g >= 0 && s+g < 25 && !(g === 1 && s%5 === 4) && !(g === -1 && s%5 === 0);
    while (tumpuk.length) { const s = tumpuk[tumpuk.length-1], x = A.filter(q => tetangga(s, q) && !lewat.has(s+q[0])); if (!x.length) { tumpuk.pop(); continue; } const [g, p, q] = x[acak(x.length)]; buka[s] |= p; buka[s+g] |= q; lewat.add(s+g); tumpuk.push(s+g); }
    const jauh = m => { const j = Array(25).fill(-1), q = [m]; j[m] = 0; while (q.length) { const s = q.shift(); for (const [g, p] of A) if (buka[s] & p && j[s+g] < 0) { j[s+g] = j[s]+1; q.push(s+g); } } return j; };
    const pos = acak(25), j = jauh(pos), tuju = deret(25).filter(s => j[s] >= 5 && j[s] <= 11); return { pos, tuju:tuju.length ? tuju[acak(tuju.length)] : j.indexOf(Math.max(...j)), buku:buka };
  }
};
const bom = {
  baru(l) { const d = { ke:0, mulai:l ? 1 - l.mulai : 0, ledakan:0, lama:0, n:0, usai:false, menang:null }; bom.rakit(d); return d; },
  rakit(d) { d.modul = TINGKAT[d.ke][0].map(j => ({ j, beres:false, ...MODUL[j]() })); d.nyawa = 3; d.siap = [false,false]; d.fase = "siap"; d.batas = null; d.salah = null; d.n++; },
  teknisi:d => (d.mulai+d.ke)%2,
  meledak(d, sebab) { d.fase = "meledak"; d.sebab = sebab; d.batas = null; d.ledakan++; d.n++; },
  aksi(d, a, i) {
    if (a.tipe === "siap" && d.fase === "siap" && !d.siap[i]) { d.siap[i] = true; if (d.siap[1-i]) { d.fase = "main"; d.awal = Date.now(); d.batas = d.awal + TINGKAT[d.ke][1]*1000; } d.n++; return true; }
    if (a.tipe === "lanjut" && a.n === d.n && (d.fase === "jinak" || d.fase === "meledak")) { if (d.fase === "jinak") d.ke++; bom.rakit(d); return true; }
    if (a.tipe !== "modul" || d.fase !== "main" || i !== bom.teknisi(d) || !bulat(a.m, d.modul.length) || !bulat(a.v, 25)) return;
    const m = d.modul[a.m]; if (m.beres) return; let ok = true;
    if (m.j === "kabel") { if (a.v >= m.kabel.length || m.putus.includes(a.v)) return; m.putus.push(a.v); ok = a.v === m.benar; m.beres = ok; }
    if (m.j === "simbol") { if (!m.urut.includes(a.v) || m.urut.indexOf(a.v) < m.tekan) return; ok = m.urut[m.tekan] === a.v; if (ok && ++m.tekan === 4) m.beres = true; }
    if (m.j === "angka") { if (a.v > 3 || a.t !== m.ke) return; const t = m.tahap[m.ke], [c, x] = m.buku[m.ke][t.layar-1]; ok = c === "posisi" ? a.v === x-1 : t.tombol[a.v] === x; if (ok && ++m.ke === 3) m.beres = true; }
    if (m.j === "labirin") { if (a.v > 3) return; ok = !!(m.buku[m.pos] & 1 << a.v); if (ok) { m.pos += [-5,1,5,-1][a.v]; m.beres = m.pos === m.tuju; } }
    d.n++; d.salah = ok ? null : a.m;
    if (!ok && !--d.nyawa) { bom.meledak(d, "Salah tiga kali."); return true; }
    if (d.modul.every(x => x.beres)) { d.lama += Date.now() - d.awal; d.batas = null; if (d.ke === 3) selesai(d, null); else d.fase = "jinak"; }
    return true;
  },
  detak(d) { if (d.fase === "main" && Date.now() > d.batas) { bom.meledak(d, "Waktunya habis."); return true; } },
  lihat(d, i) {
    const t = bom.teknisi(d), main = d.fase === "main";
    return { fase:d.fase, usai:d.usai, menang:null, ke:d.ke, n:d.n, teknisi:t, nyawa:d.nyawa, siap:d.siap, salah:d.salah, sebab:d.sebab, ledakan:d.ledakan, lama:d.lama, waktu:TINGKAT[d.ke][1], isi:TINGKAT[d.ke][0], beres:d.modul.map(m => m.beres),
      modul:main && i === t ? d.modul.map(m => m.j === "kabel" ? { kabel:m.kabel, putus:m.putus } : m.j === "simbol" ? { tombol:m.tombol, sudah:m.urut.slice(0, m.tekan) } : m.j === "angka" ? { ke:m.ke, ...m.tahap[Math.min(2, m.ke)] } : { pos:m.pos, tuju:m.tuju }) : null,
      buku:main && i !== t ? d.modul.map(m => m.buku) : null };
  }
};

/* ===== KATA RAHASIA: 3 ronde, tiap orang dapat kata sendiri ===== */
function warnai(kata, tebak) {                                   // 2 tepat, 1 ada di tempat lain, 0 tidak ada
  const h = [0,0,0,0,0], sisa = {}; for (let i = 0; i < 5; i++) if (kata[i] === tebak[i]) h[i] = 2; else sisa[kata[i]] = (sisa[kata[i]]||0)+1;
  for (let i = 0; i < 5; i++) if (!h[i] && sisa[tebak[i]]) { h[i] = 1; sisa[tebak[i]]--; } return h;
}
const kata = {
  baru(l) { const d = { bekas:l ? l.bekas : [], ke:-1, skor:[0,0], usai:false, menang:null }; kata.pasang(d); return d; },
  pasang(d) { if (d.bekas.length > LIMA.length-20) d.bekas = []; d.kata = kocokDaftar(LIMA.filter(k => !d.bekas.includes(k))).slice(0, 2); d.bekas.push(...d.kata); d.ke++; d.tebak = [[],[]]; d.poin = [null,null]; d.fase = "main"; },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.ke !== d.ke) return;
    if (a.tipe === "lanjut" && d.fase === "buka") { kata.pasang(d); return true; }
    const T = d.tebak[i], t = String(a.t ?? "").toUpperCase();
    if (a.tipe !== "tebak" || d.fase !== "main" || d.poin[i] !== null || a.n !== T.length || !/^[A-Z]{5}$/.test(t) || !/[AIUEO]/.test(t) || T.some(x => x.t === t)) return;
    if (t !== d.kata[i] && T.length >= 2 && mujur(hoki[i]*.6)) {   // kata yang masih cocok dengan semua petunjuk sebelumnya
      const sah = LIMA.filter(k => k !== d.kata[1-i] && T.every(x => warnai(k, x.t).join() === x.h.join())), nilai = k => warnai(k, t).reduce((s, v) => s+v*v, 0);
      if (sah.length) d.kata[i] = sah.reduce((m, k) => nilai(k) > nilai(m) ? k : m, d.kata[i]);
    }
    T.push({ t, h:warnai(d.kata[i], t) });
    if (t === d.kata[i]) d.poin[i] = 7 - T.length; else if (T.length === 6) d.poin[i] = 0;
    if (d.poin[0] !== null && d.poin[1] !== null) { [0,1].forEach(x => d.skor[x] += d.poin[x]); if (d.ke === 2) selesai(d, d.skor[0] === d.skor[1] ? null : d.skor[0] > d.skor[1] ? 0 : 1); else d.fase = "buka"; }
    return true;
  },
  lihat(d, i) { const buka = d.fase !== "main"; return { fase:d.fase, usai:d.usai, menang:d.menang, ke:d.ke, skor:d.skor, poin:d.poin, tebak:d.tebak.map((T, x) => x === i || buka ? T : T.map(q => ({ h:q.h }))), kata:buka ? d.kata : d.kata.map((k, x) => x === i && d.poin[i] === 0 ? k : null) }; }
};

/* ===== ADU CEPAT: 7 ronde, soal dikerjakan bersamaan ===== */
const LAMA_CEPAT = 60000;
const SOAL_CEPAT = {
  urut(m) { if (!m) return kocokDaftar(deret(16)); let a = [0,1,2,3,7,6,5,4,8,9,10,11,15,14,13,12]; if (acak(2)) a = a.map((_, s) => a[(s%4)*4+(s>>2)]); if (acak(2)) a.reverse(); for (let q = 0; q < 5; q++) { const x = acak(16), y = acak(16); [a[x], a[y]] = [a[y], a[x]]; } return a; },
  beda(m) { return [3,4,5,6].map((s, n) => ({ s, h:acak(360), i:acak(s*s), t:(m ? [18,15,13,11] : [15,11,8.5,7])[n]*(acak(2) ? 1 : -1) })); },
  hitung(m) { return deret(6).map(() => { const j = acak(3), a = m ? 3+acak(9) : 6+acak(24), b = m ? 2+acak(7) : 4+acak(18), p = 2+acak(m ? 4 : 8), q = 3+acak(m ? 4 : 7), [t, h] = j === 0 ? [`${a} + ${b}`, a+b] : j === 1 ? [`${a+b} - ${b}`, a] : [`${p} x ${q}`, p*q], o = new Set([h]); while (o.size < 4) { const x = h + acak(13) - 6; if (x > 0) o.add(x); } return { t, h, o:kocokDaftar([...o]) }; }); },
  tinta(m) { return deret(10).map(() => { const w = acak(4); return [w, mujur(m ? .5 : .15) ? w : (w+1+acak(3))%4]; }); }
};
const cepat = {
  baru(l) { const j = Object.keys(SOAL_CEPAT); return { urutan:[...kocokDaftar([...j]), ...kocokDaftar([...j])].slice(0, 7), ke:0, skor:[0,0], siap:[false,false], fase:"siap", hasil:null, batas:null, usai:false, menang:null }; },
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.ke !== d.ke) return;
    if (a.tipe === "siap" && d.fase !== "main" && !d.siap[i]) {
      d.siap[i] = true;
      if (d.siap[1-i]) { if (d.fase === "buka") d.ke++; d.soal = [0,1].map(x => SOAL_CEPAT[d.urutan[d.ke]](mujur(hoki[x]*.9))); d.hasil = [null,null]; d.fase = "main"; d.siap = [false,false]; d.awal = Date.now() + 3500; d.batas = d.awal + LAMA_CEPAT; }
      return true;
    }
    if (a.tipe !== "selesai" || d.fase !== "main" || d.hasil[i] || !Number.isFinite(a.ms) || !bulat(a.salah, 500)) return;
    const lewat = Date.now() - d.awal; if (lewat < 700) return;
    const ms = Math.round(Math.max(700, Math.min(a.ms, lewat+1500))) + a.salah*1000, l = d.hasil[1-i]; d.hasil[i] = { ms, salah:a.salah };
    if (l && ms > l.ms && ms - l.ms < 900 && l.ms > 2500 && mujur(hoki[i]*.8)) d.hasil[i].ms = l.ms - 40 - acak(260);
    if (l) cepat.tutup(d); return true;
  },
  tutup(d) { const [x, y] = d.hasil.map(h => h.ms); d.batas = null; d.juara = x === y ? -1 : x < y ? 0 : 1; if (d.juara >= 0) d.skor[d.juara]++; if (d.ke === 6) selesai(d, d.skor[0] === d.skor[1] ? null : d.skor[0] > d.skor[1] ? 0 : 1); else d.fase = "buka"; },
  detak(d) { if (d.fase === "main" && Date.now() > d.batas + 1500) { d.hasil = d.hasil.map(h => h || { ms:LAMA_CEPAT, salah:0, habis:true }); cepat.tutup(d); return true; } },
  lihat(d, i) { const main = d.fase === "main"; return { fase:d.fase, usai:d.usai, menang:d.menang, ke:d.ke, jenis:d.urutan[d.fase === "buka" ? d.ke+1 : d.ke], skor:d.skor, siap:d.siap, juara:d.juara, soal:main ? d.soal[i] : null, sudah:main ? d.hasil.map(h => !!h) : [false,false], hasil:main ? d.hasil.map((h, x) => x === i ? h : null) : d.hasil }; }
};
module.exports = { warna, bohong, golf, bom, kata, cepat };
