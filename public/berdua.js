/* ===== SATU LAPTOP BERDUA: game 3D yang biasa, wasitnya jalan di laptop ini, dua orang satu papan ketik ===== */
const satuL = new URLSearchParams(location.search).get("satu"), jsonL = (k, d) => { try { return JSON.parse(ambil(k)) || d; } catch (e) { return d; } };
const namaL = (() => { const n = jsonL("olengnama", null); return Array.isArray(n) ? n : [ambil("nama") || "Biru", "Oranye"]; })(), HUKUM = ["Yang kalah bikinin minum.","Yang kalah mijitin pundak satu menit.","Yang kalah muji yang menang tiga kali.","Yang kalah cerita satu hal memalukan.","Yang kalah nyuapin satu cemilan.","Yang kalah nyanyi satu bait.","Yang kalah boleh minta rematch, asal mintanya manis.","Yang kalah cuci piring nanti malam."];
const MAINL = {
  pulau:{ a:"Lompat", b:"Seruduk", ket:"Seruduk sampai kecebur. Lantainya makin habis, dan bahayanya ganti tiap ronde. Duluan 5 poin." },
  mahkota:{ a:"Lompat (2x)", b:"Seruduk", ket:"Pegang mahkotanya selama total 25 detik. Kabur ke tempat tinggi, seruduk yang lagi pegang. Duluan 2 ronde." },
  cat:{ a:"Lompat, hantam", b:"Seruduk", ket:"Lantai yang diinjak jadi warnamu. Pencet lompat lagi di udara buat nyiprat lebar. Duluan 3 ronde." },
  bola:{ a:"Tahan, tendang", b:"Seruduk", ket:"Biru nyerang ke atas, oranye nyerang ke bawah. Habis gol, aturannya berubah. Duluan 7 gol." },
  tank:{ a:"Tembak", b:"Kunci arah", ket:"Pelurunya mantul sekali. Larasnya ikut arah jalan, tahan Kunci arah buat jalan sambil tetap membidik. Duluan 5 poin." },
  jejak:{ arah:1, ket:"Jalannya otomatis, kalian cuma belok. Nabrak garis atau tepi, kalah. Duluan 5 poin." },
  tali:{ a:"Lompat", b:"Tahan, tarik", bareng:1, lv:() => TALI.LEVEL.map(l => l.n), ket:"Badan kalian diikat tali. Yang jatuh ditarik, yang pendek naik ke pundak." },
  dapur:{ a:"Ambil, taruh", b:"Tahan, olah", bareng:1, lv:() => DAPUR.HARI.map(l => l.n), ket:"Ambil, potong, masak, antar. Kompor yang ditinggal bisa kebakaran." },
  zombi:{ bareng:1, ket:"Bertahan 10 gelombang. Nembaknya otomatis, kalian tinggal lari. Kalau temanmu jatuh, berdiri di dekatnya." }
};
const LK = { g:null, G:null, d:null, mode:"menu", a:null, b:null, sisa:0, w:0, tekan:{}, n:[0,0], o:[0,0], ta:[0,0], tb:[0,0], e:0, tunda:0, awal:true, l:0, el:{}, pl:[0,0] }, LANGKAH = 1/50;

