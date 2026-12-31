// Game satu tim: menang bareng atau gagal bareng. Bentuknya sama dengan games.js.
const crypto = require("crypto"), { SANDI } = require("./bank.js"), RUANG = require("./ruang.js");
const acak = n => crypto.randomInt(n), bulat = (x, n) => Number.isInteger(x) && x >= 0 && x < n, deret = n => [...Array(n).keys()];
const kocokDaftar = a => { for (let i = a.length-1; i > 0; i--) { const j = acak(i+1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const tamat = (d, berhasil) => { d.usai = true; d.fase = "usai"; d.menang = null; d.gagal = !berhasil; };

/* ===== KABUR BERDUA: # tembok, a-c pelat, A-C pintu, O kotak, x/y mulai, 1/2 pintu keluar, p/q lantai khusus ===== */
const LB = 10, ARAH = [-LB, 1, LB, -1];
const kabur = {
  baru() { const d = { ke:0, langkah:0, ulang:0, n:0, awal:Date.now(), usai:false, menang:null }; kabur.pasang(d); return d; },
  pasang(d) { const p = RUANG[d.ke].join(""); d.pos = [p.indexOf("x"), p.indexOf("y")]; d.kotak = deret(p.length).filter(i => p[i] === "O"); d.hadap = [2,2]; d.fase = "main"; d.n++; },
  buka(d) { const p = RUANG[d.ke].join(""); return [..."abc"].map(c => [...d.pos, ...d.kotak].some(s => p[s] === c)); },
  tutup(d, p, s) { return p[s] === "#" || "ABC".includes(p[s]) && !kabur.buka(d)["ABC".indexOf(p[s])] && ![...d.pos, ...d.kotak].includes(s); },
  aksi(d, a, i) {
    if (a.ke !== d.ke) return;
    if (a.tipe === "lanjut" && d.fase === "buka") { d.ke++; kabur.pasang(d); return true; }
    if (a.tipe === "lagi" && d.fase === "main") { d.ulang++; kabur.pasang(d); return true; }
    if (a.tipe !== "jalan" || d.fase !== "main" || !bulat(a.g, 4)) return;
    const p = RUANG[d.ke].join(""), g = ARAH[a.g], s = d.pos[i]+g; d.hadap[i] = a.g;
    if (kabur.tutup(d, p, s) || p[s] === "pq"[1-i]) return;
    const k = d.kotak.indexOf(s); if (k >= 0) { const t = s+g; if (kabur.tutup(d, p, t) || "pq".includes(p[t]) || d.kotak.includes(t) || d.pos[1-i] === t) return; d.kotak[k] = t; }
    d.pos[i] = s; d.langkah++; d.n++;
    if (p[d.pos[0]] === "1" && p[d.pos[1]] === "2") { if (d.ke === RUANG.length-1) { d.lama = Date.now() - d.awal; tamat(d, true); } else d.fase = "buka"; }
    return true;
  },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:null, ke:d.ke, total:RUANG.length, peta:RUANG[d.ke], pos:d.pos, kotak:d.kotak, hadap:d.hadap, buka:kabur.buka(d), langkah:d.langkah, ulang:d.ulang, lama:d.lama, n:d.n })
};

/* ===== KATA SANDI: tiap orang punya peta sendiri. 0 netral, 1 hijau, 2 bom ===== */
const PUTARAN = 10, PASANG = [[1,1],[1,1],[1,1],[1,0],[1,0],[1,0],[1,0],[1,0],[1,2],[0,1],[0,1],[0,1],[0,1],[0,1],[2,1],[2,2],[2,0],[0,2],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0]];
const sandi = {
  baru(l) {
    let bekas = l ? l.bekas : []; if (SANDI.length - bekas.length < 25) bekas = [];
    const kata = kocokDaftar(SANDI.filter(k => !bekas.includes(k))).slice(0, 25), p = kocokDaftar([...PASANG]);
    return { bekas:[...bekas, ...kata], kata, kunci:[0,1].map(i => p.map(x => x[i])), ketemu:[], netral:[[],[]], putaran:1, pemberi:l ? 1 - l.awalan : 0, awalan:l ? 1 - l.awalan : 0, petunjuk:null, tebakan:0, catat:[], akhir:null, fase:"petunjuk", n:0, usai:false, menang:null };
  },
  sisa:(d, i) => d.kunci[i].filter((v, s) => v === 1 && !d.ketemu.includes(s)).length,
  ganti(d) { if (d.putaran === PUTARAN) return tamat(d, false); d.putaran++; d.pemberi = 1-d.pemberi; if (!sandi.sisa(d, d.pemberi)) d.pemberi = 1-d.pemberi; d.fase = "petunjuk"; d.petunjuk = null; d.tebakan = 0; },
  aksi(d, a, i) {
    if (a.n !== d.n) return;
    if (a.tipe === "petunjuk" && d.fase === "petunjuk" && d.pemberi === i && Number.isInteger(a.j) && a.j >= 1 && a.j <= 9) {
      const k = String(a.k ?? "").trim().toUpperCase(); if (!/^[A-Z-]{2,20}$/.test(k) || d.kata.some((x, s) => !d.ketemu.includes(s) && (x === k || Math.min(x.length, k.length) >= 4 && (x.includes(k) || k.includes(x))))) return;
      d.petunjuk = { k, j:a.j, pemain:i }; d.catat.push(d.petunjuk); d.fase = "tebak"; d.n++; return true;
    }
    if (d.fase !== "tebak" || d.pemberi === i) return;
    if (a.tipe === "cukup" && d.tebakan > 0) { d.akhir = null; d.n++; sandi.ganti(d); return true; }
    if (a.tipe === "tebak" && bulat(a.s, 25) && !d.ketemu.includes(a.s) && !d.netral[i].includes(a.s)) {
      const v = d.kunci[1-i][a.s]; d.tebakan++; d.n++; d.akhir = { pemain:i, s:a.s, v };
      if (v === 2) tamat(d, false); else if (v === 1) { d.ketemu.push(a.s); if (d.ketemu.length === 15) tamat(d, true); else if (!sandi.sisa(d, 1-i)) sandi.ganti(d); } else { d.netral[i].push(a.s); sandi.ganti(d); }
      return true;
    }
  },
  lihat:(d, i) => ({ fase:d.fase, usai:d.usai, menang:null, gagal:d.gagal, n:d.n, kata:d.kata, kunciku:d.kunci[i], kuncimu:d.usai ? d.kunci[1-i] : null, ketemu:d.ketemu, netral:d.netral, putaran:d.putaran, maks:PUTARAN, pemberi:d.pemberi, petunjuk:d.petunjuk, tebakan:d.tebakan, catat:d.catat, akhir:d.akhir })
};

