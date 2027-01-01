/* ===== DAFTAR GAME AKSI ===== */
Object.assign(DAFTAR, {
  zombi:{ nama:"Serbuan Zombi", ket:"Bertahan bareng, 10 gelombang, 4 tempat", latar:"#a9d6bd", seni:() => `<rect x="54" y="26" width="17" height="15" rx="3" fill="#7fa65a" ${garisT}/><circle cx="62" cy="18" r="9" fill="#9cc46f" ${garisT}/><path d="M58 17H60M65 16H67M58 22L61 21L64 23L67 21" fill="none" ${garisT}/><path d="M54 29L42 27M54 34L43 35" stroke="#7fa65a" stroke-width="5" stroke-linecap="round"/><g transform="translate(13 30) scale(2)">${bentukPion("#2463c9")}</g><g transform="translate(26 36) scale(2)">${bentukPion("#e8832a")}</g><path d="M22 16H28M32 21H38" stroke="#dd4b39" stroke-width="2.6" stroke-linecap="round"/>` },
  tank:{ nama:"Duel Tank", ket:"Peluru mantul, 13 arena", latar:"#f8d873", seni:() => [["#2463c9",20,28,-14],["#e8832a",60,18,166]].map(([w, x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-11" y="-10" width="22" height="20" rx="4" fill="${w}" ${garisT}/><rect x="0" y="-2.4" width="17" height="4.8" rx="1.6" fill="#fffaf0" ${garisT}/><circle r="6" fill="#fffaf0" ${garisT}/></g>`).join("") + `<circle cx="42" cy="23" r="2.2" fill="#22283a"/>` },
  jejak:{ nama:"Balap Jejak", ket:"Jangan nabrak garis, 9 arena", latar:"#a9c9e8", seni:() => `<path d="M8 38Q8 12 26 14T44 34T62 30" fill="none" stroke="#2463c9" stroke-width="4.4" stroke-linecap="round"/><path d="M72 6Q74 24 58 20T36 8T20 26" fill="none" stroke="#e8832a" stroke-width="4.4" stroke-linecap="round"/>${bulatan(62,30,4.4,"#fffaf0")}${bulatan(20,26,4.4,"#fffaf0")}` },
  meriam:{ nama:"Perang Meriam", ket:"Atur sudut, lawan angin", latar:"#b9dfe3", seni:() => `<path d="M0 34Q14 28 26 33T44 24T62 33T80 30V46H0Z" fill="#3f9a6b" ${garisT}/><path d="M16 25Q38 -6 61 22" fill="none" stroke="#22283a" stroke-width="1.6" stroke-dasharray="2.4 3" stroke-linecap="round"/><path d="M12 26L20 17" stroke="#22283a" stroke-width="4.4" stroke-linecap="round"/>${bulatan(11,28,5.4,"#2463c9")}${bulatan(68,27,5.4,"#e8832a")}<path d="M61 14L63 19L68 18L65 22L69 25L63 25L61 29L59 25L53 25L57 22L54 18L59 19Z" fill="#dd4b39" ${garisT}/>` }
});

/* ===== ALIRAN POSISI DARI SERVER ===== */
const AKSI = ["zombi","tank","jejak"], AL = { kunci:null, buf:[], henti:null, tunggu:false, sibuk:false, e:0, kirim:"", tKirim:0, jalan:0 }, MASUK = { x:0, y:0, a:null, f:false };
window.aliranHidup = () => AL.buf.length > 0 && performance.now()-AL.buf[AL.buf.length-1].w < 1500;
async function bukaAliran(kunci, kode) {
  AL.kunci = kunci; if (AL.isi !== kunci) { AL.isi = kunci; AL.buf = []; AL.e = -1; AL.tt = 0; AL.geser = Infinity; AL.segar = performance.now(); AL.sia = 0; } AL.dapat = performance.now(); const c = AL.henti = new AbortController();
  try {
    const res = await fetch("/api/alir", { method:"POST", body:JSON.stringify({token, kode}), signal:c.signal }); if (!res.ok) throw new Error("HTTP " + res.status);
    const baca = res.body.getReader(), dek = new TextDecoder(); let sisa = "";
    for (;;) { const { done, value } = await baca.read(); if (done) break; if (AL.henti === c) AL.dapat = performance.now(); sisa += dek.decode(value, {stream:true}); const L = sisa.split("\n"); sisa = L.pop(); for (const l of L) if (l && AL.henti === c) try { terimaBingkai(JSON.parse(l)); } catch (e) { console.error("bingkai", e); } }
  } catch (e) {}
  if (AL.henti === c) { AL.henti = null; setTimeout(() => { if (!AL.henti) AL.kunci = null; }, 700+Math.min(15000, (AL.sia++)*1500)); }
}
function terimaBingkai(h, tanya) {
  const wk = performance.now(); if (h.t) { if (h.t <= AL.tt) return; const t = wk-h.t; AL.geser = Math.min(AL.geser+.5, t); if (!tanya) { if (t-AL.geser > 700) return; if (wk-(AL.akhirS || 0) > 500) AL.mulaiS = wk; AL.akhirS = wk; if (!AL.tanya || wk-AL.mulaiS > 2500) { AL.sia = 0; AL.segar = wk; } } AL.tt = h.t; }   // yang basi karena tertahan di jaringan dibuang
  if (h.v > versi && !AL.sibuk) { AL.sibuk = true; panggil("status", {kode:window.kodeRoom, v:versi}).then(terima).catch(() => {}).then(() => AL.sibuk = false); }
  AL.tunggu = !!h.tunggu; if (!h.b || !state || h.g !== state.game) return; const b = h.b, kini = performance.now(), dl = AL.buf[AL.buf.length-1]; b.w = kini; if (dl && !tanya) { const harap = dl.w+40, s = kini-harap; b.w = Math.abs(s) > 160 ? kini : harap+s*.12; } if (AL.e < 0) AL.e = b.e.length ? b.e[b.e.length-1][0] : 0;
  if (b.e.length && b.e[b.e.length-1][0] < AL.e) AL.e = 0; for (const x of b.e) if (x[0] > AL.e) { AL.e = x[0]; kejadian(h.g, x); }
  if (h.g === "jejak") catatJejak(b); AL.buf.push(b); if (AL.buf.length > 12) AL.buf.shift();
}
// server mengirim terus; kalau sunyi, sambungannya macet: putuskan dan buka lagi
tiap(() => { const c = AL.henti; if (!c || document.hidden || performance.now()-AL.dapat < (AL.buf.length ? 2500 : 5000)) return; c.abort(); }, 500);
// jalur cadangan: selama aliran tidak jalan (jaringan atau antivirus menahannya), posisi diambil satu-satu
async function tanyaBingkai() {
  if (AL.tanya || !AL.isi || !mainAksi() || document.hidden || performance.now()-AL.segar < 1200) return; AL.tanya = true; const isi = AL.isi;
  try { while (AL.isi === isi && mainAksi() && !document.hidden && performance.now()-AL.segar > 1200) { const t = performance.now(), res = await fetch("/api/alir", { method:"POST", body:JSON.stringify({ token, kode:window.kodeRoom, sekali:true, awal:!AL.buf.length }), signal:AbortSignal.timeout(4000) }); if (!res.ok) throw new Error("HTTP "+res.status); const h = await res.json(); if (AL.isi !== isi) break; terimaBingkai(h, true); await new Promise(r => setTimeout(r, Math.max(4, 45-(performance.now()-t)))); } } catch (e) {}
  AL.tanya = false;
}
tiap(tanyaBingkai, 300);
tiap(() => {
  const g = state && state.game, mau = window.kodeRoom && !sudahKeluar && AKSI.includes(g) && state.nama[1] && state.d && !state.d.usai ? window.kodeRoom + g : null;
  if (AL.kunci && AL.kunci !== mau) { const c = AL.henti; AL.henti = null; AL.kunci = null; if (c) c.abort(); } if (!mau && AL.isi) { AL.isi = null; AL.buf = []; } if (mau && !AL.kunci) bukaAliran(mau, window.kodeRoom);
}, 250);
tiap(() => {
  if (!AL.henti && !AL.tanya || !state || !state.d || state.d.fase !== "main") return; const q = v => Math.round(v*20)/20, m = { x:q(MASUK.x), y:q(MASUK.y), a:MASUK.a === null ? null : Math.round(MASUK.a*40)/40, f:MASUK.f, ...(GAME7.includes(state.game) ? { g:MASUK.g, n:MASUK.n, o:MASUK.o } : {}) }, t = JSON.stringify(m), kini = performance.now();
  if (t === AL.kirim && kini - AL.tKirim < 1500 || AL.jalan > 3) return; AL.jalan++; AL.kirim = t; AL.tKirim = kini; fetch("/api/gerak", { method:"POST", body:JSON.stringify({token, kode:window.kodeRoom, m}), signal:AbortSignal.timeout(4000) }).catch(() => { AL.kirim = ""; }).then(() => AL.jalan--);
}, 60);

/* ===== MASUKAN: papan ketik, tetikus, tuas sentuh ===== */
const TOMBOLA = new Set(), ARAHA = { w:[0,-1], arrowup:[0,-1], s:[0,1], arrowdown:[0,1], a:[-1,0], arrowleft:[-1,0], d:[1,0], arrowright:[1,0] }, tikus = { x:0, y:0, ada:false, tekan:false }, tuas = { kiri:null, kanan:null };
const mainAksi = () => state && AKSI.includes(state.game) && state.d && state.d.fase === "main";
addEventListener("keydown", e => { if (!mainAksi() || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || document.querySelector("dialog[open]")) return; const k = e.key.toLowerCase(); if (ARAHA[k] || k === " ") { e.preventDefault(); TOMBOLA.add(k); } });
addEventListener("keyup", e => TOMBOLA.delete(e.key.toLowerCase())); const lepasSemua = () => { TOMBOLA.clear(); tikus.tekan = false; tuas.kiri = tuas.kanan = null; tuas.belok = 0; MASUK.x = MASUK.y = 0; MASUK.f = false; }; addEventListener("blur", lepasSemua); document.addEventListener("visibilitychange", () => { if (document.hidden) lepasSemua(); });
function hitungMasukan(aku) {
  let x = 0, y = 0; for (const k of TOMBOLA) if (ARAHA[k]) { x += ARAHA[k][0]; y += ARAHA[k][1]; } if (tuas.kiri) { x = tuas.kiri[0]; y = tuas.kiri[1]; } const j = Math.hypot(x, y); if (j > 1) { x /= j; y /= j; } MASUK.x = x; MASUK.y = y; if (GAME7.includes(state.game)) return masukan7();
  const g = state.game; if (g === "jejak") { MASUK.x = Math.sign(tuas.belok || x); return; }
  const arahTikus = () => Math.atan2(tikus.y-aku.y, tikus.x-aku.x); MASUK.f = TOMBOLA.has(" ") || tikus.tekan || !!tuas.kanan; if (tuas.kanan) MASUK.a = Math.atan2(tuas.kanan[1], tuas.kanan[0]); else if (g === "tank" || g === "pesawat") { if (tikus.ada) MASUK.a = arahTikus(); else if (j > .2 && !MASUK.f) MASUK.a = Math.atan2(y, x); } else MASUK.a = tikus.tekan ? arahTikus() : null;
}
function buatTuas(nama, label) {
  const t = elemen("div", "", "tuasA tuas-" + nama), k = elemen("i", ""); t.append(k, elemen("span", label)); const atur = e => { const r = t.getBoundingClientRect(), m = r.width*.34; let x = (e.clientX-r.left-r.width/2)/m, y = (e.clientY-r.top-r.height/2)/m; const j = Math.hypot(x, y); if (j > 1) { x /= j; y /= j; } k.style.transform = `translate(${x*m}px,${y*m}px)`; tuas[nama] = j > .18 ? [x, y] : nama === "kanan" ? tuas.kanan : null; };
  t.onpointerdown = e => { e.preventDefault(); t.setPointerCapture(e.pointerId); atur(e); }; t.onpointermove = e => { if (t.hasPointerCapture(e.pointerId)) atur(e); }; t.onpointerup = t.onpointercancel = () => { tuas[nama] = null; k.style.transform = ""; }; return t;
}

/* ===== KANVAS & EFEK ===== */
let serpih = [], guncang = 0, ramal = null, wLalu = 0;
const tinta = "#22283a";
function pecah(x, y, w, n, v) { if (tenang) return; if (T3.aktif && T3.adegan) return T3.adegan.o.tegak ? pecah3(x, 0, w, n, v, 90-y) : pecah3(x, y, w, Math.round(n*1.5), v*1.15, 3.5); for (let i = 0; i < n; i++) { const a = Math.random()*6.28, s = v*(.3+Math.random()*.7); serpih.push({ x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s, t:0, l:.3+Math.random()*.35, w:Array.isArray(w) ? w[i%w.length] : w, r:.5+Math.random()*.9 }); } if (serpih.length > 260) serpih.splice(0, serpih.length-260); }
let tTembak = 0; const EFEK = {};
function kejadian(g, [, j, x, y]) {
  if (T3.aktif && !GAME7.includes(g) && (j === 0 && g !== "maling" && g !== "jejak" || j === 8 && g === "benteng")) HENTAK.push([x, y]);
  const tembak = (f, k) => { const t = performance.now(); if (t-tTembak < 60) return; tTembak = t; desis(0, .06, f, k, 1.2); };
  if (EFEK[g]) return EFEK[g](j, x, y, tembak);
  if (g === "tank") { if (j === 0) { tembak(1100, .4); nada(190, 0, .09, .13, "square", 70); } if (j === 1) { desis(0, .06, 2600, .25, 1); pecah(x, y, "#fffaf0", 5, 20); } if (j === 2) { BUNYI.ledak(); pecah(x, y, ["#dd4b39","#f5c13d","#22283a"], 26, 42); guncang = 1; } if (j === 4) nada(880, 0, .04, .06, "triangle", 620); if (j === 5) { desis(0, .18, 600, .6, .7); pecah(x, y, ["#f5c13d","#dd4b39"], 12, 30); guncang = .5; } }
  if (g === "zombi") { if (j === 0) tembak(1900, .16); if (j === 1) { nada(150+Math.random()*50, 0, .1, .08, "sawtooth", 60); pecah(x, y, ["#9cc46f","#7fa65a","#dd4b39"], 9, 26); } if (j === 2) { BUNYI.ledak(); pecah(x, y, ["#dd4b39","#f5c13d"], 28, 40); guncang = 1; } if (j === 4) { desis(0, .08, 500, .4, .8); guncang = Math.max(guncang, .3); } if (j === 5) pecah(x, y, "#f5c13d", 7, 32); if (j === 6) nada(90, 0, .5, .2, "sawtooth", 50); }
  if (g === "jejak" && j === 2) { BUNYI.ledak(); pecah(x, y, ["#fffaf0","#f5c13d","#dd4b39"], 34, 46); guncang = 1; }
  if (j === 3) BUNYI.jawab(); if (j === 2 || j === 5 && g === "tank") getar(60);
}
function layarAksi(el, L, T, kelas = "") { const k = elemen("div", "", "layarA " + kelas), c = document.createElement("canvas"); c.dataset.l = L; c.dataset.t = T; k.style.aspectRatio = L + "/" + T; k.append(c); el.append(k); return c; }
function siapkanKanvas(c) { const r = c.getBoundingClientRect(), p = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width*p), h = Math.round(r.height*p); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext("2d"), s = w/c.dataset.l; x.setTransform(s, 0, 0, s, 0, 0); x.lineJoin = x.lineCap = "round"; return x; }
const bul = (x, a, b, r, w, g) => { x.beginPath(); x.arc(a, b, r, 0, 6.2832); if (w) { x.fillStyle = w; x.fill(); } if (g) { x.strokeStyle = tinta; x.lineWidth = g; x.stroke(); } };
const kot = (x, a, b, l, t, r, w, g) => { x.beginPath(); x.roundRect(a, b, l, t, r); if (w) { x.fillStyle = w; x.fill(); } if (g) { x.strokeStyle = tinta; x.lineWidth = g; x.stroke(); } };
function gambarSerpih(x, dt, grav = 0) { serpih = serpih.filter(s => { s.t += dt; if (s.t > s.l) return false; s.vy += grav*dt; s.x += s.vx*dt; s.y += s.vy*dt; const k = 1-s.t/s.l; bul(x, s.x, s.y, s.r*k+.15, s.w); return true; }); }
function tulisTengah(x, t, L, T, u = 26) { x.font = `800 ${u}px Grandstander, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = u*.22; x.strokeStyle = tinta; x.strokeText(t, L/2, T/2); x.fillStyle = "#f5c13d"; x.fillText(t, L/2, T/2); }
function antara() {                               // dua bingkai yang mengapit waktu gambar (90 ms di belakang)
  const B = AL.buf, t = performance.now()-90; if (!B.length) return null; let i = B.length-1; while (i > 0 && B[i].w > t) i--; const a = B[i], b = B[i+1] || a, f = b === a ? 0 : Math.max(0, Math.min(1, (t-a.w)/(b.w-a.w))); return { a, b, f, akhir:B[B.length-1] };
}
const lrp = (a, b, f) => a+(b-a)*f, lrpA = (a, b, f) => a+Math.atan2(Math.sin(b-a), Math.cos(b-a))*f, cari = L => new Map(L.map(q => [q[0], q]));
function posisiku(I, laju, r, kotak, dt) {        // gerak sendiri langsung terasa, lalu dirapatkan ke posisi server
  const s = I.akhir.b[saya]; if (!ramal || Math.hypot(ramal.x-s[0], ramal.y-s[1]) > 13) ramal = { x:s[0], y:s[1] }; if (!I.akhir.h && !AL.tunggu) ARENA.geser(ramal, MASUK.x*laju, MASUK.y*laju, dt, r, kotak); const k = Math.min(1, dt*(MASUK.x || MASUK.y ? 4 : 9)); ramal.x += (s[0]-ramal.x)*k; ramal.y += (s[1]-ramal.y)*k; return ramal;
}
let papanBatu = {};
function lantai(x, L, T, a, b) { x.fillStyle = a; x.fillRect(0, 0, L, T); x.fillStyle = b; for (let i = 0; i < L/10; i++) for (let j = i%2; j < T/10; j += 2) x.fillRect(i*10, j*10, 10, 10); }
function putaranGambar(w) {
  requestAnimationFrame(putaranGambar); const dt = Math.min(.05, (w-wLalu)/1000); wLalu = w; if (!mainAksi()) { ramal = null; serpih = []; return; } const c = $("panggung").querySelector(".layarA canvas"); if (!c) return; const I = antara(), x = siapkanKanvas(c), g = state.game;
  if (!I) { x.fillStyle = "#22304d"; x.fillRect(0, 0, 100, 110); AL.kosong = (AL.kosong || 0)+dt; if (AL.kosong > .8) tulisTengah(x, "Menyambungkan...", 100, 110, 8); return; } AL.kosong = 0;
  hitungMasukan(ramal || { x:I.akhir.b[saya][0], y:I.akhir.b[saya][1] }); const a3 = gambar3(c, g, I, dt), T = a3 ? a3.tinggi : 110; if (!a3) { x.save(); if (guncang > 0) { if (!tenang) x.translate((Math.random()-.5)*guncang*2, (Math.random()-.5)*guncang*2); guncang -= dt*3; } LUKIS[g](x, I, dt); gambarSerpih(x, dt); x.restore(); }
  const h = I.akhir.h; if (AL.tunggu) tulisTengah(x, "Menunggu dia", 100, T, 11); else if (h) { tulisTengah(x, h, 100, T*.92, 30); if (h !== AL.h) nada(520, 0, .12, .14); } else if (AL.h) nada(1040, 0, .25, .16); AL.h = AL.tunggu ? 0 : h;
}
addEventListener("DOMContentLoaded", () => requestAnimationFrame(putaranGambar));

const WTUA = ["#17428c","#b05f16"], LUKIS = {
  tank(x, I, dt) {
    const P = ARENA.TANK[state.d.peta], A = I.akhir; lantai(x, 100, 110, "#ecd59b", "#e6cd8e"); for (const [a, b, l, t] of P.t) { kot(x, a, b+1.2, l, t, 1.4, "#5e3a25"); kot(x, a, b, l, t, 1.4, "#a86f49", .6); }
    P.k.forEach(([a, b], n) => { const h = +A.k[n]; if (!h) return; kot(x, a+.3, b+.3, 5.4, 5.4, .8, h > 1 ? "#d9a05b" : "#c98a5a", .6); x.beginPath(); x.moveTo(a+1, b+1); x.lineTo(a+5, b+5); if (h > 1) { x.moveTo(a+5, b+1); x.lineTo(a+1, b+5); } x.strokeStyle = "#8d5a3b"; x.lineWidth = .7; x.stroke(); });
    for (const [a, b, j] of A.u) barang(x, a, b, ["hati","perisai","tiga","kebut"][j]); const kotak = [...P.t, ...P.k.filter((_, n) => +A.k[n]).map(([a, b]) => [a, b, 6, 6])];
    [1-saya, saya].forEach(i => { const p = I.a.b[i], q = I.b.b[i], hp = A.b[i][3], s = A.b[i][4]; if (!hp) return; const aku = i === saya, o = aku ? posisiku(I, ARENA.LAJU*(s&4 ? 1.45 : 1), ARENA.BADAN, kotak, dt) : { x:lrp(p[0], q[0], I.f), y:lrp(p[1], q[1], I.f) }, a = aku && MASUK.a !== null ? MASUK.a : lrpA(p[2], q[2], I.f);
      bul(x, o.x, o.y+.9, 3.6, "#0003"); kot(x, o.x-3.6, o.y-3.2, 1.9, 6.4, .7, tinta); kot(x, o.x+1.7, o.y-3.2, 1.9, 6.4, .7, tinta); kot(x, o.x-2.8, o.y-3, 5.6, 6, 1.2, PION[i], .6); x.save(); x.translate(o.x, o.y); x.rotate(a); kot(x, 0, -.9, 5.2, 1.8, .6, "#fffaf0", .5); x.restore(); bul(x, o.x, o.y, 1.9, WTUA[i], .5); if (s&1) { x.beginPath(); x.arc(o.x, o.y, 5.2, 0, 6.29); x.strokeStyle = "#3b8db5"; x.lineWidth = .9; x.stroke(); }
      for (let k = 0; k < hp; k++) bul(x, o.x+(k-(hp-1)/2)*2, o.y-6.2, .75, "#dd4b39", .35); if (aku) { x.beginPath(); x.moveTo(o.x-1.1, o.y-9.6); x.lineTo(o.x+1.1, o.y-9.6); x.lineTo(o.x, o.y-8); x.closePath(); x.fillStyle = "#22283a"; x.fill(); } });
    const L = cari(I.a.p); for (const q of I.b.p) { const p = L.get(q[0]) || q; bul(x, lrp(p[1], q[1], I.f), lrp(p[2], q[2], I.f), 1.05, q[3] === saya ? "#fffaf0" : "#dd4b39", .5); }
  },
  zombi(x, I, dt) {
    const A = I.akhir, t = lrp(I.a.t, I.b.t, I.f); lantai(x, 100, 110, "#7fb08a", "#78a983"); for (const [a, b, l, h] of ARENA.zombi(state.d.gel).k) { kot(x, a, b+1.4, l, h, 2.4, "#4d5566"); kot(x, a, b, l, h, 2.4, "#8b91a0", .6); kot(x, a+1.4, b+1.3, l*.45, 1.6, .8, "#a9afbc"); }
    for (const [a, b] of A.u) barang(x, a, b, "hati"); const L = cari(I.a.z);
    for (const q of I.b.z) { const p = L.get(q[0]) || q, a = lrp(p[1], q[1], I.f), b = lrp(p[2], q[2], I.f), j = q[3], r = [2.6,2.1,4,7][j], w = ["#9cc46f","#c9b45a","#7d8f5f","#8a5bb0"][j], g = Math.sin(t*9+q[0])*.35, B = I.a.b.filter(o => !o[5]), n = B.length ? B.reduce((u, v) => Math.hypot(v[0]-a, v[1]-b) < Math.hypot(u[0]-a, u[1]-b) ? v : u) : [50,55], h = Math.atan2(n[1]-b, n[0]-a); bul(x, a, b+r*.35, r*1.02, "#0003"); for (const s of [-.55,.55]) bul(x, a+Math.cos(h+s)*r*1.15, b+Math.sin(h+s)*r*1.15+g, r*.3, w, .4); bul(x, a, b+g*.4, r, w, .55); for (const s of [-.42,.42]) { bul(x, a+Math.cos(h+s)*r*.55, b+Math.sin(h+s)*r*.55, r*.21, "#fffaf0"); bul(x, a+Math.cos(h+s)*r*.62, b+Math.sin(h+s)*r*.62, r*.1, "#dd4b39"); } if (q[4] < 1 && j > 1) { kot(x, a-r, b-r-2.4, r*2, 1.1, .5, "#22283a"); kot(x, a-r, b-r-2.4, r*2*q[4], 1.1, .5, "#dd4b39"); } }
    [1-saya, saya].forEach(i => { const p = I.a.b[i], q = I.b.b[i], s = A.b[i], aku = i === saya, o = aku && !s[5] ? posisiku(I, 22*state.d.stat[i].v, 2.7, ARENA.zombi(state.d.gel).k, dt) : { x:lrp(p[0], q[0], I.f), y:lrp(p[1], q[1], I.f) }, a = aku && MASUK.a !== null ? MASUK.a : lrpA(p[2], q[2], I.f); bul(x, o.x, o.y+.9, 2.9, "#0003");
      if (s[5]) { x.globalAlpha = .55; bul(x, o.x, o.y, 2.7, PION[i], .5); x.globalAlpha = 1; x.beginPath(); x.arc(o.x, o.y, 9, 0, 6.29); x.setLineDash([2,1.6]); x.strokeStyle = "#fffaf0"; x.lineWidth = .7; x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(o.x, o.y, 4.4, -1.57, -1.57+6.283*s[6]); x.strokeStyle = "#f5c13d"; x.lineWidth = 1.4; x.stroke(); return; }
      x.save(); x.translate(o.x, o.y); x.rotate(a); kot(x, 1.2, -.75, 4.2, 1.5, .4, tinta); x.restore(); bul(x, o.x, o.y, 2.7, PION[i], .55); bul(x, o.x-.8, o.y-.9, .75, "#fff8"); for (let k = 0; k < s[7]; k++) { const h = t*3.1+k/s[7]*6.283; bul(x, o.x+Math.cos(h)*9, o.y+Math.sin(h)*9, 1.6, "#f5c13d", .5); }
      kot(x, o.x-3.6, o.y-5.6, 7.2, 1.3, .6, tinta); kot(x, o.x-3.6, o.y-5.6, 7.2*s[3]/s[4], 1.3, .6, s[3]/s[4] > .35 ? "#5fc48a" : "#dd4b39"); if (aku) { x.beginPath(); x.arc(o.x, o.y, 3.9, 0, 6.29); x.strokeStyle = "#f5c13d"; x.lineWidth = .5; x.stroke(); } });
    const M = cari(I.a.p); for (const q of I.b.p) { const p = M.get(q[0]) || q; bul(x, lrp(p[1], q[1], I.f), lrp(p[2], q[2], I.f), .75, "#fff3c4", .3); } for (const [a, b] of A.q) bul(x, a, b, 1.3, "#8a5bb0", .5); const e = document.querySelector(".sisaZ"); if (e && e.textContent !== A.s + " zombi lagi") e.textContent = A.s + " zombi lagi";
  },
  jejak(x, I) {
    x.fillStyle = "#1a2744"; x.fillRect(0, 0, 100, 110); x.strokeStyle = "#263a60"; x.lineWidth = .25; x.beginPath(); for (let i = 10; i < 110; i += 10) { x.moveTo(i, 0); x.lineTo(i, 110); x.moveTo(0, i); x.lineTo(100, i); } x.stroke(); x.strokeStyle = "#dd4b39"; x.lineWidth = 1; x.strokeRect(.5, .5, 99, 109);
    for (const [a, b, l, t] of ARENA.JEJAK[state.d.peta || 0]) { kot(x, a, b, l, t, 1, "#3b4a86"); kot(x, a+.8, b+.8, l-1.6, t-1.6, .6, "#dd4b39"); }
    for (const [a, b, j] of I.akhir.u) barang(x, a, b, ["hapus","hantu","kebut"][j]); const kini = performance.now()-90; [0,1].forEach(i => { x.beginPath(); let l = null; for (const p of JJ.p[i]) { if (p[2] > kini) break; if (!l || Math.hypot(p[0]-l[0], p[1]-l[1]) > 3.4) x.moveTo(p[0], p[1]); else x.lineTo(p[0], p[1]); l = p; } const q = I.a.b[i], r = I.b.b[i]; if (l && q[3] && Math.hypot(q[0]-l[0], q[1]-l[1]) < 3.4 && Math.hypot(q[0]-r[0], q[1]-r[1]) < 20) x.lineTo(lrp(q[0], r[0], I.f), lrp(q[1], r[1], I.f)); x.strokeStyle = PION[i]; x.lineWidth = 1.7; x.stroke(); });
    [0,1].forEach(i => { const p = I.a.b[i], q = I.b.b[i], jauh = Math.hypot(p[0]-q[0], p[1]-q[1]) > 20, f = jauh ? 1 : I.f, a = lrp(p[0], q[0], f), b = lrp(p[1], q[1], f), s = I.akhir.b[i][4], h = lrpA(p[2], q[2], f); x.globalAlpha = s&2 ? .5 : 1; bul(x, a, b, s&1 ? 2 : 1.6, "#fffaf0", 0); bul(x, a, b, 1.1, PION[i]); x.globalAlpha = 1; if (i === saya) { x.beginPath(); x.moveTo(a+Math.cos(h)*5.6, b+Math.sin(h)*5.6); x.lineTo(a+Math.cos(h+.55)*3.4, b+Math.sin(h+.55)*3.4); x.lineTo(a+Math.cos(h-.55)*3.4, b+Math.sin(h-.55)*3.4); x.closePath(); x.fillStyle = "#f5c13d"; x.fill(); } });
  }
};
function barang(x, a, b, j) {
  const g = 1+Math.sin(performance.now()/220)*.07; x.save(); x.translate(a, b); x.scale(g, g); bul(x, 0, 0, 3.3, "#fffaf0", .6); x.fillStyle = "#dd4b39"; x.strokeStyle = tinta; x.lineWidth = .8; x.beginPath();
  if (j === "hati") { x.rect(-.65, -1.9, 1.3, 3.8); x.rect(-1.9, -.65, 3.8, 1.3); x.fill(); } if (j === "perisai") { x.moveTo(0, -2); x.lineTo(1.8, -1.2); x.quadraticCurveTo(1.7, 1.2, 0, 2.1); x.quadraticCurveTo(-1.7, 1.2, -1.8, -1.2); x.closePath(); x.fillStyle = "#3b8db5"; x.fill(); } if (j === "tiga") for (const k of [-1.3,0,1.3]) bul(x, k, Math.abs(k)*.6-.3, .62, tinta); if (j === "kebut") { x.moveTo(.5, -2.2); x.lineTo(-1.4, .4); x.lineTo(0, .4); x.lineTo(-.5, 2.2); x.lineTo(1.4, -.5); x.lineTo(0, -.5); x.closePath(); x.fillStyle = "#e8a800"; x.fill(); }
  if (j === "hapus") { x.moveTo(-1.4, -1.4); x.lineTo(1.4, 1.4); x.moveTo(1.4, -1.4); x.lineTo(-1.4, 1.4); x.stroke(); } if (j === "hantu") { x.arc(0, -.4, 1.5, Math.PI, 0); x.lineTo(1.5, 1.7); x.lineTo(.5, 1); x.lineTo(-.5, 1.7); x.lineTo(-1.5, 1); x.closePath(); x.fillStyle = "#8a5bb0"; x.fill(); } x.restore();
}
const JJ = { k:null, p:[[],[]] };
function catatJejak(b) { if (b.j) { JJ.k = b.k; JJ.p = b.j; return; } if (JJ.k !== b.k) { JJ.k = b.k; JJ.p = [[],[]]; } b.b.forEach((q, i) => { const J = JJ.p[i], l = J[J.length-1]; if (q[3] && !b.h && (!l || l[0] !== q[0] || l[1] !== q[1])) J.push([q[0], q[1], b.w]); }); }

/* ===== PANGGUNG GAME AKSI ===== */
const sentuh = matchMedia("(pointer:coarse)").matches || innerWidth <= 860;
function arenaAksi(el, g, o = {}) {
  el.innerHTML = ""; if (g === "zombi" || o.judul) { const a = elemen("div", "", "atasB"); a.append(elemen("b", o.judul || "Gelombang " + state.d.gel + " dari " + state.d.maks), elemen("span", "", "sisaZ")); el.append(a); }
  const c = layarAksi(el, 100, 110, sentuh ? "sentuhA" : ""), letak = e => { const r = c.getBoundingClientRect(); if (T3.aktif && T3.adegan && T3.adegan.dasar) { const p = titikTanah(e, c, 4); if (p) { tikus.x = p[0]; tikus.y = p[1]; } return; } tikus.x = (e.clientX-r.left)/r.width*100; tikus.y = (e.clientY-r.top)/r.height*110; };
  if (g !== "jejak") { c.onpointermove = e => { if (e.pointerType === "mouse") { tikus.ada = true; letak(e); } }; c.onpointerdown = e => { if (e.pointerType !== "mouse") return; e.preventDefault(); c.setPointerCapture(e.pointerId); tikus.ada = true; letak(e); tikus.tekan = true; }; c.onpointerup = c.onpointercancel = () => tikus.tekan = false; }
  if (sentuh) { const p = elemen("div", "", "padA pad-" + g); if (g === "jejak") [[-1,"Belok kiri",-90],[1,"Belok kanan",90]].forEach(([v, n, r]) => { const b = tombol("", "belokA", () => {}); b.innerHTML = panahSvg(r); b.setAttribute("aria-label", n); b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); tuas.belok = v; }; b.onpointerup = b.onpointercancel = () => { if (tuas.belok === v) tuas.belok = 0; }; p.append(b); }); else for (const [n, l] of o.pad || (g === "tank" ? [["kiri","Jalan"],["kanan","Tembak"]] : [["kiri","Jalan"]])) p.append(buatTuas(n, l)); el.append(p); }
  else el.append(elemen("p", o.cara || g === "tank" && "Jalan: WASD atau panah. Arahkan pakai mouse, klik atau spasi buat nembak." || (g === "zombi" ? "Jalan: WASD atau panah. Nembaknya otomatis, tahan klik kalau mau bidik sendiri." : "Belok: panah kiri dan kanan, atau A dan D."), "nomor caraA"));
}
const PENJELASAN = {
  tank:["Duel Tank", "Peluru memantul sekali, jadi bisa nembak dari balik tembok. Tiga kali kena, meledak. Ambil bulatan yang muncul buat tambah nyawa, perisai, tembakan tiga, atau kebut. Yang duluan dapat 5 poin menang."],
  zombi:["Serbuan Zombi", "Bertahan berdua selama 10 gelombang. Tiap selesai gelombang, pilih satu kemampuan baru. Kalau temanmu jatuh, berdiri di dekatnya buat bangunin. Gelombang 5 dan 10 ada bosnya."],
  jejak:["Balap Jejak", "Kalian jalan terus dan ninggalin garis. Nabrak garis atau tepi, kalah. Sesekali garisnya putus, itu celah buat lolos. Yang duluan dapat 5 poin menang."]
};
function layarSiap(el, d, g, jk = "Kalian tumbang di gelombang " + d.gel, tk = "Kemampuan kalian tetap ada. Coba lagi dari gelombang ini, jangan jauh-jauhan.") { const [j, t] = PENJELASAN[g]; el.append(elemen("h2", d.fase === "kalah" ? jk : j), elemen("p", d.fase === "kalah" ? tk : t, "vonisP"), tombolSiap(d, {tipe:"siap"}, d.fase === "kalah" ? "Coba lagi" : "Siap")); }
const kecilAksi = (d, i) => d.fase === "main" ? "Lagi main" : d.usai ? "Selesai" : d.siap[i] ? "Siap" : "Belum siap";
for (const g of ["tank","jejak"]) PANGGUNG[g] = {
  aktif:(d, i) => d.fase === "main" || !d.siap[i], nilai:(d, i) => [d.skor[i] + "/5", "poin"], kecil:kecilAksi,
  kabar:d => d.usai ? kabarUsai(d) : d.fase === "siap" ? ["Adu ketangkasan", kabarSiap(d)] : d.jeda ? [d.juara === null ? "Seri, dua-duanya kena!" : d.juara === saya ? "Poin buat kamu!" : "Poin buat " + state.nama[d.juara], "Ronde berikutnya sebentar lagi."] : ["Ronde " + d.ronde, g === "tank" ? "Hati-hati pelurumu sendiri, bisa mantul balik." : "Potong jalannya, tapi jangan kejebak sendiri."],
  gambar(el, d) { if (!berubah(el, [d.fase, d.usai, d.fase === "main" ? 0 : d.siap])) return; tuas.kiri = tuas.kanan = null; tuas.belok = 0; tikus.tekan = false; if (d.fase === "main") { MASUK.a = null; return arenaAksi(el, g); } el.innerHTML = ""; if (d.usai) { el.append(elemen("strong", d.skor[saya] + " : " + d.skor[1-saya], "persen"), elemen("p", d.menang === saya ? "Dia minta rematch tuh." : "Balas dendam boleh, kok.", "vonis")); return; } layarSiap(el, d, g); }
};
const KARTUZ = {
  tajam:["Peluru tajam","Luka tembakan naik 35%","M6 22L20 8M14 7H21V14"], kilat:["Tangan kilat","Nembak 28% lebih cepat","M16 3L6 16H13L11 25L22 11H15Z"], dobel:["Laras tambahan","Tambah satu peluru sekali tembak","M6 20V8M14 20V5M22 20V8"], tembus:["Tembus badan","Peluru menembus satu zombi lagi","M3 14H25M19 8L25 14L19 20M10 7V21"], sepatu:["Sepatu lari","Jalan 14% lebih cepat","M5 8V20H24Q24 15 17 14L13 8Z"],
  badan:["Badan baja","Nyawa maksimal tambah 35","M14 24Q-2 13 6 6Q11 3 14 9Q17 3 22 6Q30 13 14 24Z"], sedot:["Haus darah","Tiap zombi mati, nyawa pulih","M14 3Q23 14 21 19Q19 25 14 25T7 19Q5 14 14 3Z"], ledak:["Peluru meledak","Kena satu, sekitarnya ikut luka","M14 2L17 10L25 8L20 14L25 20L17 18L14 26L11 18L3 20L8 14L3 8L11 10Z"], bola:["Bola pelindung","Bola berputar yang menghantam zombi","M14 10A4 4 0 1 0 14.1 10M4 14A10 10 0 0 1 14 4M24 14A10 10 0 0 1 14 24"], medis:["Tangan medis","Bangunin teman dua kali lebih cepat","M11 4H17V11H24V17H17V24H11V17H4V11H11Z"]
};
PANGGUNG.zombi = {
  aktif:(d, i) => d.fase === "main" || (d.fase === "pilih" ? !d.sudah[i] : !d.siap[i]), nilai:(d, i) => [d.bunuh[i], "zombi"], kecil:(d, i) => d.fase === "pilih" ? d.sudah[i] ? "Sudah pilih" : "Lagi milih" : kecilAksi(d, i),
  kabar:d => d.usai ? ["Kalian selamat!", "Sepuluh gelombang, nggak ada yang ditinggal."] : d.fase === "pilih" ? ["Gelombang " + d.gel + " lewat!", d.pilihan ? "Pilih satu kemampuan." : "Menunggu " + state.nama[1-saya] + " memilih."] : d.fase === "main" ? ["Bertahan!", d.gel%5 ? "Kalau dia jatuh, berdiri di dekatnya." : "Ada bosnya. Hindari peluru ungunya."] : [d.fase === "kalah" ? "Tumbang" : "Siap-siap", kabarSiap(d)],
  gambar(el, d) {
    if (!berubah(el, [d.fase, d.usai, d.gel, d.fase === "main" ? d.ulang : d.siap, d.pilihan])) return; tuas.kiri = null; tikus.tekan = false; if (d.fase === "main") return arenaAksi(el, "zombi"); el.innerHTML = "";
    const punya = () => { const p = elemen("p", "", "punyaZ"); d.punya[saya].forEach(k => p.append(elemen("span", KARTUZ[k][0]))); return p; };
    if (d.usai) { el.append(elemen("strong", d.bunuh[0]+d.bunuh[1], "persen"), elemen("p", "zombi tumbang" + (d.ulang ? ", kalian sempat jatuh " + d.ulang + " kali." : ", tanpa sekali pun kalah."), "vonis"), punya()); return; }
    if (d.fase === "pilih") { if (d.pilihan) { BUNYI.tangga(); el.append(elemen("h2", "Pilih kemampuan")); const g = elemen("div", "", "kartuZ"); d.pilihan.forEach((k, n) => { const [j, t, s] = KARTUZ[k], b = tombol("", "", () => { g.querySelectorAll("button").forEach(q => q.disabled = true); BUNYI.jawab(); kirimAksi({tipe:"pilih", k:n, gel:d.gel}); }); b.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="${s}" ${garisS}/></svg>`; b.append(elemen("b", j), elemen("span", t)); g.append(b); }); el.append(g); } else el.append(elemen("h2", "Menunggu dia memilih")); if (d.punya[saya].length) el.append(punya()); return; }
    if (d.fase === "kalah" && !d.siap[0] && !d.siap[1]) BUNYI.kalah(); layarSiap(el, d, "zombi");
  }
};