/* ----- kerangka layar, dipakai juga oleh Sumo Meja ----- */
const kunL = k => `<kbd>${k}</kbd>`;
function tutsL(i, a, b, arah) { const T = TBO[i]; return `<div class="tutsO w${i}"><div class="arahO${arah ? " duaL" : ""}">${(arah ? [T.tL, T.tR] : [T.tN, T.tL, T.tT, T.tR]).map(kunL).join("")}</div><div class="aksiO">${a ? `<p>${kunL(T.tA)} ${a}</p>` : arah ? "<p class='satuP'>Belok</p>" : "<p class='satuP'>Jalan</p>"}${b ? `<p>${kunL(T.tB)} ${b}</p>` : ""}</div></div>`; }
function rangkaL(judul, kelas, latar) {
  document.documentElement.classList.add("satuO"); $("lobi").classList.add("sembunyi"); document.title = judul; const w = elemen("section", "", kelas); w.id = "oleng"; w.setAttribute("aria-label", judul); w.dataset.mode = "menu"; if (latar) w.style.background = latar; document.body.append(w); return w;
}
function isiNamaL(k, tuts) {
  const f = elemen("div", "", "namaO"); [0,1].forEach(i => { const b = elemen("div", "", "pelautO w"+i), n = elemen("input", ""); n.maxLength = 14; n.value = namaL[i]; n.autocomplete = "off"; n.setAttribute("aria-label", i ? "Nama yang duduk di kanan" : "Nama yang duduk di kiri"); n.oninput = () => { namaL[i] = n.value.trim() || ["Biru","Oranye"][i]; simpan("olengnama", JSON.stringify(namaL)); }; b.append(elemen("label", i ? "Duduk di kanan" : "Duduk di kiri"), n); b.insertAdjacentHTML("beforeend", tuts(i)); f.append(b); }); k.append(f);
}
const butuhTuts = k => { if (matchMedia("(pointer:coarse)").matches && !matchMedia("(any-pointer:fine)").matches) k.append(elemen("p", "Game ini butuh keyboard, jadi buka di laptop ya.", "awasK")); };
function ruteL(L, buka, B, pilih, kolom) { const r = elemen("div", "", "rute"); r.style.gridTemplateColumns = `repeat(${kolom},1fr)`; L.forEach((n, i) => { const b = tombolO("", i === buka ? "kini" : "", () => pilih(i)); b.disabled = i > buka; b.innerHTML = `<b>${i+1}</b><span>${n}</span><em>${[1,2,3].map(q => bintangO((B[i] || 0) >= q)).join("")}</em>`; r.append(b); }); return r; }
const rekorL = (g, i) => { const D = jsonL("satu-"+g, {}); D.m = D.m || [0,0]; if (i !== undefined) { D.m[i]++; simpan("satu-"+g, JSON.stringify(D)); } return D; };
const totalL = g => { const m = rekorL(g).m; return m[0]+m[1] ? elemen("p", `Sejauh ini ${namaL[0]} menang ${m[0]} kali, ${namaL[1]} ${m[1]} kali.`, "rekorL") : null; };

/* ----- masukan ----- */
function masukanL() { return TBO.map((T, i) => { const t = LK.tekan, x = (t[T.x[1]] ? 1 : 0)-(t[T.x[0]] ? 1 : 0), y = (t[T.z[1]] ? 1 : 0)-(t[T.z[0]] ? 1 : 0), A = T.a.some(k => t[k]) || LK.ta[i] > 0, B = T.b.some(k => t[k]) || LK.tb[i] > 0; LK.ta[i] = LK.tb[i] = 0; return LK.G.terima({ x, y, a:LK.g === "tank" && B ? LK.d.w.b[i].a : null, f:A, g:B, n:LK.n[i], o:LK.o[i] }); }); }
const lepasL = () => { LK.tekan = {}; LK.ta = [0,0]; LK.tb = [0,0]; };

/* ----- wasit ----- */
function bingkaiL() {
  const b = LK.G.bingkai(LK.d, 0, LK.awal), kini = performance.now(); LK.awal = false; if (LK.g === "jejak") { b.w = kini-90; catatJejak(b); } LK.a = LK.b || b; LK.b = b;
  if (b.e.length && b.e[b.e.length-1][0] < LK.e) LK.e = 0; for (const x of b.e) if (x[0] > LK.e) { LK.e = x[0]; ramal = { x:x[2], y:x[3] }; kejadian(LK.g, x); }
}
function lihatL() { const d = LK.G.lihat(LK.d, 0); state = { game:LK.g, nama:[...namaL], d:LK.mode === "kartu" ? d : { ...d, fase:"main" }, chat:[] }; }
function putarL(w) {
  requestAnimationFrame(putarL); const dt = Math.min(.05, (w-(LK.w || w))/1000); LK.w = w; if (!LK.d) return;
  if (LK.mode === "main") {
    if (LK.tunda > 0) { if ((LK.tunda -= dt) <= 0) return fasaL(); }
    else for (LK.sisa += dt; LK.sisa >= LANGKAH; LK.sisa -= LANGKAH) { try { LK.G.tik(LK.d, LANGKAH, masukanL()); } catch (e) { console.error("aturan", e); } bingkaiL(); if (LK.d.fase !== "main") { LK.tunda = LK.d.usai ? 1.5 : .9; LK.sisa = 0; break; } }
  }
  lihatL(); angkaL();
}
if (MAINL[satuL]) antara = function () { if (!LK.b) return null; const f = LK.tunda > 0 || LK.mode !== "main" ? 1 : LK.sisa/LANGKAH; LK.b.w = performance.now()+45+(1-f)*LANGKAH*1000; return { a:LK.a, b:LK.b, f, akhir:LK.b }; };
function mulaiL(l = 0) {
  LK.d = LK.G.baru(); LK.l = l; if (l) LK.d.gel = l+1; [0,1].forEach(i => LK.G.aksi(LK.d, { tipe:"siap" }, i)); segarL();
}
function segarL() { LK.a = LK.b = null; LK.e = 0; LK.awal = true; LK.sisa = LK.tunda = 0; lepasL(); pita7.k = ""; bingkaiL(); }
function modeL(m) { LK.mode = m; LK.el.w.dataset.mode = m === "main" ? "main" : "jeda"; if (m === "main") { lepasL(); LK.el.kartu.classList.add("sembunyi"); LK.el.kartu.innerHTML = ""; if (document.activeElement) document.activeElement.blur(); } }
function lanjutL() { [0,1].forEach(i => LK.G.aksi(LK.d, { tipe:"siap" }, i)); segarL(); modeL("main"); }
function simpanBintang(l, n) { const D = rekorL(LK.g); D.b = D.b || []; D.b[l] = Math.max(D.b[l] || 0, n); D.buka = Math.max(D.buka || 0, Math.min(MAINL[LK.g].lv().length-1, l+1)); simpan("satu-"+LK.g, JSON.stringify(D)); }
function fasaL() {
  const d = LK.d; LK.tunda = 0; if (MAINL[LK.g].lv && (d.fase === "beres" || d.usai)) simpanBintang(d.gel-1, d.bintang[d.bintang.length-1] || 0);
  if (d.usai && !MAINL[LK.g].bareng) rekorL(LK.g, d.menang); LK.mode = "kartu"; LK.el.w.dataset.mode = "jeda"; kartuL(d.usai ? "usai" : d.fase);
}

