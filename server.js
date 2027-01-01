// Main Berdua: server Node tanpa dependensi. Ular tangga diatur di sini, game lain di games.js. Room disimpan di data/rooms.json, dihapus setelah 24 jam tidak dipakai.
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const JUMLAH_SOAL = require("./public/soal.js").length;
const PORT = process.env.PORT || 8090;
const KUNCI = process.env.KUNCI || "";          // kosong = fitur hoki mati
const PAPAN = require("./public/papan.js"), GAMES = require("./games.js");
const UMUR = 24*3600e3, MAKS_ROOM = 500;
const rooms = new Map();
// Perangkat yang pernah memakai kunci diingat (token di-hash), jadi kunci cukup diketik sekali.
const BERKAS = path.join(process.env.DATA || path.join(__dirname, "data"), "perangkat.json");
let perangkat = {};
try { perangkat = JSON.parse(fs.readFileSync(BERKAS, "utf8")); } catch (e) {}
const sidik = t => crypto.createHash("sha256").update(t).digest("hex");
const BERKAS_ROOM = path.join(path.dirname(BERKAS), "rooms.json");
try { for (const [k, r] of JSON.parse(fs.readFileSync(BERKAS_ROOM, "utf8"))) {
  if (!r.state.skor) { r.state.skor = [0, 0]; if (r.state.menang !== null) r.state.skor[r.state.menang] = 1; r.v++; }   // room lama belum punya skor
  rooms.set(k, r);
} } catch (e) {}
let kotor = false;
function simpanRoom() {
  if (!kotor) return;
  try {
    fs.mkdirSync(path.dirname(BERKAS_ROOM), {recursive:true});
    fs.writeFileSync(BERKAS_ROOM + ".tmp", JSON.stringify([...rooms]), {mode:0o600});
    fs.renameSync(BERKAS_ROOM + ".tmp", BERKAS_ROOM); kotor = false;
  } catch (e) { console.error("Gagal menyimpan room:", e.message); }
}
setInterval(simpanRoom, 2000).unref();
for (const sinyal of ["SIGTERM", "SIGINT"]) process.on(sinyal, () => { simpanRoom(); process.exit(0); });
function hokiPerangkat(token, baru) {
  if (baru !== undefined) {
    perangkat[sidik(token)] = baru;
    try { fs.mkdirSync(path.dirname(BERKAS), {recursive:true}); fs.writeFileSync(BERKAS, JSON.stringify(perangkat)); }
    catch (e) { console.error("Gagal menyimpan perangkat:", e.message); }
  }
  return KUNCI ? perangkat[sidik(token)] || 0 : 0;
}