/* ===== PERANG MERIAM ===== */
const BM = { s:null, k:.65, w:0, kunci:null }; let meriamSibuk = false;
function lukisMeriam(c, t, x0, hp, peluru, dt) {
  if (meriam3(c, t, x0, hp, peluru, dt)) return;
  const x = siapkanKanvas(c), d = state.d; x.fillStyle = "#b9dfe3"; x.fillRect(0, 0, 120, 90); bul(x, 100, 14, 7, "#f5c13d"); x.fillStyle = "#a3cfd6"; x.beginPath(); x.moveTo(0, 90); for (let i = 0; i <= 120; i += 4) x.lineTo(i, 50+Math.sin(i*.06+1)*7+Math.sin(i*.15)*2); x.lineTo(120, 90); x.fill(); x.fillStyle = "#fffaf0"; const g = performance.now()/1000*d.angin*.25; for (const [a, b, r] of [[20,14,4],[62,9,3],[88,24,3.4]]) { const q = ((a+g)%140+140)%140-10; for (const [u, v, s] of [[-1,.2,.8],[0,-.2,1],[1,.2,.75]]) { x.beginPath(); x.arc(q+u*r*1.1, b+v*r, r*s, 0, 6.29); x.fill(); } }
  x.beginPath(); x.moveTo(-2, 92); t.forEach((y, i) => x.lineTo(i, y)); x.lineTo(122, 92); x.closePath(); x.fillStyle = "#8d5a3b"; x.fill(); x.beginPath(); t.forEach((y, i) => i ? x.lineTo(i, y+.7) : x.moveTo(i, y+.7)); x.strokeStyle = "#3f9a6b"; x.lineWidth = 2.6; x.stroke(); x.beginPath(); t.forEach((y, i) => i ? x.lineTo(i, y-.4) : x.moveTo(i, y-.4)); x.strokeStyle = tinta; x.lineWidth = .5; x.stroke();
  [0,1].forEach(i => { if (!hp[i]) return; const a = x0[i], b = MERIAM.tanahDi(t, a)-1.6, s = i === saya && BM.s !== null ? BM.s : d.akhir && d.akhir.pemain === i ? d.akhir.s : i ? 2.3 : .85; x.save(); x.translate(a, b-1); x.rotate(-s); kot(x, 0, -1, 5.4, 2, .6, "#fffaf0", .5); x.restore(); kot(x, a-3.6, b-1, 7.2, 3, 1.3, PION[i], .55); bul(x, a, b-1.2, 2, PION[i], .55); for (const q of [-2.2,0,2.2]) bul(x, a+q, b+1.7, .75, tinta); kot(x, a-5, b-9, 10, 1.6, .7, tinta); kot(x, a-5, b-9, 10*hp[i]/100, 1.6, .7, hp[i] > 35 ? "#3f9a6b" : "#dd4b39"); });
  if (!peluru && d.fase === "main" && d.giliran === saya && BM.s !== null) { const a = x0[saya], b = MERIAM.tanahDi(t, a)-1.6, J = MERIAM.lintasan(t.map(() => 999), a, b, BM.s, BM.k, 0, []).jalur; for (let i = 1; i < 13; i += 1.5) { const p = J[Math.floor(i)]; if (p) bul(x, p[0], p[1], .75-i*.03, "#dd4b39"); } }
  if (peluru) for (const p of peluru) bul(x, p[0], p[1], 1.2, tinta); gambarSerpih(x, dt, 40);
}
function putaranMeriam(w) { requestAnimationFrame(putaranMeriam); const dt = Math.min(.05, (w-(putaranMeriam.w || w))/1000); putaranMeriam.w = w; if (!state || state.game !== "meriam" || meriamSibuk) return; const c = $("panggung").querySelector(".layarA canvas"); if (c && c.lama) lukisMeriam(c, c.lama.tanah, c.lama.x, c.lama.hp, null, dt); }
addEventListener("DOMContentLoaded", () => requestAnimationFrame(putaranMeriam));
PANGGUNG.meriam = {
  aktif:(d, i) => d.fase === "main" && d.giliran === i, nilai:(d, i) => [d.skor[i] + "/2", "ronde"], kecil:(d, i) => "Nyawa " + d.hp[i],
  kabar(d) { if (d.usai) return kabarUsai(d); if (d.fase === "buka") return [d.juara === null ? "Seri, dua-duanya hancur!" : d.juara === saya ? "Ronde ini punyamu!" : state.nama[d.juara] + " menang ronde ini", "Yang duluan menang 2 ronde jadi juara."]; const a = d.akhir, s = a && namaku(a.pemain), l = a ? a.luka[1-a.pemain] : 0; return [d.giliran === saya ? "Giliran kamu nembak" : "Giliran " + state.nama[d.giliran], !a ? "Tarik di layar buat atur sudut dan tenaga." : a.luka[a.pemain] ? s + " kena ledakan sendiri." : l ? s + " kena telak, nyawa lawan berkurang " + l + "." : s + " meleset."]; },
  gambar(el, d) {
    if (meriamSibuk) return true; let c = el.querySelector(".layarA canvas"); const kunci = window.kodeRoom + d.ronde + d.mulai;
    if (!c) { el.innerHTML = ""; c = layarAksi(el, 120, 90, "meriamA"); el.append(elemen("div", "", "bawahM")); const atur = e => { const r = c.getBoundingClientRect(), p3 = T3.aktif && T3.adegan && titikTanah(e, c, 0, true), x = (p3 ? p3[0] : (e.clientX-r.left)/r.width*120)-state.d.x[saya], y = MERIAM.tanahDi(state.d.tanah, state.d.x[saya])-2.6-(p3 ? 90-p3[1] : (e.clientY-r.top)/r.height*90); BM.s = Math.max(-.2, Math.min(3.34, Math.atan2(y, x) < -1.6 ? 3.34 : Math.atan2(y, x))); BM.k = Math.max(.1, Math.min(1, Math.hypot(x, y)/60)); PANGGUNG.meriam.angka(el); }, boleh = () => state.d.fase === "main" && state.d.giliran === saya && !meriamSibuk; c.onpointerdown = e => { if (!boleh()) return; e.preventDefault(); c.setPointerCapture(e.pointerId); atur(e); }; c.onpointermove = e => { if (c.hasPointerCapture(e.pointerId) && boleh()) atur(e); }; }
    if (BM.kunci !== kunci) { BM.kunci = kunci; BM.s = saya ? 2.3 : .85; BM.k = .65; BM.w = 0; }
    const L = c.lama, a = d.akhir; if (L && a && d.n > L.n && L.ronde === d.ronde) {
      meriamSibuk = true; BUNYI.ledak(); el.querySelectorAll(".bawahM button").forEach(b => b.disabled = true); const n = Math.max(...a.jalur.map(j => j.length)); let w = performance.now(); const f = t => { const k = t*(n-1), kini = performance.now(), dt = Math.min(.05, (kini-w)/1000); w = kini; lukisMeriam(c, L.tanah, L.x, L.hp, a.jalur.map(j => { const i = Math.min(j.length-1, Math.floor(k)), q = j[Math.min(j.length-1, i+1)], r = Math.min(1, k-i); return [lrp(j[i][0], q[0], r), lrp(j[i][1], q[1], r)]; }), dt); };
      gerak(n/30*1000*.72, f).then(async () => { a.ledak.forEach((l, i) => { if (!l) return; setTimeout(() => BUNYI.ledak(), i*110); pecah(l[0], l[1], ["#dd4b39","#f5c13d","#8d5a3b","#22283a"], 16+l[2]*2, 26+l[2]*3); }); if (!a.ledak.some(l => l)) BUNYI.cebur(); if (a.luka.some(l => l)) getar(120); c.lama = { tanah:d.tanah, x:d.x, hp:d.hp, n:d.n, ronde:d.ronde }; meriamSibuk = false; await jeda(document.hidden ? 0 : 750); }).catch(e => { console.error(e); meriamSibuk = false; }).then(() => gambar()); return true;
    }
    c.lama = { tanah:d.tanah, x:d.x, hp:d.hp, n:d.n, ronde:d.ronde }; if (!berubah(el, [d.n, d.fase, d.usai])) return; const b = el.querySelector(".bawahM"); b.innerHTML = "";
    const ang = elemen("p", "", "anginM"); ang.append(elemen("span", d.angin ? "Angin " + Math.abs(d.angin) + (d.angin > 0 ? " ke kanan" : " ke kiri") : "Tidak ada angin")); if (d.angin) { const s = elemen("i", ""); s.innerHTML = panahSvg(d.angin > 0 ? 90 : -90); d.angin > 0 ? ang.append(s) : ang.prepend(s); } b.append(ang);
    if (d.fase === "buka") { const k = elemen("div", "", "kaki tengahP"); k.append(lanjutkan("Ronde berikutnya", {tipe:"lanjut", n:d.n})); b.append(k); return; } if (d.usai || d.giliran !== saya) return; BUNYI.giliran(); if (d.isi[BM.w] < 1) BM.w = 0;
    const putarM = (nama, kelas, f) => { const p = elemen("div", "", "stepD"), k = tombol("-", "", () => { f(-1); PANGGUNG.meriam.angka(el); }), t = tombol("+", "", () => { f(1); PANGGUNG.meriam.angka(el); }); k.setAttribute("aria-label", "Kurangi " + nama); t.setAttribute("aria-label", "Tambah " + nama); p.append(elemen("span", nama), k, elemen("b", "", kelas), t); return p; }, at = elemen("div", "", "aturM"); at.append(putarM("Sudut", "sudutM", v => BM.s = Math.max(-.2, Math.min(3.34, BM.s+v*(saya ? -1 : 1)*Math.PI/180))), putarM("Tenaga", "tenagaM", v => BM.k = Math.max(.1, Math.min(1, BM.k+v*.01)))); b.append(at);
    const sj = elemen("div", "", "senjataM"); MERIAM.SENJATA.forEach((s, i) => { const q = tombol(s.n, "", () => { BM.w = i; BUNYI.langkah(i); sj.querySelectorAll("button").forEach((z, n) => z.setAttribute("aria-pressed", n === i)); }); if (s.isi < 99) q.append(elemen("small", "sisa " + d.isi[i])); q.disabled = d.isi[i] < 1; q.setAttribute("aria-pressed", i === BM.w); sj.append(q); }); b.append(sj);
    const k = elemen("div", "", "kaki"), g = elemen("div", "", "geserM"); [[-1,"Geser kiri",-90],[1,"Geser kanan",90]].forEach(([v, n, r]) => { const q = tombol("", "", () => { q.disabled = true; kirimAksi({tipe:"geser", g:v, n:state.d.n}); setTimeout(() => q.disabled = !state.d.bensin, 400); }); q.innerHTML = panahSvg(r); q.setAttribute("aria-label", n); q.disabled = !d.bensin; g.append(q); }); g.append(elemen("span", "Bensin " + d.bensin)); k.append(g, tombol("Tembak!", "utama", e => { e.currentTarget.disabled = true; kirimAksi({tipe:"tembak", s:BM.s, k:BM.k, w:BM.w, n:d.n}); })); b.append(k); PANGGUNG.meriam.angka(el);
  },
  angka(el) { const a = el.querySelector(".sudutM"), b = el.querySelector(".tenagaM"); if (!a) return; const s = Math.round(BM.s*180/Math.PI); a.textContent = (saya ? 180-s : s) + "°"; b.textContent = Math.round(BM.k*100); }
};