/* ===== SATU PIKIRAN: taruh kartu 1-100 berurutan tanpa saling kasih tahu ===== */
const LEVEL = 10, HADIAH = { 2:"bintang", 3:"nyawa", 5:"bintang", 6:"nyawa", 8:"bintang", 9:"nyawa" };
const pikiran = {
  baru() { const d = { level:1, nyawa:3, bintang:1, n:0, usai:false, menang:null }; pikiran.bagi(d); return d; },
  bagi(d) { const k = kocokDaftar(deret(100).map(x => x+1)), u = (a, b) => a-b; d.tangan = [k.splice(0, d.level).sort(u), k.splice(0, d.level).sort(u)]; d.tumpuk = []; d.usul = [false,false]; d.siap = [false,false]; d.akhir = null; d.fase = "siap"; d.n++; },
  cek(d) {
    if (d.nyawa <= 0) return tamat(d, false); if (d.tangan[0].length + d.tangan[1].length) return;
    if (d.level === LEVEL) return tamat(d, true); const h = HADIAH[d.level]; if (h) d[h]++; d.hadiah = h || null; d.fase = "beres"; d.siap = [false,false];
  },
  aksi(d, a, i) {
    if (a.tipe === "siap" && d.fase !== "main" && a.level === d.level && !d.siap[i]) { d.siap[i] = true; d.n++; if (d.siap[1-i]) { if (d.fase === "beres") { d.level++; pikiran.bagi(d); } d.fase = "main"; d.siap = [false,false]; } return true; }
    if (d.fase !== "main") return;
    if (a.tipe === "taruh" && d.tangan[i].length && a.k === d.tangan[i][0]) {
      const k = d.tangan[i].shift(), buang = d.tangan[1-i].filter(x => x < k); d.tangan[1-i] = d.tangan[1-i].filter(x => x > k); d.tumpuk.push(k); d.usul = [false,false]; d.n++; d.akhir = { pemain:i, k, buang }; if (buang.length) d.nyawa--; pikiran.cek(d); return true;
    }
    if (a.tipe === "bintang" && d.bintang > 0) {
      d.usul[i] = !d.usul[i]; d.n++;
      if (d.usul[0] && d.usul[1]) { const buang = d.tangan.map(t => t.shift()).filter(x => x); d.bintang--; d.usul = [false,false]; d.akhir = { bintang:true, buang }; d.tumpuk.push(...buang.sort((x, y) => x-y)); d.tumpuk.sort((x, y) => x-y); pikiran.cek(d); }
      return true;
    }
  },
  lihat:(d, i) => ({ fase:d.fase, usai:d.usai, menang:null, gagal:d.gagal, n:d.n, level:d.level, maks:LEVEL, nyawa:d.nyawa, bintang:d.bintang, hadiah:d.hadiah, siap:d.siap, usul:d.usul, tanganku:d.fase === "siap" ? [] : d.tangan[i], jumlah:d.tangan.map(t => t.length), sisamu:d.usai ? d.tangan[1-i] : null, atas:d.tumpuk[d.tumpuk.length-1] ?? null, tumpuk:d.tumpuk, akhir:d.akhir })
};