const mantul = n => n > 100 ? 200 - n : n;
// Hitungan per template papan
const ATURAN = PAPAN.map(({ tangga, ular }) => {
  const jalan = (p, d) => { const n = mantul(p + d); return tangga[n] || ular[n] || n; };
  const jarak = Array(101).fill(Infinity); jarak[100] = 0;
  for (let n = 0; n < 100; n++) for (let p = 1; p < 100; p++) for (let d = 1; d <= 6; d++) jarak[p] = Math.min(jarak[p], 1 + jarak[jalan(p, d)]);
  const aman = p => [1,2,3,4,5,6].filter(d => !ular[mantul(p + d)]);
  const harapan = pilihan => {                   // perkiraan sisa kocokan sampai 100
    const e = Array(101).fill(0);
    for (let n = 0; n < 600; n++) for (let p = 99; p > 0; p--) { const d = pilihan(p); let t = 0; for (const x of d) t += e[jalan(p, x)]; e[p] = 1 + t / d.length; }
    return e;
  };
  return { tangga, ular, jalan, jarak, aman, sisaBiasa:harapan(() => [1,2,3,4,5,6]), sisaAman:harapan(aman) };
});
function kocok(p, hoki, lawan, A) {
  if (!(hoki > 0 && Math.random() < hoki)) return crypto.randomInt(1, 7);
  const aman = A.aman(p);                       // tidak pernah kena ular
  const gawat = lawan >= 88, unggul = A.sisaBiasa[lawan] - A.sisaAman[p];
  // Selama tidak terancam, acak biasa. Makin terancam, makin condong ke angka yang menguntungkan.
  const condong = gawat ? 3 : unggul > 8 ? 0 : unggul > 2 ? .12 : .35;
  const nilai = aman.map(d => gawat ? A.jarak[A.jalan(p, d)] : A.sisaAman[A.jalan(p, d)]), min = Math.min(...nilai);
  const bobot = nilai.map(x => Math.exp(-condong * (x - min)));
  let x = Math.random() * bobot.reduce((t, y) => t + y, 0);
  for (let i = 0; i < aman.length; i++) if ((x -= bobot[i]) < 0) return aman[i];
  return aman[aman.length - 1];
}
const papanAcak = lama => { let n; do n = crypto.randomInt(PAPAN.length); while (n === lama); return n; };
// "Nama#kunci" atau "Nama#kunci:0.3". Teks setelah # selalu dibuang, salah ketik pun tidak bocor.
function bacaNama(teks, cadangan) {
  const [depan, ...sisa] = String(teks || "").split("#");
  const [kunci, level] = sisa.join("#").trim().split(":");
  let hoki;
  if (KUNCI && kunci === KUNCI) {
    const n = level === undefined ? 0.6 : Number(level);
    hoki = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0.6;
  }
  return { nama: depan.trim().slice(0, 20) || cadangan, hoki };
}
const stateBaru = (a, b) => ({ nama:[a, b], posisi:[1,1], giliran:0, dadu:null, pesan:"Game dimulai!",
  kuis:null, riwayat:[], menang:null, nomor:0, lempar:null, skor:[0, 0], papan:papanAcak(), game:"ular" });