/* ----- kartu ----- */
function kartuL(j) {
  const k = LK.el.kartu, d = LK.d, g = LK.g, Q = MAINL[g], N = DAFTAR[g].nama; k.className = "kartuO k-"+j; k.innerHTML = ""; const tmb = (t, w, f) => { const b = tombolO(t, w, f); k.append(b); return b; }, lagi = () => { mulaiL(Q.lv ? LK.l : 0); modeL("main"); BUNYI.tangga(); }, menu = () => { mulaiL(0); LK.mode = "menu"; LK.el.w.dataset.mode = "menu"; kartuL("menu"); };
  if (j === "menu") {
    k.append(elemen("h1", N), elemen("p", Q.ket, "ketO")); isiNamaL(k, i => tutsL(i, Q.a, Q.b, Q.arah)); const mulai = l => { mulaiL(l); modeL("main"); BUNYI.tangga(); }, D = rekorL(g), n = Q.lv && Q.lv(), buka = n ? Math.min(n.length-1, Math.max(D.buka || 0, (D.b || []).length)) : 0; if (n) k.append(ruteL(n, buka, D.b || [], mulai, n.length > 6 ? 4 : 6)); else { const t = totalL(g); if (t && !Q.bareng) k.append(t); }
    const f = elemen("div", "", "kakiK"); f.append(tombolO(buka ? "Lanjut" : "Main", "utama", () => mulai(buka)), tombolO("Cara main", "kedua", () => bukaPanduan(g)), tombolO("Ke game lain", "kedua", keluarO)); k.append(f); butuhTuts(k); f.firstChild.focus({ preventScroll:true }); return;
  }
  if (j === "jeda") { k.append(elemen("h2", "Istirahat dulu")); tmb("Lanjut", "utama", () => jedaL(false)); tmb(Q.lv ? "Ulangi level" : "Mulai dari awal", "kedua", () => { if (Q.lv) LK.l = d.gel-1; lagi(); }); tmb("Cara main", "kedua", () => bukaPanduan(g)); tmb("Ke menu", "kedua", menu); tmb("Ke game lain", "kedua", keluarO); }
  if (j === "beres") { const l = d.gel-1, n = Q.lv(); k.insertAdjacentHTML("beforeend", `<div class="bintangO">${[1,2,3].map(q => bintangO(d.bintang[d.bintang.length-1] >= q)).join("")}</div>`); k.append(elemen("h2", n[l]+" lewat!"), elemen("p", "Berikutnya: "+n[l+1]+".")); BUNYI.tangga(); tmb("Lanjut", "utama", lanjutL); tmb("Ulangi level ini", "kedua", () => { LK.l = l; lagi(); }); tmb("Ke menu", "kedua", menu); }
  if (j === "kalah") { BUNYI.kalah(); k.append(elemen("h2", g === "dapur" ? "Belum capai target" : "Kalian tumbang di gelombang "+d.gel), elemen("p", g === "dapur" ? `Dapat ${d.dapat} dari ${DAPUR.HARI[d.gel-1].target} koin. Dicoba lagi, waktunya ditambah.` : "Kemampuan kalian tetap ada. Jangan jauh-jauhan.")); tmb("Coba lagi", "utama", lanjutL); tmb("Ke menu", "kedua", menu); }
  if (j === "pilih") { BUNYI.tangga(); LK.pl = [0,0]; k.append(elemen("h2", "Gelombang "+d.gel+" lewat. Pilih satu kemampuan")); const f = elemen("div", "", "pilihL"); [0,1].forEach(i => { const c = elemen("div", "", "w"+i); c.append(elemen("h3", namaL[i])); d.pilihan[i].forEach(q => { const [a, b, s] = KARTUZ[q], e = elemen("div", "", "opsiL"); e.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="${s}" ${garisS}/></svg>`; e.append(elemen("b", a), elemen("span", b)); c.append(e); }); c.insertAdjacentHTML("beforeend", `<p>${kunL(TBO[i].tN)} ${kunL(TBO[i].tT)} geser, ${kunL(TBO[i].tA)} ambil</p>`); f.append(c); }); k.append(f); LK.el.pilih = f; sorotL(); return; }
  if (j === "usai") {
    konfeti(); BUNYI.menang(); if (Q.bareng) { const D = rekorL(g), n = Q.lv && Q.lv().length; k.append(elemen("h2", g === "zombi" ? "Kalian selamat!" : g === "tali" ? "Tamat, talinya utuh!" : "Dapurnya selamat!"), elemen("p", n ? (D.b || []).reduce((a, b) => a+(b || 0), 0)+" dari "+n*3+" bintang sudah kalian kumpulkan." : `${d.bunuh[0]+d.bunuh[1]} zombi tumbang. ${namaL[0]} ${d.bunuh[0]}, ${namaL[1]} ${d.bunuh[1]}.`)); }
    else { const m = d.menang; k.append(elemen("h2", namaL[m]+" menang!"), elemen("strong", d.skor[0]+" : "+d.skor[1], "skorL"), elemen("p", HUKUM[Math.random()*HUKUM.length|0], "hukumL"), totalL(g)); }
    tmb(Q.lv ? "Pilih level" : "Main lagi", "utama", Q.lv ? menu : lagi); if (!Q.lv) tmb("Ke menu", "kedua", menu); tmb("Ke game lain", "kedua", keluarO);
  }
  const b = k.querySelector(".utama"); if (b) b.focus({ preventScroll:true });
}
function sorotL() { const f = LK.el.pilih; [0,1].forEach(i => { const c = f.children[i], P = LK.d.pilihan && LK.d.pilihan[i]; c.classList.toggle("sudahL", !P); c.querySelectorAll(".opsiL").forEach((e, n) => e.classList.toggle("sorot", n === LK.pl[i])); }); }
function pilihL(kode) { TBO.forEach((T, i) => { const P = LK.d.pilihan; if (LK.d.fase !== "pilih" || !P[i]) return; if (T.z[0] === kode) LK.pl[i] = (LK.pl[i]+2)%3; else if (T.z[1] === kode) LK.pl[i] = (LK.pl[i]+1)%3; else if (T.a.includes(kode)) { LK.G.aksi(LK.d, { tipe:"pilih", k:LK.pl[i], gel:LK.d.gel }, i); BUNYI.jawab(); if (LK.d.fase === "main") { segarL(); modeL("main"); return; } } else return; BUNYI.langkah(2); sorotL(); }); }
function jedaL(on) { if (on && LK.mode === "main" && !(LK.tunda > 0)) { modeL("jeda"); LK.el.kartu.classList.remove("sembunyi"); kartuL("jeda"); } else if (!on && LK.mode === "jeda") modeL("main"); }

/* ----- angka di kiri dan kanan ----- */
const JUDULL = { pulau:d => "Ronde "+d.ronde+": "+PULAU.MOD[d.mod], bola:d => d.mod ? BOLA.MOD[d.mod] : "Kick off", tank:d => "Ronde "+d.ronde, jejak:d => "Ronde "+d.ronde, cat:d => "Ronde "+d.ronde+": "+DUNIA.ARENA[d.peta].n, mahkota:d => DUNIA.ARENA[d.peta].n, tali:d => "Level "+d.gel+": "+TALI.LEVEL[d.gel-1].n, dapur:d => "Hari "+d.gel+": "+DAPUR.HARI[d.gel-1].n, zombi:d => "Gelombang "+d.gel+" dari "+d.maks };
const NILAIL = { pulau:["dari 5 poin"], bola:["dari 7 gol"], tank:["dari 5 poin"], jejak:["dari 5 poin"], cat:["dari 3 ronde"], mahkota:["dari 2 ronde"], tali:["bintang", d => d.bintang.reduce((a, b) => a+b, 0)], dapur:["sajian", (d, i) => d.saji[i]], zombi:["zombi", (d, i) => d.bunuh[i]] };
const TIPL = {
  pulau:d => ["Jangan diam, lantai yang diinjak bakal runtuh.","Lompati palunya, makin lama makin cepat.","Jauhi lingkaran merah.","Anginnya ganti arah, jangan di pinggir.","Ombak datang, lompat pas dekat!","Hindari bolanya, atau lompatin."][d.mod], bola:() => `${namaL[0]} nyerang ke atas, ${namaL[1]} ke bawah.`, tank:() => "Awas pelurumu sendiri, bisa mantul balik.", jejak:() => "Kadang garisnya putus. Itu celah buat lolos.", cat:() => "Lompat, lalu pencet lompat lagi di udara.", mahkota:d => d.raja >= 0 ? "Kejar "+namaL[d.raja]+"!" : "Ambil mahkotanya!",
  tali:d => ["Jangan jauh-jauhan, talinya cuma segini.","Naik ke pundak temanmu, lompat, lalu tarik dia naik.","Naik papannya barengan.","Tunggu palunya lewat dulu.","Satu nginjak tombol, satu lagi nyebrang.","Licin! Lompati palu yang muter.","Naik terus: pundak, lompat, tarik.","Semuanya jadi satu. Pelan-pelan aja.","Papannya gerak miring. Ikuti, jangan diam.","Nginjak tombol sambil awas palu.","Naik pegasnya barengan, terus lompati palu yang muter.","Ini yang paling tinggi. Santai, titik simpannya banyak."][d.gel-1] || "Pelan-pelan aja.", dapur:d => ["Selada dan tomat dipotong dulu, baru masuk piring.","Tomat yang sudah dipotong bisa dimasak jadi sup.","Oper barangnya lewat meja tengah.","Usir tikusnya sebelum nyolong.","Lantainya licin, ngerem dari jauh.","Pesanannya banyak. Bagi tugas!","Lorongnya sempit, gantian lewatnya.","Licin plus tikus. Jaga piringnya!","Semua menu keluar. Oper lewat talenan tengah."][d.gel-1] || "Bagi tugas!", zombi:d => d.gel%5 ? "Jangan jauh-jauhan." : "Ada bosnya. Hindari peluru ungunya."
};
const tulisE = (e, t) => { t = String(t); if (e.dataset.t !== t) { const naik = e.dataset.t !== undefined && e.classList.contains("angkaL"); e.dataset.t = t; e.textContent = t; if (naik) { e.classList.remove("naikL"); void e.offsetWidth; e.classList.add("naikL"); } } };
function angkaL() { const E = LK.el, d = state.d, [k, f] = NILAIL[LK.g]; tulisE(E.judul, JUDULL[LK.g](d)); tulisE(E.tip, TIPL[LK.g](d)); [0,1].forEach(i => { const p = E.sisi[i]; tulisE(p.children[0], namaL[i]); tulisE(p.children[1], f ? f(d, i) : d.skor[i]); tulisE(p.children[2], k); }); }

/* ----- gambar: dua-duanya setara, tidak ada yang jadi "aku" ----- */
const lurusI = (I, i = 0) => { const p = I.a.b[i], q = I.b.b[i], f = Math.hypot(p[0]-q[0], p[1]-q[1]) > 14 ? 1 : I.f, tinggi = ["pulau","cat","mahkota","tali"].includes(LK.g); return { x:lrp(p[0], q[0], f), y:lrp(p[1], q[1], f), z:tinggi ? lrp(p[3], q[3], f) : 0, a:lrpA(p[2], q[2], f), vx:tinggi ? q[4] : 0, vy:tinggi ? q[5] : 0, vz:tinggi ? q[6] : 0, ds:tinggi ? q[7] : 0, st:0, hm:LK.g === "cat" && q[12] === 1, tanah:!!q[13], v:0 }; };
const LEBARR = { tank:5.8, bola:4.2, dapur:4, jejak:3, tali:3.5, cat:3.6, mahkota:3.6 }, WNAMA = ["#a9c9ff","#ffc48a"], cdL = { pulau:(q) => q[9]/1.35, cat:q => q[9]/1.5, mahkota:(q, i, A) => q[9]/(A.k[3] === i ? 2.6 : 1.15), bola:q => q[8]/1.5 };
function tandaL(g, a, x, I) {
  const A = I.akhir; if (!a.cinL) a.cinL = [0,1].map(i => { const o = cincin3(LEBARR[g] || 3.8, g === "cat" ? "#fffaf0" : PION[i], .7); a.s.add(o); return o; }); if (a.ku) a.ku.visible = false; if (a.cs) a.cs.visible = false; if (a.cn) a.cn.visible = true; const T = [];
  [0,1].forEach(i => {
    const q = A.b[i], p = lurusI(I, i), mati = g === "tank" && q[3] <= 0 || g === "jejak" && LK.d.w.jeda > 0 || (g === "pulau" || g === "cat" || g === "mahkota") && q[10] || p.z < -5, h = a.H8 ? a.H8(p.x, p.y) : 0, o = a.cinL[i]; o.visible = !mati && h > -50; o.position.set(p.x, Math.max(h, -20)+.2, p.y); T.push(p);
    if (mati) return; const jatuh = g === "zombi" && q[5]; if (g !== "zombi") nama7(x, a, p.x, (g === "tank" ? 13.5 : g === "jejak" ? 7 : g === "dapur" ? 15 : 12.6)+p.z, p.y, namaL[i], WNAMA[i]); else nama7(x, a, p.x, 14.5, p.y, jatuh ? namaL[i]+", tolong!" : namaL[i], jatuh ? "#ffab9b" : WNAMA[i]);
    const c = cdL[g] && cdL[g](q, i, A); if (c > .02 && !A.h) { const [X, Y] = kePapan(a, p.x, 9.8+p.z, p.y); batang(x, X-4, Y-1.3, 8, 1-Math.min(1, c), "#7fd0ee"); }
    if (g === "bola") { if (q[7] > .02) { const [X, Y] = kePapan(a, p.x, 10.4, p.y); batang(x, X-6, Y-1.3, 12, q[7], q[7] > .75 ? "#dd4b39" : "#f5c13d"); } if (i === 1 && !A.h && A.q.some(b => b[5] === 1)) { x.beginPath(); x.setLineDash([.9,1.8]); x.moveTo(...kePapan(a, p.x+Math.cos(p.a)*6, 1, p.y+Math.sin(p.a)*6)); x.lineTo(...kePapan(a, p.x+Math.cos(p.a)*16, 1, p.y+Math.sin(p.a)*16)); x.strokeStyle = "#fffaf0cc"; x.lineWidth = .7; x.stroke(); x.setLineDash([]); } }
    if (g === "dapur" && i === 1 && a.sr) { if (!a.sr2) { a.sr2 = a.sr.clone(true); [a.sr, a.sr2].forEach((s, n) => s.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.color.set(PION[n]); } })); a.s.add(a.sr2); } const s = DAPUR.sasar(a.H, p.x, p.y, p.a); a.sr2.visible = s >= 0 && !A.h; if (s >= 0) { a.sr2.position.set(s%10*10+5, a.sr.position.y+.1, (s/10|0)*10+5); const u = a.sr.position; if (a.sr.visible && Math.hypot(u.x-a.sr2.position.x, u.z-a.sr2.position.z) < 1) a.sr2.position.y += .5; } }
  });
  if (g === "bola" && !A.g) { a.fok = { x:50, y:55 }; a.zm += (1-a.zm)*Math.min(1, (a.dt || .016)*9); } const [p, q] = T; return { x:(p.x+q.x)/2, y:(p.y+q.y)/2 };
}
const tengahL = (x, t, y, u, w = "#fffaf0") => teks7(x, t, 50, y, u, w, "center");
function pasangGambarL(g) {
  if (TIGA[g]) { const asli = TIGA[g].lukis; TIGA[g].lukis = function (a, x, I, dt) { const n = state.nama; state.nama = ["",""]; try { asli.call(TIGA[g], a, x, I, dt); } finally { state.nama = n; } return tandaL(g, a, x, I); }; }
  hitungMasukan = () => { MASUK.x = MASUK.y = 0; MASUK.a = null; MASUK.f = MASUK.g = false; TK7.f = TK7.g = false; };
  posisiku = akuPulau = akuBola = akuDunia = I => ramal = lurusI(I);
  hudPulau = (x, T, I) => { const A = I.akhir, d = state.d; umum7("pulau"+A.r, PULAU.PETA[A.mt].n); if (d.jeda) tengahL(x, d.juara === null ? "Dua-duanya kecebur!" : namaL[1-d.juara]+" kecebur!", T*.4, 9, "#f5c13d"); if (A.mod === 3 && !A.h) { x.save(); x.translate(50, 9); bul(x, 0, 0, 6.4, "#22283acc"); x.rotate(A.an); x.beginPath(); for (const [a, b] of [[5,0],[0,-3.6],[0,-1.3],[-5,-1.3],[-5,1.3],[0,1.3],[0,3.6]]) x.lineTo(a, b); x.closePath(); isiG(x, "#f5c13d", .4); x.restore(); } };
  hudBola = (x, T, I) => { const A = I.akhir, d = state.d; umum7("bola"+A.r, A.mod ? BOLA.MOD[A.mod] : "Kick off!"); [0,1].forEach(i => { const s = A.a[i], X = i ? 72 : 4; batang(x, X, 7, 24, s, s >= 1 ? "#dd4b39" : "#f5c13d"); teks7(x, s >= 1 ? "Tendangan api siap!" : "Tenaga api", X, 4, 2.8, s >= 1 ? "#f5c13d" : WNAMA[i]); }); if (A.g) tengahL(x, "GOL! "+namaL[d.juara], T*.42, 12, WNAMA[d.juara]); };
  hudCat = (x, T, I) => { const A = I.akhir, d = state.d, [a, b] = A.v, n = Math.max(1, a+b); umum7("cat"+A.r, DUNIA.ARENA[A.mt].n); kot(x, 24, 3, 52, 5.4, 2.4, tinta); const l = Math.max(3, 50.6*a/n), m = Math.max(3, 50.6*b/n); kot(x, 24.7, 3.7, l, 4, 1.8, PION[0]); kot(x, 75.3-m, 3.7, m, 4, 1.8, PION[1]); teks7(x, Math.round(a)+"%", 22, 6, 5, WNAMA[0], "right"); teks7(x, Math.round(b)+"%", 78, 6, 5, WNAMA[1]); if (!A.g && !A.h) { if (A.tm <= 5 && A.tm > 0) tengahL(x, A.tm, T*.34, 22, "#f5c13d"); else tengahL(x, A.tm, 13, 5); } if (A.g && d.hasil) { tengahL(x, d.juara === null ? "Seri!" : "Ronde "+namaL[d.juara]+"!", T*.4, 10, d.juara === null ? "#fffaf0" : WNAMA[d.juara]); tengahL(x, Math.round(d.hasil[0])+"% lawan "+Math.round(d.hasil[1])+"%", T*.4+10, 6); } };
  hudMahkota = (x, T, I) => { const A = I.akhir, d = state.d, r = A.k[3]; umum7("mahkota"+A.r, DUNIA.ARENA[A.mt].n); [0,1].forEach(i => { const X = i ? 58 : 4, n = Math.min(1, A.v[i]/RAJA.LAMA); kot(x, X, 3.4, 38, 5.6, 2.4, tinta); if (n > 0) kot(x, X+.8, 4.2, Math.max(3, 36.4*n), 4, 1.8, PION[i]); teks7(x, namaL[i].slice(0, 12), X+1, 12.4, 3.6, r === i ? "#f5c13d" : WNAMA[i]); teks7(x, Math.max(0, Math.ceil(RAJA.LAMA-A.v[i])), X+37, 12.4, 4.6, r === i ? "#f5c13d" : "#fffaf0", "right"); }); if (A.g) tengahL(x, "Ronde "+namaL[d.juara]+"!", T*.42, 10, WNAMA[d.juara]); };
  hudTali = (x, T, I) => { const A = I.akhir, P = TALI.LEVEL[A.l]; umum7("tali"+A.l, P.n); [0,1,2].forEach(i => { x.save(); x.translate(8+i*9, 8); x.beginPath(); for (let k = 0; k < 10; k++) { const h = -1.5708+k*.62832, r = k%2 ? 1.9 : 4; x.lineTo(Math.cos(h)*r, Math.sin(h)*r); } x.closePath(); isiG(x, A.bt&1<<i ? "#f5c13d" : "#22283a88", .8); x.restore(); }); const i = A.b.findIndex(b => b[11]); if (i >= 0) { tengahL(x, namaL[1-i]+", tahan "+TBO[1-i].tB+"!", T*.22, 7, "#f5c13d"); tengahL(x, namaL[i]+" pencet "+TBO[i].tA+" berkali-kali", T*.22+7.5, 4.6); batang(x, 30, T*.22+12, 40, A.b[i][12], "#5fc48a"); tengahL(x, Math.max(0, Math.ceil(TALI.SABAR-A.b[i][11])), T*.22+20, 6); } };
}

/* ----- bangun halaman ----- */
function bangunL(g) {
  LK.g = g; LK.G = LOKAL[g]; saya = 0; const Q = MAINL[g], w = rangkaL(DAFTAR[g].nama, "lokalL g-"+g, DAFTAR[g].latar), sisi = i => { const p = elemen("div", "", "sisiL w"+i); p.append(elemen("b", ""), elemen("strong", "", "angkaL"), elemen("span", "")); p.insertAdjacentHTML("beforeend", tutsL(i, Q.a, Q.b, Q.arah)); return p; }, tengah = elemen("div", "", "tengahL"), atas = elemen("div", "", "atasB"), tip = elemen("p", "", "tipL"), kartu = elemen("div", "", "kartuO"), jeda = tombolO("Jeda", "jedaO", () => jedaL(true)), P = $("panggung"), L = [sisi(0), sisi(1)];
  atas.append(elemen("b", ""), elemen("span", "", "sisaZ")); if (g === "dapur") atas.insertBefore(elemen("span", "", "uang7"), atas.lastChild); P.className = "arena7"; P.innerHTML = ""; P.append(atas); if (g === "dapur") P.append(elemen("div", "", "pesan7")); layarAksi(P, 100, 110); tengah.append(P, tip); w.append(L[0], tengah, L[1], jeda, kartu); LK.el = { w, kartu, judul:atas.firstChild, tip, sisi:L };
  if (TOMBOL7[g]) TOMBOL7[g].forEach((t, i) => t[1] = i ? "G / L" : "F / K"); pasangGambarL(g);
  addEventListener("keydown", e => { if ($("panduan").open || e.target.tagName === "INPUT" || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === "Escape") return jedaL(LK.mode === "main"); if (!KODEO.has(e.code)) return; if (LK.mode === "kartu" && LK.d.fase === "pilih") { e.preventDefault(); if (!e.repeat) pilihL(e.code); return; } if (LK.mode !== "main") return; e.preventDefault(); if (e.repeat) return; LK.tekan[e.code] = true; TBO.forEach((T, i) => { if (T.a.includes(e.code)) { LK.n[i]++; LK.ta[i] = 1; } if (T.b.includes(e.code)) { LK.o[i]++; LK.tb[i] = 1; } }); });
  addEventListener("keyup", e => { delete LK.tekan[e.code]; }); addEventListener("blur", () => { lepasL(); jedaL(true); }); document.addEventListener("visibilitychange", () => { if (document.hidden) jedaL(true); });
  mulaiL(0); kartuL("menu"); requestAnimationFrame(putarL);
}
addEventListener("DOMContentLoaded", () => {      // ubin: semua yang bisa dimainkan berdua di satu laptop
  const L = ["teka","oleng", ...(typeof SUMO3 !== "undefined" ? ["sumo"] : []), "boling", ...(window.RAMAI3 ? RAMAI3.urut : []), "tali","dapur","zombi","pulau","mahkota","bola","cat","tank","jejak"], KS = ["teka","oleng","jaring","roket","labirin","kereta","sofa","bata","tali","dapur","zombi"]; for (const id of ["ubinLobi","ubinGanti"]) { const buat = L => { const u = elemen("div", "", "ubinan"); L.forEach(g => { const b = ubinGame(g, () => location.assign("/?satu="+g)); b.removeAttribute("aria-pressed"); u.append(b); }); return u; }; $(id).prepend(elemen("h3", "Satu laptop, kerja sama"), buat(L.filter(g => KS.includes(g))), elemen("h3", "Satu laptop, saling lawan"), buat(L.filter(g => !KS.includes(g)))); }
  if (MAINL[satuL]) bangunL(satuL);
});