/* ===== WARUNG PANIK: pesanan di layar satu orang, tombolnya di layar yang lain ===== */
const HARI = [[4,8,18000],[5,10,16000],[6,12,14000],[6,14,12500],[6,16,11000]], SABAR = 5;
const ALAT = [
  ...["Ulek sambal","Tuang es teh","Goreng kerupuk","Potong timun","Aduk kuah","Bungkus nasi","Lap meja","Panggil kasir","Kipas sate","Peras jeruk","Cuci piring","Tabur bawang"].map(n => ({ j:"tombol", n })),
  ...["Kompor","Rice cooker","Kipas angin","Radio dangdut","Lampu warung","Blender","Kulkas","Dispenser"].map(n => ({ j:"saklar", n })),
  ...["Level pedas","Api tungku","Volume musik","Takaran gula","Takaran garam","Kecap","Santan"].map(n => ({ j:"tingkat", n })),
  ...Object.entries({ Telur:["ceplok","dadar","rebus"], Mi:["goreng","kuah","nyemek"], Nasi:["putih","uduk","kuning"], Ayam:["paha","dada","sayap"], Minuman:["panas","hangat","dingin"], Bungkusan:["daun","kertas","kotak"] }).map(([n, o]) => ({ j:"pilih", n, o }))
];
const tulisPesan = (t, v) => t.j === "tombol" ? t.n + "!" : t.j === "saklar" ? (v ? "Nyalakan " : "Matikan ") + t.n.toLowerCase() : t.j === "tingkat" ? t.n + " jadi " + v : t.n + " " + t.o[v];
const warung = {
  baru() { const d = { hari:0, tutup:0, layan:0, n:0, usai:false, menang:null }; warung.pasang(d); return d; },
  pasang(d) {
    const banyak = HARI[d.hari][0], jenis = kocokDaftar([...ALAT]), alat = ["tombol","saklar","tingkat","pilih"].flatMap(j => jenis.filter(t => t.j === j).slice(0, 3)), semua = kocokDaftar(alat).slice(0, banyak*2);
    d.panel = [0,1].map(i => semua.slice(i*banyak, (i+1)*banyak).map(t => ({ ...t, v:t.j === "saklar" ? acak(2) : t.j === "tingkat" ? 1+acak(4) : t.j === "pilih" ? acak(3) : 0 })));
    d.pesan = [null,null]; d.beres = 0; d.kesal = 0; d.siap = [false,false]; d.akhir = null; d.fase = "siap"; d.n++;
  },
  pesanBaru(d, i) {
    const l = d.pesan[1-i], lama = d.pesan[i], p = acak(100) < 78 ? 1-i : i, boleh = deret(d.panel[p].length).filter(k => !(l && l.p === p && l.k === k) && !(lama && lama.p === p && lama.k === k)), k = boleh[acak(boleh.length)], t = d.panel[p][k];
    const v = t.j === "tombol" ? 0 : t.j === "saklar" ? 1-t.v : t.j === "tingkat" ? 1+(t.v+acak(3))%4 : (t.v+1+acak(2))%3; d.pesan[i] = { p, k, v, teks:tulisPesan(t, v), batas:Date.now()+HARI[d.hari][2] };
  },
  aksi(d, a, i) {
    if (a.tipe === "siap" && d.fase !== "main" && a.hari === d.hari && !d.siap[i]) { d.siap[i] = true; d.n++; if (d.siap[1-i]) { if (d.fase === "buka") d.hari++; if (d.fase !== "siap") warung.pasang(d); d.siap = [false,false]; d.fase = "main"; warung.pesanBaru(d, 0); warung.pesanBaru(d, 1); } return true; }
    if (a.tipe !== "atur" || d.fase !== "main" || a.hari !== d.hari || !bulat(a.k, d.panel[i].length)) return;
    const t = d.panel[i][a.k], sah = t.j === "tombol" ? a.v === 0 : t.j === "saklar" ? bulat(a.v, 2) : t.j === "tingkat" ? bulat(a.v-1, 4) : bulat(a.v, 3); if (!sah) return; t.v = a.v; d.n++;
    for (const x of [0,1]) { const q = d.pesan[x]; if (q && q.p === i && q.k === a.k && q.v === a.v) { d.beres++; d.layan++; d.akhir = { id:(d.akhir ? d.akhir.id : 0)+1, pemain:x, beres:true }; if (d.beres >= HARI[d.hari][1]) { d.pesan = [null,null]; if (d.hari === HARI.length-1) tamat(d, true); else d.fase = "buka"; return true; } warung.pesanBaru(d, x); } }
    return true;
  },
  detak(d) {
    if (d.fase !== "main") return; let ubah = false;
    for (const x of [0,1]) if (Date.now() > d.pesan[x].batas) { ubah = true; d.kesal++; d.n++; d.akhir = { id:(d.akhir ? d.akhir.id : 0)+1, pemain:x, beres:false }; if (d.kesal >= SABAR) { d.fase = "tutup"; d.tutup++; d.pesan = [null,null]; break; } warung.pesanBaru(d, x); }
    return ubah;
  },
  lihat(d, i) { const q = d.pesan[i]; return { fase:d.fase, usai:d.usai, menang:null, n:d.n, hari:d.hari, maks:HARI.length, target:HARI[d.hari][1], beres:d.beres, kesal:d.kesal, sabar:SABAR, siap:d.siap, tutup:d.tutup, layan:d.layan, akhir:d.akhir, panel:d.fase === "main" ? d.panel[i].map(({ j, n, o, v }) => ({ j, n, o, v })) : null, pesan:q ? { teks:q.teks, sisa:Math.max(0, q.batas-Date.now()), total:HARI[d.hari][2] } : null }; }
};
module.exports = { kabur, sandi, pikiran, warung };