function ambilSoal(r) {
  const soal = r.sisa.splice(0, 5);
  if (soal.length < 5) {
    const baru = Array.from({length:JUMLAH_SOAL}, (_, i) => i).filter(i => !soal.includes(i));
    for (let i = baru.length-1; i > 0; i--) { const j = crypto.randomInt(i+1); [baru[i], baru[j]] = [baru[j], baru[i]]; }
    soal.push(...baru.splice(0, 5 - soal.length));
    r.sisa = baru;
  }
  return soal;
}
function proses(r, a, pemain) {
  const s = r.state, k = s.kuis, game = s.game || "ular", ular = game === "ular";
  if (!s.nama[1] || !a) return;
  const A = ATURAN[s.papan || 0], TANGGA = A.tangga, ULAR = A.ular;
  if (a.tipe === "kocok" && ular) {
    if (s.giliran !== pemain || k || s.menang !== null) return;
    const dadu = kocok(s.posisi[pemain], r.hoki[pemain], s.posisi[1-pemain], A);
    const dari = s.posisi[pemain]; let p = mantul(dari + dadu);
    s.pesan = s.nama[pemain] + " dapat angka " + dadu + ".";
    if (TANGGA[p]) { s.pesan += " Naik tangga 🪜 " + p + " → " + TANGGA[p]; p = TANGGA[p]; }
    else if (ULAR[p]) {
      s.pesan += " Digigit ular 🐍 " + p + " → " + ULAR[p]; p = ULAR[p];
      s.kuis = { id:++s.nomor, pemain, soal:ambilSoal(r), jawab:["","","","",""] };
    }
    s.dadu = dadu; s.posisi[pemain] = p;
    s.lempar = { n:(s.lempar ? s.lempar.n : 0) + 1, pemain, dari, dadu, ke:p };
    if (p === 100) { s.menang = pemain; s.skor[pemain]++; } else if (!s.kuis) s.giliran = 1 - pemain;
  } else if (ular && (a.tipe === "ketik" || a.tipe === "kirim") && k && k.pemain === pemain && a.id === k.id && Array.isArray(a.jawab)) {
    k.jawab = k.jawab.map((j, i) => String(a.jawab[i] ?? j).slice(0, 1000));
    if (a.tipe === "kirim" && k.jawab.every(j => j.trim())) {
      s.riwayat.unshift(k); s.kuis = null; s.giliran = 1 - pemain;
      s.pesan = s.nama[pemain] + " sudah menjawab 💗";
    }
  } else if (a.tipe === "reaksi" && Number.isInteger(a.i) && a.i >= 0 && a.i < 5) {
    s.reaksi = { n:(s.reaksi ? s.reaksi.n : 0) + 1, pemain, i:a.i };
  } else if (a.tipe === "chat") {
    const teks = String(a.teks ?? "").trim().slice(0, 500); if (!teks) return;
    const c = s.chat || (s.chat = []);
    c.push({ n:(c.length ? c[c.length-1].n : 0) + 1, pemain, teks, t:Date.now() });
    if (c.length > 200) c.shift();
  } else if (a.tipe === "game" && a.game !== game && (a.game === "ular" || Object.hasOwn(GAMES, a.game))) {
    s.game = a.game; s.pindah = { n:(s.pindah ? s.pindah.n : 0) + 1, pemain, game:a.game };
    siapkanGame(s);
  } else if (a.tipe === "ulang" && ular && s.menang !== null) {
    r.state = { ...s, ...stateBaru(...s.nama), riwayat:s.riwayat, nomor:s.nomor, skor:s.skor, papan:papanAcak(s.papan || 0), pesan:"Game baru, papan baru!" };
  } else if (!ular) {
    const d = s.main[game];
    if (a.tipe === "ulang") { if (!d.usai) return; s.main[game] = GAMES[game].baru(d); }
    else { if (d.usai && a.tipe !== "acak" || !GAMES[game].aksi(d, a, pemain, s.nama, r.hoki)) return; catatMenang(s, game, d); }
  } else return;
  r.v++; kotor = true;
}
function siapkanGame(s) {
  if (s.game === "ular") return;
  s.main = s.main || {}; s.skorMain = s.skorMain || {};
  const d = s.main[s.game];
  if (!d || d.usai) s.main[s.game] = GAMES[s.game].baru(d);
  s.skorMain[s.game] = s.skorMain[s.game] || [0, 0];
}
function catatMenang(s, game, d) { if (d.usai && !d.dicatat) { d.dicatat = true; if (d.menang !== null) s.skorMain[game][d.menang]++; } }
// Yang dikirim ke pemain i. Data mentah game lain (main) berisi rahasia, jadi tidak pernah ikut.
function tampilan(r, i, cn, gi) {
  const { main, skorMain, ...s } = r.state, c = s.chat;
  if (c && c.length && c[c.length-1].n === cn) { delete s.chat; s.chatSama = true; }
  if (s.game && s.game !== "ular") { delete s.riwayat; s.d = GAMES[s.game].lihat(main[s.game], i, s.nama, gi, r.hoki); s.skorGame = skorMain[s.game]; }
  return s;
}
function api(rute, d) {
  const token = String(d.token || "");
  if (token.length < 16) return { galat:"Token tidak valid." };
  if (rute === "buat") {
    if (rooms.size >= MAKS_ROOM) return { galat:"Server penuh, coba lagi nanti." };
    const { nama, hoki } = bacaNama(d.nama, "Pemain 1");
    let kode;
    do kode = Array.from({length:6}, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[crypto.randomInt(31)]).join(""); while (rooms.has(kode));
    rooms.set(kode, { token:[token, null], hoki:[hokiPerangkat(token, hoki), 0], lihat:[Date.now(), 0], v:1, sisa:[], state:stateBaru(nama, null) }); kotor = true;
    if (Object.hasOwn(GAMES, d.game)) { rooms.get(kode).state.game = d.game; siapkanGame(rooms.get(kode).state); }
    return balas(kode, 0, d);
  }
  const kode = String(d.kode || "").trim().toUpperCase(), r = rooms.get(kode);
  if (!r) return { galat:"Room tidak ditemukan. Cek kodenya.", hilang:true };
  let i = r.token.indexOf(token);
  if (rute === "gabung") {
    const { nama, hoki } = bacaNama(d.nama, "Pemain 2");
    if (i < 0) {
      if (r.token[1]) return { galat:"Room sudah penuh.", hilang:true };
      i = 1; r.token[1] = token; r.state.nama[1] = nama; r.v++;
    }
    if (i >= 0) { r.hoki[i] = hokiPerangkat(token, hoki); kotor = true; }
  }
  if (i < 0) return { galat:"Kamu bukan pemain di room ini.", hilang:true };
  if (rute === "aksi") proses(r, d.aksi, i);
  return balas(kode, i, d, rute === "status" ? d.v : undefined);
}
function balas(kode, i, minta, v) {
  const r = rooms.get(kode), s = r.state; r.lihat[i] = Date.now();
  const G = GAMES[s.game], d = G && s.main[s.game];
  if (G && G.detak && G.detak(d)) { catatMenang(s, s.game, d); r.v++; kotor = true; }
  const h = { kode, saya:i, v:r.v, online:Date.now() - r.lihat[1-i] < 8000, build:BUILD };
  if (d && d.batas) h.sisa = Math.max(0, d.batas - Date.now());
  if (v !== r.v) h.state = tampilan(r, i, minta.cn, minta.gi);
  return h;
}
setInterval(() => { for (const [k, r] of rooms) if (Date.now() - Math.max(...r.lihat) > UMUR) { rooms.delete(k); kotor = true; } }, 600e3).unref();

