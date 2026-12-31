/* ===== DAFTAR GAME PANJANG ===== */
const garisT = 'stroke="#22283a" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"';
Object.assign(DAFTAR, {
  juragan:{ nama:"Juragan", ket:"Beli kota, tarik sewa, 20 putaran", latar:"#f8d873", seni:() => `<path d="M10 40V22L21 12L32 22V40Z" fill="#dd4b39" ${garisT}/><path d="M18 40V30H24V40Z" fill="#fffaf0" ${garisT}/><path d="M34 40V9H52V40Z" fill="#fffaf0" ${garisT}/>${[14,21,28].map(y => `<path d="M38 ${y}H41M45 ${y}H48" ${garisT}/>`).join("")}${bulatan(64,34,7,"#e8832a")}${bulatan(64,25,7,"#f5c13d")}` },
  kapal:{ nama:"Kapal Perang", ket:"Sembunyikan armada, tenggelamkan lawan", latar:"#8fc3dc", seni:() => `<path d="M12 27H68L60 38H20Z" fill="#dd4b39" ${garisT}/><path d="M26 27V18H46V27Z" fill="#fffaf0" ${garisT}/><path d="M33 18V9H40V18M46 22H58" fill="none" ${garisT}/><path d="M4 41Q10 37 16 41T28 41T40 41T52 41T64 41T76 41" fill="none" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round"/>` },
  dam:{ nama:"Dam", ket:"Lompati biji lawan sampai habis", latar:"#f3a48d", seni:() => [0,1,2].map(b => [0,1,2,3,4].map(k => `<rect x="${17.5+k*9}" y="${9+b*9.5}" width="9" height="9.5" fill="${(b+k)%2 ? "#1d3557" : "#fbf4e2"}"/>`).join("")).join("") + `<rect x="17.5" y="9" width="45" height="28.5" fill="none" ${garisT}/>` + bulatan(31,13.7,3.4,"#e8832a") + bulatan(40,23.2,3.4,"#2463c9") + bulatan(58,23.2,3.4,"#e8832a") + bulatan(49,32.7,3.4,"#2463c9") },
  balik:{ nama:"Balik Keping", ket:"Jepit lawan, balik warnanya", latar:"#a9d6bd", seni:() => `<rect x="9" y="8" width="62" height="30" rx="4" fill="#2d7a52" ${garisT}/>` + ["#2463c9","#e8832a","#e8832a","#2463c9"].map((w, i) => bulatan(18+i*14.6,23,5.8,w)).join("") + `<path d="M27 12Q40 3 53 12" fill="none" ${garisT}/><path d="M50 8L53 12L48 13" fill="none" ${garisT}/>` },
  obrolan:{ nama:"Obrolan Dalam", ket:"210 pertanyaan, ada soal uang", latar:"#d9b8e0", seni:() => `<path d="M17 38V20H45V38Q45 41 42 41H20Q17 41 17 38Z" fill="#fffaf0" ${garisT}/><path d="M45 24H52Q56 24 56 29T52 34H45" fill="none" ${garisT}/><path d="M25 15Q22 11 25 8T25 3M36 15Q33 11 36 8T36 3" fill="none" ${garisT}/>${hati(31,30,.9,"#dd4b39")}` }
});
DAFTAR.teka = { nama:"Teka-Teki Kita", ket:"Nebak kata, bisa bikin sendiri", latar:"#b9dfe3", seni:() => `${[[24,13,"#dd4b39"],[40,9,"#f5c13d"],[56,13,"#2d7a52"]].map(([x, y, w]) => `<path d="M${x} ${y+8}Q${40+(x-40)*.5} 25 ${40+(x-40)*.35} 29" fill="none" stroke="#22283a" stroke-width="1"/><ellipse cx="${x}" cy="${y}" rx="7" ry="8" fill="${w}" ${garisT}/>`).join("")}${["K","","T","A"].map((h, i) => `<rect x="${15+i*13}" y="29" width="11.500" height="13" rx="2.500" fill="${h ? "#fffaf0" : "#f5c13d"}" ${garisT}/><text x="${20.7+i*13}" y="39" text-anchor="middle" font-family="Grandstander" font-weight="800" font-size="9" fill="#22283a">${h || "?"}</text>`).join("")}` };
DAFTAR.boling = { nama:"Boling Berdua", ket:"18 lantai aneh, 3 bola spesial", latar:"#8fcfb9", seni:() => `<path d="M20 46L33 9H47L60 46Z" fill="#e5b877" ${garisT}/><path d="M36.500 9L31 46M43.500 9L49 46" stroke="#c99550" stroke-width="1"/>${[[34,14,.8],[46,14,.8],[40,17,1]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2.600 0Q-4.200-5-1.700-9Q-2.800-13.500 0-13.500T1.700-9Q4.200-5 2.600 0Z" fill="#fffaf0" ${garisT}/><path d="M-1.700-8H1.700" stroke="#dd4b39" stroke-width="1.700"/></g>`).join("")}${bulatan(43, 34, 7.5, "#2463c9")}<path d="M41 31V31.100M44.500 30V30.100M44 33.500V33.600" stroke="#22283a" stroke-width="2.200" stroke-linecap="round"/>` };
const KELOMPOK = [["Aksi satu tim", ["tali","dapur","zombi","pesawat","maling","benteng"]], ["Aksi lawan-lawanan", ["boling","mahkota","cat","balap","bola","pulau","tank","jejak","meriam"]], ["Main lama", ["ular","juragan","warna","golf","kapal","dam","balik","bohong"]], ["Satu tim", ["teka","kabur","sandi","warung","bom","pikiran","obrolan","gambar","kompak"]], ["Main cepat", ["cepat","kata","suit","empat","kartu"]]];

/* ===== PAPAN 8x8 (dam & balik keping) ===== */
const putarSel = s => saya ? 63-s : s;             // biji sendiri selalu di bawah
function papan8(el, kelas, klik) {
  const p = elemen("div", "", "papan8 " + kelas);
  for (let x = 0; x < 64; x++) { const s = putarSel(x), b = tombol("", ((x>>3)+x%8)%2 ? "gelap" : "", () => klik(s)); b.dataset.s = s; p.append(b); }
  el.append(p);
}
const selKe = (el, s) => el.querySelector(`[data-s="${s}"]`);
const letakSel = (el, s) => { const r = selKe(el, s).getBoundingClientRect(); return [r.left, r.top]; };

let damPilih = -1;
PANGGUNG.dam = {
  aktif:(d, i) => d.giliran === i, nilai:(d, i) => [d.sisa[i], "biji"],
  kabar:d => kabarGiliran(d, d.giliran !== saya ? "Tunggu langkahnya." : d.lanjut >= 0 ? "Masih bisa makan, lanjutkan!" : d.boleh[0] && d.boleh[0].m >= 0 ? "Wajib makan." : "Pilih biji, lalu kotak tujuannya."),
  gambar(el, d) {
    if (!el.firstChild) { papan8(el, "dam", s => { const x = state.d; if (x.usai || x.giliran !== saya || el.dataset.kirim === String(x.n)) return;
      if (x.boleh.some(l => l.d === s)) { damPilih = s; BUNYI.langkah(1); PANGGUNG.dam.tanda(el, x); }
      else if (x.boleh.some(l => l.d === damPilih && l.k === s)) { el.dataset.kirim = x.n; kirimAksi({tipe:"jalan", d:damPilih, k:s, n:x.n}); } }); }
    if (!berubah(el, d.n + "/" + d.giliran + d.usai)) return;
    const lalu = +el.dataset.n; el.dataset.n = d.n; damPilih = d.lanjut >= 0 && d.giliran === saya ? d.lanjut : -1;
    d.papan.forEach((v, s) => { selKe(el, s).innerHTML = v < 0 ? "" : `<i class="biji${v > 1 ? " raja" : ""}" style="--w:${PION[v%2]}"></i>`; });
    if (lalu + 1 === d.n && d.akhir) { const i = selKe(el, d.akhir.k).firstChild, [x, y] = letakSel(el, d.akhir.d), [p, q] = letakSel(el, d.akhir.k); if (i && !tenang) i.animate([{transform:`translate(${x-p}px,${y-q}px)`},{transform:"scale(1.12)",offset:.85},{transform:"none"}], {duration:330, easing:"cubic-bezier(.3,.7,.3,1)"}); setTimeout(() => d.akhir.m >= 0 ? BUNYI.jawab() : BUNYI.keping(), 250); }
    PANGGUNG.dam.tanda(el, d);
  },
  tanda(el, d) { el.querySelectorAll(".papan8 button").forEach(b => { const s = +b.dataset.s; b.classList.toggle("bisa", d.boleh.some(l => l.d === s)); b.classList.toggle("pilih", s === damPilih); b.classList.toggle("tuju", d.boleh.some(l => l.d === damPilih && l.k === s)); b.classList.toggle("bekas", !!d.akhir && s === d.akhir.d); b.setAttribute("aria-label", "Kotak " + (s+1) + (d.papan[s] < 0 ? "" : ", biji " + namaku(d.papan[s]%2))); }); }
};
PANGGUNG.balik = {
  aktif:(d, i) => d.giliran === i, nilai:(d, i) => [d.papan.filter(v => v === i).length, "keping"],
  kabar:d => kabarGiliran(d, d.lewat !== null ? namaku(d.lewat) + " tidak punya langkah, giliran dilewati." : d.giliran === saya ? "Taruh di titik yang ditandai. Sudut paling berharga." : "Tunggu langkahnya."),
  gambar(el, d) {
    if (!el.firstChild) papan8(el, "balik", s => { const x = state.d; if (!x.boleh.includes(s) || el.dataset.kirim === String(x.n)) return; el.dataset.kirim = x.n; kirimAksi({tipe:"taruh", s, n:x.n}); });
    if (!berubah(el, d.n + "/" + d.giliran + d.usai)) return;
    const baru = +el.dataset.n + 1 === d.n && d.akhir; el.dataset.n = d.n;
    d.papan.forEach((v, s) => { const b = selKe(el, s), n = baru ? d.akhir.b.indexOf(s) : -1; b.className = d.boleh.includes(s) ? "tuju" : d.akhir && d.akhir.s === s ? "bekas" : "";
      b.innerHTML = v < 0 ? "" : `<i class="biji${n >= 0 ? " balikkan" : baru && s === d.akhir.s ? " taruh" : ""}" style="--w:${PION[v]};--l:${PION[1-v]};animation-delay:${n >= 0 ? .12+n*.05 : 0}s"></i>`; b.setAttribute("aria-label", "Kotak " + (s+1) + (v < 0 ? "" : ", keping " + namaku(v))); });
    if (baru) { BUNYI.keping(); d.akhir.b.slice(0, 8).forEach((_, n) => setTimeout(() => BUNYI.langkah(n), 170+n*50)); }
  }
};

/* ===== KAPAL PERANG ===== */
const UKURAN = [4,3,3,2,2], armada = { kunci:null, k:[] };
const selK = (k, n) => Array.from({length:UKURAN[n]}, (_, s) => k.t ? (k.b+s)*8+k.k : k.b*8+k.k+s);
const muat = (k, n) => k.b >= 0 && k.k >= 0 && (k.t ? k.b : k.k) + UKURAN[n] <= 8 && k.b < 8 && k.k < 8;
const bentrok = (a, n) => { const s = selK(a[n], n); return a.some((k, m) => m !== n && selK(k, m).some(x => s.includes(x))); };
function acakArmada() { for (;;) { const a = UKURAN.map((u, n) => { const t = Math.random() < .5, x = Math.random()*(9-u)|0, y = Math.random()*8|0; return t ? {b:x, k:y, t:1} : {b:y, k:x, t:0}; }); if (!a.some((_, n) => bentrok(a, n))) return a; } }
const badanKapal = (s, kelas = "") => { const t = s.length > 1 && s[1]-s[0] === 8, u = s.length; return `<div class="badan ${t ? "tegak" : ""} ${kelas}" style="--u:${u};left:${s[0]%8*12.5}%;top:${(s[0]>>3)*12.5}%;width:${t ? 12.5 : u*12.5}%;height:${t ? u*12.5 : 12.5}%"><i></i></div>`; };
function laut(judul, klik) { const x = elemen("div", "", "lautan"), g = elemen("div", "", "laut"); for (let s = 0; s < 64; s++) { const b = tombol("", "", () => klik && klik(s)); b.setAttribute("aria-label", "ABCDEFGH"[s%8] + ((s>>3)+1)); if (!klik) b.tabIndex = -1; g.append(b); } g.append(elemen("div", "", "armada")); x.append(elemen("h3", judul), g); return x; }
PANGGUNG.kapal = {
  aktif:(d, i) => d.fase === "susun" ? !d.siap[i] : d.giliran === i, nilai:(d, i) => [d.sisa[i], "kapal"],
  kabar(d) {
    if (d.usai) return kabarUsai(d);
    if (d.fase === "susun") return d.siap[saya] ? ["Menunggu " + state.nama[1-saya], "Dia masih menyusun armada."] : ["Susun armadamu", d.siap[1-saya] ? state.nama[1-saya] + " sudah siap." : "Geser kapal untuk memindahkan, ketuk untuk memutar."];
    const a = d.akhir, aku = a && a.pemain === saya;
    return [d.giliran === saya ? "Giliran kamu menembak" : "Giliran " + state.nama[d.giliran], !a ? "Kena berarti boleh tembak lagi." : a.karam ? (aku ? "Kapalnya tenggelam! Tembak lagi." : "Kapalmu tenggelam!") : a.kena ? (aku ? "Kena! Tembak lagi." : "Kapalmu kena!") : (aku ? "Meleset." : "Tembakannya meleset.")];
  },
  gambar(el, d) {
    if (d.fase === "susun") {
      if (!berubah(el, "susun" + d.siap[saya])) return;
      el.innerHTML = ""; const x = laut("Lautmu"); el.append(x); const g = x.querySelector(".laut"), a = x.querySelector(".armada");
      if (d.siap[saya]) { a.innerHTML = d.kapalku.map(s => badanKapal(s)).join(""); return; }
      if (armada.kunci !== window.kodeRoom + d.n || !armada.k.length) { armada.kunci = window.kodeRoom + d.n; armada.k = acakArmada(); }
      const lukis = (n = -1, salah) => a.innerHTML = armada.k.map((k, m) => badanKapal(selK(k, m), m === n ? (salah ? "angkat salah" : "angkat") : "")).join(""); lukis(); g.classList.add("atur");
      let seret = null; const sel = e => { const r = g.getBoundingClientRect(); return [Math.floor((e.clientY-r.top)/r.height*8), Math.floor((e.clientX-r.left)/r.width*8)]; };
      g.onpointerdown = e => { const [b, k] = sel(e), n = armada.k.findIndex((q, m) => selK(q, m).includes(b*8+k)); if (n < 0) return; e.preventDefault(); g.setPointerCapture(e.pointerId); seret = { n, b, k, asal:{...armada.k[n]}, geser:false }; lukis(n); };
      g.onpointermove = e => { if (!seret) return; const [b, k] = sel(e), u = UKURAN[seret.n], o = seret.asal, jepit = (v, m) => Math.max(0, Math.min(m, v)), q = { t:o.t, b:jepit(o.b+b-seret.b, o.t ? 8-u : 7), k:jepit(o.k+k-seret.k, o.t ? 7 : 8-u) }; if (b !== seret.b || k !== seret.k) seret.geser = true; armada.k[seret.n] = q; lukis(seret.n, bentrok(armada.k, seret.n)); };
      g.onpointerup = g.onpointercancel = () => { if (!seret) return; const { n, asal, geser } = seret; seret = null;
        if (!geser) { const u = UKURAN[n], q = { t:asal.t ? 0 : 1, b:asal.t ? asal.b : Math.min(asal.b, 8-u), k:asal.t ? Math.min(asal.k, 8-u) : asal.k }; armada.k[n] = q; }
        if (bentrok(armada.k, n)) { armada.k[n] = asal; BUNYI.beda(); } else BUNYI.keping(); lukis(); };
      const kaki = elemen("div", "", "kaki"); kaki.append(tombol("Acak ulang", "kedua", () => { armada.k = acakArmada(); lukis(); BUNYI.kartu(); }), tombol("Siap", "utama", e => { e.target.disabled = true; kirimAksi({tipe:"susun", kapal:armada.k}); })); el.append(kaki); return;
    }
    if (el.dataset.tahap !== "perang" || !el.querySelector(".medan")) { el.innerHTML = ""; el.dataset.tahap = "perang"; const m = elemen("div", "", "medan"); m.append(laut("Laut " + state.nama[1-saya], s => { const x = state.d; if (x.usai || x.giliran !== saya || x.keluar.some(q => q[0] === s) || el.dataset.kirim === String(x.n)) return; el.dataset.kirim = x.n; m.querySelectorAll(".laut button")[s].classList.add("bidik"); kirimAksi({tipe:"tembak", s, n:x.n}); }), laut("Lautmu")); el.append(m); armada.k = []; el.dataset.n = d.n; }
    if (!berubah(el, "perang" + d.n + d.usai + d.giliran)) return;
    const [l, k] = el.querySelectorAll(".laut"), baru = +el.dataset.n + 1 === d.n; el.dataset.n = d.n;
    l.classList.toggle("bisa", d.giliran === saya && !d.usai);
    for (const [g, t, x] of [[l, d.keluar, saya], [k, d.masuk, 1-saya]]) { const b = g.querySelectorAll("button"); b.forEach(q => q.className = ""); t.forEach(([s, kena]) => b[s].className = (kena ? "kena" : "luput") + (d.akhir && d.akhir.s === s && d.akhir.pemain === x ? " baru" : "")); }
    l.querySelector(".armada").innerHTML = (d.kapalmu || d.karam).map(s => badanKapal(s, d.karam.some(q => q[0] === s[0]) ? "karam" : "")).join("");
    k.querySelector(".armada").innerHTML = d.kapalku.map(s => badanKapal(s, d.karamku.some(q => q[0] === s[0]) ? "karam" : "")).join("");
    if (baru && d.akhir) setTimeout(() => { if (d.akhir.karam) { BUNYI.ledak(); setTimeout(() => BUNYI.beda(), 350); getar([60,40,120]); } else if (d.akhir.kena) BUNYI.ledak(); else BUNYI.cebur(); }, tenang ? 0 : 390);
  }
};

/* ===== JURAGAN ===== */
const letakPetak = i => i <= 6 ? [0, i] : i <= 12 ? [i-6, 6] : i <= 18 ? [6, 18-i] : [24-i, 0];
const mukaDadu = n => `<svg viewBox="0 0 30 30" aria-hidden="true"><rect x="1" y="1" width="28" height="28" rx="6" fill="#fff" stroke="#22283a" stroke-width="1.4"/>${[[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]][n-1].map(c => `<circle cx="${7.5+(c-1)%3*7.5}" cy="${7.5+((c-1)/3|0)*7.5}" r="2.7" fill="${n === 1 ? "#dd4b39" : "#22283a"}"/>`).join("")}</svg>`;
const TANDA_PETAK = { mulai:"+150", kejutan:"?", pajak:"", rehat:"Santai", kencan:"+75", nyasar:"Libur 1x" }, WARNA_SISI = ["#a9d6bd","#f8d873","#f3a48d","#a9c9e8"];
let jurSibuk = false, jurN = null;
PANGGUNG.juragan = {
  aktif:(d, i) => d.giliran === i, nilai:(d, i) => [d.uang[i], "koin"], kecil:(d, i) => "Kekayaan " + d.kaya[i],
  kabar:d => d.usai ? [kabarUsai(d)[0], "Kekayaan akhir: " + state.nama[0] + " " + d.kaya[0] + ", " + state.nama[1] + " " + d.kaya[1] + "."] : [d.giliran === saya ? "Giliran kamu" : "Giliran " + state.nama[d.giliran], "Putaran " + Math.min(20, (d.ke>>1)+1) + " dari 20. Yang terkaya menang."],
  gambar(el, d) {
    if (jurSibuk) return true;
    if (!el.firstChild) {
      const p = elemen("div", "", "papanJ"); PETAK.forEach((t, i) => { const [b, k] = letakPetak(i), x = elemen("div", "", "petak" + (t.j ? " " + t.j : "")); x.style.gridArea = `${b+1}/${k+1}`; if (t.h) x.style.setProperty("--sisi", WARNA_SISI[i/6|0]); x.append(elemen("b", t.n), elemen("small", t.h || (t.p ? "-" + t.p : TANDA_PETAK[t.j])), elemen("em", "")); p.append(x); });
      const c = elemen("div", "", "tengahJ"); c.innerHTML = `<div class="duaDadu"></div><p class="kabarJ" aria-live="polite"></p><div class="aksiJ"></div>`; p.append(c);
      [0,1].forEach(i => { const q = elemen("div", "", "pionJ"); q.innerHTML = titikPion(i); p.append(q); }); el.append(p); jurN = null;
    }
    const l = d.lempar, n = l ? l.n : 0;
    if (jurN !== null && l && n > jurN && l.pemain !== undefined) { jurN = n; jurSibuk = true; PANGGUNG.juragan.jalan(el, l).catch(console.error).then(() => { jurSibuk = false; gambar(); }); return true; }
    jurN = n; if (l) el.querySelector(".duaDadu").replaceChildren(...l.dadu.map(m => kubus(m))); else el.querySelector(".duaDadu").replaceChildren(kubus(1), kubus(1));
    [0,1].forEach(i => PANGGUNG.juragan.taruh(el, i, d.posisi[i]));
    if (!berubah(el, [d.n, d.fase, d.giliran, d.usai])) return;
    el.querySelectorAll(".petak").forEach((x, i) => { const m = d.milik[i]; x.classList.toggle("punya", m >= 0); x.style.setProperty("--milik", m < 0 ? "transparent" : PION[m]); x.lastChild.textContent = "▲".repeat(d.tingkat[i]); if (PETAK[i].h) x.children[1].textContent = m < 0 ? PETAK[i].h : "sewa " + sewaPetak(i, d.tingkat[i]); });
    el.querySelector(".kabarJ").textContent = d.catatan.length ? d.catatan[d.catatan.length-1] : "Beli kota sebanyak mungkin, lalu tunggu dia mampir.";
    const a = el.querySelector(".aksiJ"), t = d.posisi[d.giliran], kirim = x => () => { a.querySelectorAll("button").forEach(b => b.disabled = true); kirimAksi({tipe:x, n:d.n}); }; a.innerHTML = "";
    if (d.usai) return;
    if (d.giliran !== saya) { a.append(elemen("p", d.fase === "kocok" ? "Menunggu " + state.nama[d.giliran] + " mengocok dadu" : state.nama[d.giliran] + " sedang menimbang " + PETAK[t].n)); return; }
    BUNYI.giliran();
    if (d.fase === "kocok") a.append(tombol("Kocok dadu", "utama", kirim("kocok")));
    else { const beli = d.fase === "beli"; a.append(elemen("p", beli ? "Sewanya mulai " + sewaPetak(t, 0) + "." : "Sewa naik jadi " + sewaPetak(t, d.tingkat[t]+1) + "."), tombol((beli ? "Beli " : "Bangun di ") + PETAK[t].n + " (" + (beli ? PETAK[t].h : PETAK[t].h/2) + ")", "utama", kirim("ya")), tombol("Lewati", "kedua", kirim("tidak"))); }
  },
  taruh(el, i, n) { const [b, k] = letakPetak(n), q = el.querySelectorAll(".pionJ")[i]; q.style.left = (k+.5)/7*100 + (i ? 2.6 : -2.6) + "%"; q.style.top = (b+.62)/7*100 + "%"; },
  async jalan(el, l) {
    const batas = performance.now() + 5000, henti = ms => tenang || document.hidden || performance.now() > batas ? null : jeda(ms);
    const w = el.querySelector(".duaDadu"); el.querySelector(".aksiJ").innerHTML = ""; BUNYI.dadu(); const D = l.dadu.map(m => kubus(m)); w.replaceChildren(...D); D.forEach((s, i) => gulirkan(s, i*90, 950)); await henti(1250);
    for (let s = 1; s <= l.dadu[0]+l.dadu[1]; s++) { PANGGUNG.juragan.taruh(el, l.pemain, (l.dari+s)%24); const q = el.querySelectorAll(".pionJ")[l.pemain].firstChild; if (!tenang) q.animate([{ transform:"none" }, { transform:"translateY(-85%) scale(1.12)" }, { transform:"scale(1.1,.86)", offset:.88 }, { transform:"none" }], { duration:215, easing:"ease-out" }); BUNYI.langkah(s%6); await henti(225); }
    const p = el.querySelectorAll(".petak")[l.ke]; p.classList.add("mendarat"); setTimeout(() => p.classList.remove("mendarat"), 900); await henti(200);
  }
};

/* ===== OBROLAN DALAM ===== */
const BABAK = ["Mulai dari yang hangat","Lebih dekat","Tentang kita ke depan"];
PANGGUNG.obrolan = {
  aktif:(d, i) => d.fase === "tulis" && !d.sudah[i], kecil:(d, i) => d.usai ? "Selesai" : d.fase === "buka" || d.sudah[i] ? "Sudah menjawab" : "Sedang menulis",
  kabar:d => d.usai ? ["Terima kasih sudah jujur", "Semua jawaban kalian ada di sini."] : d.fase === "buka" ? ["Baca pelan-pelan", "Tanya balik kalau ada yang bikin penasaran."] : d.sudah[saya] ? ["Menunggu " + state.nama[1-saya], "Jawaban dibuka kalau kalian berdua sudah selesai."] : ["Tulis jawabanmu", d.sudah[1-saya] ? state.nama[1-saya] + " sudah menjawab." : "Tidak ada batas waktu."],
  gambar(el, d) {
    if (!berubah(el, [d.ke, d.soal, d.fase, d.sudah[saya]])) return;
    const lalu = el.dataset.fase; el.dataset.fase = d.fase; el.innerHTML = "";
    const pasangan = j => { const x = elemen("div", "", "duaJawab"); [saya, 1-saya].forEach(i => { const q = elemen("div", "", "satuJawab"), h = elemen("p", ""); h.innerHTML = titikPion(i); h.append(elemen("b", namaku(i))); q.append(h, elemen("div", j[i])); x.append(q); }); return x; };
    if (d.usai) { el.append(elemen("h2", "Obrolan kalian")); d.catat.forEach(c => { const x = elemen("div", "", "catatanO"); x.append(elemen("h3", c.t), pasangan(c.j)); el.append(x); }); return; }
    const garis = elemen("div", "", "langkah"); garis.style.gridTemplateColumns = "repeat(18,1fr)"; for (let i = 0; i < 18; i++) garis.append(elemen("i", "", i < d.ke ? "cocok" : i === d.ke ? "kini" : ""));
    el.append(garis, elemen("p", "Babak " + ((d.ke/6|0)+1) + ": " + BABAK[d.ke/6|0] + (d.uang ? " · soal uang" : ""), "nomor"), elemen("h2", d.teks));
    const kirim = x => ({...x, ke:d.ke, soal:d.soal}), kaki = elemen("div", "", "kaki");
    if (d.fase === "tulis" && !d.sudah[saya]) {
      const t = document.createElement("textarea"), k = "draf-" + window.kodeRoom + "-" + d.soal; t.className = "tulisO"; t.maxLength = 1500; t.value = ambil(k) || ""; t.setAttribute("aria-label", "Jawabanmu");
      const b = tombol("Kirim jawaban", "utama", () => { b.disabled = true; hapus(k); kirimAksi(kirim({tipe:"jawab", teks:t.value})); }); b.disabled = !t.value.trim(); t.oninput = () => { simpan(k, t.value); b.disabled = !t.value.trim(); };
      kaki.append(tombol("Ganti pertanyaan", "kedua", () => { hapus(k); kirimAksi(kirim({tipe:"ganti"})); }), tombol("Tanya soal uang", "kedua", () => { hapus(k); kirimAksi(kirim({tipe:"ganti", uang:true})); }), b); el.append(t, kaki);
    } else if (d.fase === "tulis") el.append(elemen("div", d.jawab[saya], "jawabanO"));
    else { if (lalu === "tulis") BUNYI.jawab(); el.append(pasangan(d.jawab)); kaki.append(elemen("span", ""), tombol(d.ke === 17 ? "Lihat semuanya" : "Lanjut", "utama", () => kirimAksi(kirim({tipe:"lanjut"})))); el.append(kaki); }
  }
};