/* Game aksi: posisi dialirkan 25x per detik lewat balasan yang dibiarkan terbuka, masukan datang lewat /api/gerak */
const alir = new Map();                          // kode -> { klien:[Set,Set], masuk:[{},{}] }; tidak ikut disimpan
function pemainRoom(d) { const token = String(d.token || ""), kode = String(d.kode || "").toUpperCase(), r = rooms.get(kode), i = r && token.length >= 16 ? r.token.indexOf(token) : -1; return i < 0 ? null : { kode, r, i }; }
const hadir = (a, i, kini = Date.now()) => a.klien[i].size > 0 || kini-a.tanya[i] < 2500;
function bingkaiUntuk(a, p, s, awal, main) { const h = { v:p.r.v, t:Date.now() }, G = GAMES[s.game]; if (main) { h.g = s.game; h.b = G.bingkai(s.main[s.game], p.i, awal); if (!hadir(a, 0) || !hadir(a, 1)) h.tunggu = 1; } return h; }
function bukaAlir(p, res, d) {
  let a = alir.get(p.kode); if (!a) alir.set(p.kode, a = { klien:[new Set(), new Set()], masuk:[{x:0,y:0,a:null},{x:0,y:0,a:null}], tanya:[0,0], t:Date.now() });
  if (d.sekali) {                                // jalur cadangan: satu bingkai tiap permintaan
    const s = p.r.state, G = GAMES[s.game], m = G && G.tik && s.main[s.game]; if (!a.tanya[p.i]) console.log("jalur cadangan dipakai"); a.tanya[p.i] = p.r.lihat[p.i] = Date.now();
    res.writeHead(200, {"Content-Type":"application/json","Cache-Control":"no-store"}); return res.end(JSON.stringify(bingkaiUntuk(a, p, s, !!d.awal, !!m && m.fase === "main")));
  }
  const K = a.klien[p.i]; while (K.size > 3) { const tua = K.values().next().value; K.delete(tua); tua.destroy(); }   // sambungan lama yang nyangkut mengalah ke yang baru
  res.writeHead(200, {"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store","X-Accel-Buffering":"no","X-Content-Type-Options":"nosniff"}); res.socket.setNoDelay(true); res.awal = true; a.klien[p.i].add(res);
  res.on("close", () => { a.klien[p.i].delete(res); if (!hadir(a, p.i)) a.masuk[p.i] = {x:0,y:0,a:null}; if (!hadir(a, 0) && !hadir(a, 1) && alir.get(p.kode) === a) alir.delete(p.kode); });
}
function terimaGerak(p, m) { const a = alir.get(p.kode), G = GAMES[p.r.state.game]; if (a && G && G.terima && m && typeof m === "object") a.masuk[p.i] = G.terima(m); }
setInterval(() => {
  for (const [kode, a] of alir) {
    const kini = Date.now(), dt = Math.min(.1, (kini-a.t)/1000), r = rooms.get(kode); a.t = kini;
    if (!r) { a.klien.forEach(k => k.forEach(res => res.end())); continue; }
    if (!hadir(a, 0, kini) && !hadir(a, 1, kini)) { alir.delete(kode); continue; } [0,1].forEach(i => { if (!hadir(a, i, kini)) a.masuk[i] = {x:0,y:0,a:null}; });
    const s = r.state, G = GAMES[s.game], d = G && G.tik && s.main[s.game], lengkap = hadir(a, 0, kini) && hadir(a, 1, kini), main = d && d.fase === "main"; a.klien.forEach((k, i) => { if (k.size) r.lihat[i] = kini; });
    try { if (main && lengkap && G.tik(d, dt, a.masuk, r.hoki)) { catatMenang(s, s.game, d); r.v++; kotor = true; } } catch (e) { console.error("tik", s.game, e); }
    a.ke = (a.ke || 0)+1; const jalan = d && d.fase === "main"; if (!jalan && a.ke%10) continue;
    a.klien.forEach((k, i) => k.forEach(res => { if (res.writableLength > 60000) { if (kini-(res.macet = res.macet || kini) > 4000) res.destroy(); return; } res.macet = 0; const h = bingkaiUntuk(a, { r, i }, s, res.awal, jalan); if (jalan) res.awal = false; res.write(JSON.stringify(h)+"\n"); }));
  }
}, 40).unref();

const FILE = { "/":["index.html","text/html"], "/favicon.svg":["favicon.svg","image/svg+xml"], "/favicon.ico":["favicon.ico","image/x-icon"], "/apple-touch-icon.png":["apple-touch-icon.png","image/png"] };
for (const f of ["soal.js","papan.js","petak.js","game.js","game2.js","golf.js","game3.js","game4.js","teka.js","teki.js","boling.js","boling3.js","arena.js","arena2.js","arena3.js","game5.js","game6.js","ruang3.js","aksi3.js","papan3.js","hidup3.js","game7.js","tiga7.js","game8.js","tiga8.js","panduan.js","oleng.js","oleng3.js","lokal.js","berdua.js","sumo.js","sumo3.js","ramai.js","pesta.js","ramai2.js","ramai3.js","ramai4.js","three.min.js"]) FILE["/"+f] = [f, "text/javascript"];
// Sidik isi halaman: kalau server diperbarui, halaman yang masih terbuka memuat ulang sendiri
const BUILD = crypto.createHash("sha256").update(Object.values(FILE).map(([f]) => fs.readFileSync(path.join(__dirname, "public", f))).join("")).digest("hex").slice(0, 10);
const TIGA = fs.readFileSync(path.join(__dirname, "public", "three.min.js"));
http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  const kirim = (kode, tipe, isi) => { res.writeHead(kode, {"Content-Type":tipe+"; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}); res.end(isi); };
  if (req.method === "GET" && url === "/three.min.js") { res.writeHead(200, {"Content-Type":"text/javascript; charset=utf-8","Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff"}); return res.end(TIGA); }
  if (req.method === "GET" && FILE[url]) return kirim(200, FILE[url][1], fs.readFileSync(path.join(__dirname, "public", FILE[url][0])));
  const m = /^\/api\/(buat|gabung|status|aksi|alir|gerak)$/.exec(url);
  if (req.method !== "POST" || !m) return kirim(404, "text/plain", "Tidak ditemukan");
  const bagian = []; let besar = 0;
  req.on("data", c => { besar += c.length; if (besar > 65536) req.destroy(); else bagian.push(c); });
  req.on("end", () => {
    if (m[1] === "alir" || m[1] === "gerak") {
      let d; try { d = JSON.parse(Buffer.concat(bagian)) || {}; } catch (e) { return kirim(400, "text/plain", ""); }
      const p = pemainRoom(d); if (!p) return kirim(403, "text/plain", ""); if (m[1] === "alir") return bukaAlir(p, res, d); terimaGerak(p, d.m); res.writeHead(204); return res.end();
    }
    try { kirim(200, "application/json", JSON.stringify(api(m[1], JSON.parse(Buffer.concat(bagian)) || {}))); }
    catch (e) { kirim(400, "application/json", '{"galat":"Permintaan tidak valid."}'); }
  });
}).listen(PORT, () => console.log("Main Berdua di port " + PORT));
