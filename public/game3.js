/* ===== DAFTAR GAME (kartu, gertak, fisika, kerja sama, kata, adu cepat) ===== */
Object.assign(DAFTAR, {
  warna:{ nama:"Kartu Warna", ket:"Habiskan kartu, 3 ronde menang", latar:"#a9c9e8", seni:() => [["#2d7a52",-20,24,"7"],["#f5c13d",0,40,"+2"],["#dd4b39",20,56,"4"]].map(([w, r, x, t]) => `<g transform="rotate(${r} ${x} 40)"><rect x="${x-10}" y="9" width="20" height="28" rx="3.5" fill="${w}" ${garisT}/><text x="${x}" y="27" text-anchor="middle" font-family="Grandstander" font-weight="800" font-size="11" fill="${w === "#f5c13d" ? "#22283a" : "#fff"}">${t}</text></g>`).join("") },
  golf:{ nama:"Golf Mini", ket:"6 lubang, pukulan paling sedikit", latar:"#a9d6bd", seni:() => `<path d="M0 34Q20 26 42 33T80 31V46H0Z" fill="#3f9a6b" ${garisT}/><ellipse cx="55" cy="35" rx="6" ry="2" fill="#22283a"/><path d="M55 35V8" ${garisT}/><path d="M55 8L70 13L55 18Z" fill="#dd4b39" ${garisT}/>${bulatan(22,34,4,"#fffaf0")}<path d="M29 33Q38 27 46 33" fill="none" stroke="#fffaf0" stroke-width="1.8" stroke-dasharray="2.5 3" stroke-linecap="round"/>` },
  bohong:{ nama:"Dadu Bohong", ket:"Tawar, gertak, tuduh bohong", latar:"#f3a48d", seni:() => `<path d="M12 12H38L34 38H16Z" fill="#8d5a3b" ${garisT}/><ellipse cx="25" cy="12" rx="13" ry="3.4" fill="#b98055" ${garisT}/>` + [[44,20,-10],[58,25,12]].map(([x, y, r]) => `<g transform="rotate(${r} ${x+7} ${y+7})"><rect x="${x}" y="${y}" width="14" height="14" rx="3" fill="#fffaf0" ${garisT}/>${[[3.8,3.8],[7,7],[10.2,10.2]].map(([a, b]) => `<circle cx="${x+a}" cy="${y+b}" r="1.4" fill="#22283a"/>`).join("")}</g>`).join("") },
  bom:{ nama:"Jinakkan Bom", ket:"Satu lihat bom, satu baca buku", latar:"#f8d873", seni:() => `${bulatan(32,28,13,"#3a4258")}<path d="M41 18L45 14" stroke="#22283a" stroke-width="5"/><path d="M45 14Q52 6 58 12T68 10" fill="none" ${garisT}/><path d="M68 4L69.6 8L74 8.5L70.8 11.5L72 16L68 13.6L64.5 16L65.5 11.5L62.5 8.5L66.5 8Z" fill="#dd4b39" ${garisT}/><path d="M25 24Q27 20 31 19" fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round"/>` },
  kata:{ nama:"Kata Rahasia", ket:"Tebak kata lima huruf", latar:"#d9b8e0", seni:() => [..."CINTA"].map((c, i) => `<rect x="${7+i*13.4}" y="15" width="12" height="16" rx="2.5" fill="${["#2d7a52","#fffaf0","#f5c13d","#fffaf0","#2d7a52"][i]}" ${garisT}/><text x="${13+i*13.4}" y="27" text-anchor="middle" font-family="Grandstander" font-weight="800" font-size="10" fill="${i%4 ? "#22283a" : "#fff"}">${c}</text>`).join("") },
  cepat:{ nama:"Adu Cepat", ket:"7 tantangan kilat barengan", latar:"#b9dfe3", seni:() => `<path d="M36 4H44V9H36ZM55 11L59 15" fill="#dd4b39" ${garisT}/>${bulatan(40,26,16,"#fffaf0")}<path d="M40 26V15" stroke="#22283a" stroke-width="2.4" stroke-linecap="round"/><path d="M40 26L48 30" stroke="#dd4b39" stroke-width="2.4" stroke-linecap="round"/><path d="M4 18H16M8 26H18M4 34H16" stroke="#22283a" stroke-width="2" stroke-linecap="round"/>` }
});
const lanjutkan = (teks, data) => tombol(teks, "utama", e => { e.currentTarget.disabled = true; kirimAksi(data); });

/* ===== KARTU WARNA ===== */
const WK = ["#dd4b39","#f5c13d","#2d7a52","#2463c9"], NWK = ["merah","kuning","hijau","biru"], WMEJA = ["#f3a48d","#f8d873","#a9d6bd","#a9c9e8"];
const isiKartu = k => k%15, warnaKartu = k => k/15|0;
const namaKartu = k => { const v = isiKartu(k), w = warnaKartu(k); return v === 13 ? "ganti warna" : v === 14 ? "ganti warna ambil 4" : (v === 10 ? "lewati" : v === 12 ? "ambil 2" : v) + " " + NWK[w]; };
function rupaKartu(b, k) {
  const v = isiKartu(k), w = warnaKartu(k), t = v < 10 ? v : v === 12 ? "+2" : v === 14 ? "+4" : ""; b.classList.add("kw"); if (v === 12) b.classList.add("dua");
  b.style.setProperty("--w", w === 4 ? "#3a4258" : WK[w]); b.style.setProperty("--hw", w === 1 ? "#22283a" : "#fff"); b.setAttribute("aria-label", namaKartu(k));
  const lompat = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4L10 10L3 16ZM10 4L17 10L10 16Z" fill="currentColor"/></svg>`, empat = `<svg viewBox="0 0 20 20" aria-hidden="true">${WK.map((x, i) => `<rect x="${i%2*10+.6}" y="${(i>>1)*10+.6}" width="8.8" height="8.8" rx="2.4" fill="${x}"/>`).join("")}</svg>`;
  b.innerHTML = v === 10 ? lompat + `<small>${lompat}</small>` : w === 4 ? empat + (v === 14 ? "<small>+4</small>" : "") : t + `<small>${t}</small>`; return b;
}
let pilihBebas = -1;
PANGGUNG.warna = {
  aktif:(d, i) => d.fase !== "buka" && d.giliran === i, kecil:(d, i) => d.jumlah[i] + " kartu", nilai:(d, i) => [d.menangRonde[i] + "/3", "ronde"],
  kabar(d) {
    if (d.usai) return kabarUsai(d);
    if (d.fase === "buka") return [d.juara === saya ? "Ronde ini punyamu!" : state.nama[d.juara] + " menang ronde ini", "Yang pertama menang 3 ronde jadi juara."];
    const a = d.akhir, siapa = a && (a.pemain === saya ? "Kamu" : state.nama[a.pemain]), v = a && a.tipe === "main" ? isiKartu(a.kartu) : -1, lawan = a && namaku(1-a.pemain).replace("Kamu","kamu");
    const x = !a ? "" : a.tipe === "satu" ? siapa + " bilang satu!" : a.tipe === "tangkap" ? siapa + " menangkap! Yang lupa bilang satu ambil 2 kartu." : a.tipe === "ambil" ? siapa + " mengambil kartu." : a.tipe === "lewat" ? siapa + " melewati giliran." : v === 10 ? siapa + " melewati giliran " + lawan + "." : v === 12 ? lawan[0].toUpperCase() + lawan.slice(1) + " ambil 2 kartu." : v === 14 ? lawan[0].toUpperCase() + lawan.slice(1) + " ambil 4 kartu." : v === 13 ? "Warnanya jadi " + NWK[d.warna] + "." : "";
    return [d.giliran === saya ? "Giliran kamu" : "Giliran " + state.nama[d.giliran], x || (d.giliran === saya ? "Cocokkan warna atau angkanya." : "Tunggu kartunya.")];
  },
  gambar(el, d) {
    if (!berubah(el, [d.n, d.fase, d.usai])) return;
    const lalu = +el.dataset.n, baru = lalu < d.n && d.akhir; el.dataset.n = d.n; pilihBebas = -1; el.innerHTML = "";
    const lawan = elemen("div", "", "tanganW lawanW"); if (d.tanganmu) d.tanganmu.forEach(k => lawan.append(rupaKartu(elemen("span", ""), k))); else for (let i = 0; i < Math.min(18, d.jumlah[1-saya]); i++) lawan.append(elemen("span", "", "kw balikW"));
    const meja = elemen("div", "", "mejaW"), bisaAmbil = d.fase === "main" && d.giliran === saya, dek = tombol("", "dekW" + (bisaAmbil ? " bisa" : ""), () => { if (!bisaAmbil) return; dek.disabled = true; kirimAksi({tipe:"ambil", n:d.n}); });
    dek.append(elemen("i", "", "kw balikW"), elemen("span", "Ambil")); dek.disabled = !bisaAmbil; const atas = rupaKartu(elemen("div", ""), d.atas), kotakAtas = elemen("div", "", "dekW"); kotakAtas.append(atas, elemen("span", "Warna " + NWK[d.warna])); if (baru && d.akhir.tipe === "main") { atas.classList.add("mendaratW"); atas.style.setProperty("--dariW", d.akhir.pemain === saya ? "110px" : "-110px"); }
    meja.style.setProperty("--mw", WMEJA[d.warna]); meja.style.setProperty("--tm", "#22283a"); meja.append(dek, kotakAtas);
    const tangan = elemen("div", "", "tanganW" + (d.giliran === saya && d.fase !== "buka" && !d.usai ? " giliranku" : "")), kaki = elemen("div", "", "kaki"), urut = d.tanganku.map((k, i) => [k, i]).sort((a, b) => a[0]-b[0]);
    const kirim = (i, w) => { tangan.querySelectorAll("button").forEach(b => b.disabled = true); kirimAksi({tipe:"main", k:i, w, n:d.n}); };
    urut.forEach(([k, i]) => { const b = rupaKartu(tombol("", d.boleh.includes(i) ? "bisa" : "", () => { if (!d.boleh.includes(i)) return; BUNYI.kartu(); if (warnaKartu(k) !== 4) return kirim(i);
      el.querySelector(".pilihW")?.remove(); const p = elemen("div", "", "pilihW"); NWK.forEach((n, w) => { const q = tombol("Jadi " + n, "", () => { p.remove(); kirim(i, w); }); q.style.background = WK[w]; q.style.color = w === 1 ? "#22283a" : "#fff"; p.append(q); }); kaki.before(p); p.scrollIntoView({block:"nearest"}); }), k); if (!d.boleh.includes(i)) b.tabIndex = -1; tangan.append(b); });
    if (d.fase === "ambil" && d.giliran === saya) kaki.append(tombol("Simpan, lewati giliran", "kedua", e => { e.currentTarget.disabled = true; kirimAksi({tipe:"lewat", n:d.n}); }));
    if (d.rawan === saya) kaki.append(lanjutkan("Satu!", {tipe:"satu"})); if (d.rawan === 1-saya) kaki.append(lanjutkan("Tangkap! Dia lupa bilang satu", {tipe:"tangkap"}));
    if (d.fase === "buka") kaki.append(lanjutkan("Ronde berikutnya", {tipe:"lanjut", n:d.n}));
    el.append(lawan, meja, tangan, kaki);
    if (baru) { const v = d.akhir.tipe === "main" ? isiKartu(d.akhir.kartu) : -1; if (d.akhir.tipe === "tangkap") BUNYI.beda(); else if (d.akhir.tipe === "satu") BUNYI.jawab(); else BUNYI.kartu(); if (v === 12 || v === 14) setTimeout(() => BUNYI.beda(), 180); if (d.fase === "buka") BUNYI.jawab(); else if (d.giliran === saya && d.akhir.pemain !== saya) setTimeout(() => BUNYI.giliran(), 200); }
  }
};

/* ===== DADU BOHONG ===== */
let tawarku = {j:1, m:2, n:null};
const daduMini = m => kubus(m);
PANGGUNG.bohong = {
  aktif:(d, i) => d.fase === "tawar" && d.giliran === i, nilai:(d, i) => [d.jumlah[i], "dadu"],
  kabar(d) {
    const h = d.hasil; if (d.usai) return kabarUsai(d);
    if (d.fase === "buka") { const benar = h.ada >= d.tawar.j; return [benar ? "Ternyata jujur!" : "Ketahuan bohong!", `Ada ${h.ada} dadu yang cocok. ${namaku(h.kalah)} kehilangan satu dadu.`]; }
    return [d.giliran === saya ? "Giliran kamu" : "Giliran " + state.nama[d.giliran], d.giliran === saya ? (d.tawar ? "Naikkan tawaran atau tuduh bohong." : "Tebak ada berapa dadu di kedua tangan.") : "Dia lagi mikir. Pasang muka datar."];
  },
  gambar(el, d) {
    if (!berubah(el, [d.n, d.fase, d.usai])) return;
    const baru = el.dataset.ronde === undefined || +el.dataset.ronde !== d.ronde, buka = d.fase !== "tawar", singkap = buka && el.dataset.buka === "0"; el.dataset.buka = +buka; el.dataset.ronde = d.ronde; el.innerHTML = "";
    const baris = i => { const x = elemen("div", "", "barisD"), g = elemen("div", "", "dadu3"); x.append(elemen("p", i === saya ? "Dadumu" : "Dadu " + state.nama[i]), g); if (d.dadu[i]) d.dadu[i].forEach(m => { const s = daduMini(m); if (buka) s.classList.add(m === d.tawar.m || m === 1 ? "hitung" : "lewatD"); g.append(s); }); else for (let q = 0; q < d.jumlah[i]; q++) g.append(kubus(1, true)); if (baru || singkap && i !== saya) [...g.children].forEach((s, n) => gulirkan(s, n*75, singkap ? 700 : 950)); return x; };
    const t = elemen("div", "", "tawarD"); if (d.tawar) t.append(elemen("span", namaku(d.tawar.pemain) + " bilang ada " + d.tawar.j), daduMini(d.tawar.m)); else t.append(elemen("span", "Belum ada tawaran"));
    el.append(baris(1-saya), t, baris(saya), elemen("p", "Mata 1 bisa jadi angka apa saja.", "segera"));
    const kaki = elemen("div", "", "kaki");
    if (d.fase === "buka") { kaki.append(lanjutkan("Kocok lagi", {tipe:"lanjut", n:d.n})); BUNYI.ledak(); }
    else if (!d.usai && d.giliran === saya) {
      const maks = d.jumlah[0]+d.jumlah[1], sah = (j, m) => !d.tawar || j > d.tawar.j || j === d.tawar.j && m > d.tawar.m, s = d.tawar ? d.tawar.m < 6 ? {j:d.tawar.j, m:d.tawar.m+1} : {j:d.tawar.j+1, m:2} : {j:1, m:2}; tawarku = {...s, n:d.n};
      const mentok = s.j > maks, a = elemen("div", "", "aturD"), step = elemen("div", "", "stepD"), muka = elemen("div", "", "mukaD"), angka = elemen("b", ""), kirim = tombol("", "utama", () => { kirim.disabled = true; kirimAksi({tipe:"tawar", j:tawarku.j, m:tawarku.m, n:d.n}); });
      const kurang = tombol("-", "", () => ubah(-1, tawarku.m)), tambah = tombol("+", "", () => ubah(1, tawarku.m)); kurang.setAttribute("aria-label", "Kurangi jumlah"); tambah.setAttribute("aria-label", "Tambah jumlah");
      const ubah = (x, m) => { tawarku.j = Math.max(1, Math.min(maks, tawarku.j+x)); tawarku.m = m; BUNYI.langkah(tawarku.j%6); lukis(); };
      const lukis = () => { angka.textContent = tawarku.j; kurang.disabled = tawarku.j <= 1; tambah.disabled = tawarku.j >= maks; muka.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", i+2 === tawarku.m)); kirim.disabled = !sah(tawarku.j, tawarku.m); kirim.textContent = kirim.disabled ? "Harus lebih tinggi" : `Tawar ${tawarku.j} dadu mata ${tawarku.m}`; };
      for (let m = 2; m <= 6; m++) { const b = tombol("", "", () => ubah(0, m)); b.innerHTML = mukaDadu(m); b.setAttribute("aria-label", "Mata " + m); muka.append(b); }
      step.append(kurang, angka, tambah); a.append(step, muka); if (!mentok) { lukis(); el.append(a); }
      if (d.tawar) kaki.append(tombol("Bohong!", mentok ? "utama" : "kedua", e => { e.currentTarget.disabled = true; kirimAksi({tipe:"bohong", n:d.n}); })); if (!mentok) kaki.append(kirim); BUNYI.giliran();
    } else if (!d.usai) BUNYI.keping();
    if (baru) BUNYI.dadu(); el.append(kaki);
  }
};

/* ===== GOLF MINI ===== */
let golfSibuk = false, golfN = null;
const kotakG = (r, w, x = "") => `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" fill="${w}" ${x}/>`;
function lapanganSvg(l) {
  const petakan = Array.from({length:9}, (_, i) => `<rect x="${i*8}" width="4" height="90" fill="#46a274"/>`).join("");
  return `<rect width="72" height="90" fill="#3f9a6b"/>${petakan}` + l.p.map(r => kotakG(r, "#ecd59b", 'rx="4" stroke="#d3b775" stroke-width=".6"')).join("") + l.a.map(r => kotakG(r, "#3b8db5", 'rx="3" stroke="#2a6d8f" stroke-width=".7"') + `<path d="M${r[0]+r[2]/2-3} ${r[1]+r[3]/2}q1.5-1.4 3 0t3 0" fill="none" stroke="#dff1f8" stroke-width=".7" stroke-linecap="round"/>`).join("")
    + l.t.map(r => kotakG([r[0], r[1]+.9, r[2], r[3]], "#5e3a25") + kotakG(r, "#a86f49", 'stroke="#5e3a25" stroke-width=".4"')).join("") + l.g.map(g => `<circle cx="${g[0]}" cy="${g[1]}" r="${g[2]}" fill="#dd4b39" stroke="#fff" stroke-width="1"/><circle cx="${g[0]}" cy="${g[1]}" r="${g[2]*.45}" fill="#f5c13d"/>`).join("")
    + `<circle cx="${l.h[0]}" cy="${l.h[1]}" r="${GOLF.LUBANG}" fill="#22283a"/><g class="bendera"><path d="M${l.h[0]} ${l.h[1]}v-8.4" stroke="#fff" stroke-width=".7"/><path d="M${l.h[0]} ${l.h[1]-8.4}l5.4 1.8l-5.4 1.8z" fill="#f5c13d"/></g>`;
}
PANGGUNG.golf = {
  aktif:(d, i) => d.fase === "main" && d.giliran === i, kecil:(d, i) => d.fase === "main" && d.masuk[i] ? "Selesai, " + d.pukul[i] + " pukulan" : d.fase === "main" ? "Pukulan ke-" + (d.pukul[i]+1) : d.pukul[i] + " pukulan", nilai:(d, i) => [d.skor[i].reduce((a, b) => a+b, 0) + (d.fase === "main" ? d.pukul[i] : 0), "total"],
  kabar(d) {
    if (d.usai) return [kabarUsai(d)[0], "Total pukulan paling sedikit menang."];
    const a = d.akhir, s = a && namaku(a.pemain), x = !a ? "" : a.masuk ? s + " masuk!" : a.air ? s + " kecebur. Kena penalti satu pukulan." : "";
    if (d.fase === "buka") return ["Lubang " + (d.ke+1) + " selesai", x]; return [d.giliran === saya ? "Giliran kamu" : "Giliran " + state.nama[d.giliran], x || (d.giliran === saya ? "Tarik ke belakang seperti ketapel, lalu lepas." : "Lihat pukulannya.")];
  },
  gambar(el, d) {
    if (golfSibuk) return true;
    if (el.dataset.ke !== String(d.ke) + d.lap) {
      const l = GOLF.LAPANGAN[d.lap]; el.dataset.ke = String(d.ke) + d.lap; el.innerHTML = ""; const j = elemen("div", "", "judulG"), k = elemen("div", "", "lapG"); j.append(elemen("h3", "Lubang " + (d.ke+1) + ": " + l.nama), elemen("span", "Target " + l.par + " pukulan"));
      k.innerHTML = `<svg viewBox="0 0 72 90" role="img" aria-label="Lapangan ${l.nama}">${lapanganSvg(l)}<g class="bidikG"></g>${[1-saya,saya].map(i => `<g class="bolaG" data-i="${i}"><ellipse cy="1.2" rx="1.8" ry="1" fill="#0004"/><circle r="${GOLF.BOLA}" fill="${PION[i]}" stroke="#fff" stroke-width=".6"/></g>`).join("")}</svg>`; el.append(j, k, elemen("div", "", "bawahG")); golfN = null; PANGGUNG.golf.bidik(el, k.firstChild);
    }
    const g = [0,1].map(i => el.querySelector(`.bolaG[data-i="${i}"]`)), letak = (i, p) => { golf3.p[i] = p; g[i].setAttribute("transform", `translate(${p[0]} ${p[1]})`); }, a = d.akhir;
    if (golfN !== null && d.n > golfN && a && a.jalur.length > 1 && !(d.pukul[0]+d.pukul[1] === 0)) {
      golfN = d.n; golfSibuk = true; BUNYI.keping(); const J = a.jalur, i = a.pemain; el.querySelector(".lapG").classList.remove("bisa"); g[i].style.opacity = 1; let arah = null;
      gerak(J.length/30*1000*.82, t => { const x = t*(J.length-1), k = Math.min(J.length-2, Math.floor(x)), f = x-k, p = J[k], q = J[k+1]; letak(i, [p[0]+(q[0]-p[0])*f, p[1]+(q[1]-p[1])*f]); const s = Math.atan2(q[1]-p[1], q[0]-p[0]); if (t < 1 && arah !== null && Math.abs(Math.sin((s-arah)/2)) > .3 && Math.hypot(q[0]-p[0], q[1]-p[1]) > .5) BUNYI.langkah(1); arah = s; })
        .then(async () => { if (a.masuk) { BUNYI.tangga(); getar(60); } else if (a.air) BUNYI.cebur(); await jeda(document.hidden ? 0 : 350); }).catch(console.error).then(() => { golfSibuk = false; gambar(); }); return true;
    }
    golfN = d.n; [0,1].forEach(i => { letak(i, d.bola[i]); g[i].style.opacity = d.masuk[i] ? 0 : 1; });
    if (!berubah(el, [d.n, d.fase, d.usai])) return;
    const b = el.querySelector(".bawahG"); b.innerHTML = ""; el.querySelector(".lapG").classList.toggle("bisa", d.fase === "main" && d.giliran === saya); if (d.fase === "main" && d.giliran === saya) BUNYI.giliran();
    if (d.fase === "buka") { const k = elemen("div", "", "kaki"); k.append(elemen("span", ""), lanjutkan("Lubang berikutnya", {tipe:"lanjut", n:d.n})); b.append(k); }
    if (d.skor[0].length) { const t = elemen("table", "", "skorG"), r = (x, y, z, tag) => { const q = elemen("tr", ""); q.append(elemen(tag, x)); for (let i = 0; i < 6; i++) q.append(elemen(tag, y[i] ?? "")); q.append(elemen(tag, z)); t.append(q); }; r("Lubang", [1,2,3,4,5,6], "Total", "th"); [0,1].forEach(i => r(namaku(i), d.skor[i], d.skor[i].reduce((x, y) => x+y, 0), "td")); b.append(t); }
  },
  bidik(el, s) {
    let awal = null, arah = null; const garis = s.querySelector(".bidikG"), titik = e => { const p3 = T3.aktif && T3.adegan && titikTanah(e, s); if (p3) return p3; const r = s.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*72, (e.clientY-r.top)/r.height*90]; }, boleh = () => state.d.fase === "main" && state.d.giliran === saya && !golfSibuk && el.dataset.kirim !== window.kodeRoom + state.d.n;
    s.onpointerdown = e => { if (!boleh()) return; e.preventDefault(); s.setPointerCapture(e.pointerId); awal = titik(e); arah = null; };
    s.onpointermove = e => { if (!awal) return; const p = titik(e), dx = awal[0]-p[0], dy = awal[1]-p[1], k = Math.min(1, Math.hypot(dx, dy)/34); if (k < .05) { arah = golf3.arah = null; garis.innerHTML = ""; return; } const a = Math.atan2(dy, dx), b = state.d.bola[saya]; arah = golf3.arah = [a, k];
      garis.innerHTML = Array.from({length:3+Math.round(k*7)}, (_, i) => `<circle cx="${b[0]+Math.cos(a)*(4+i*3)}" cy="${b[1]+Math.sin(a)*(4+i*3)}" r="${.95-i*.05}" fill="#fff"/>`).join("") + `<rect x="${Math.max(1, Math.min(61, b[0]-5))}" y="${b[1] > 82 ? b[1]-7 : b[1]+4.5}" width="10" height="2" rx="1" fill="#22283a"/><rect x="${Math.max(1, Math.min(61, b[0]-5))}" y="${b[1] > 82 ? b[1]-7 : b[1]+4.5}" width="${k*10}" height="2" rx="1" fill="${k > .8 ? "#dd4b39" : "#f5c13d"}"/>`; };
    s.onpointerup = () => { if (awal && arah && boleh()) { el.dataset.kirim = window.kodeRoom + state.d.n; kirimAksi({tipe:"pukul", s:arah[0], k:arah[1], n:state.d.n}); } awal = arah = golf3.arah = null; garis.innerHTML = ""; }; s.onpointercancel = () => { awal = arah = golf3.arah = null; garis.innerHTML = ""; };
  }
};

/* ===== JINAKKAN BOM ===== */
const NAMA_MODUL = { kabel:"Kabel", simbol:"Simbol", angka:"Layar angka", labirin:"Labirin" }, WKABEL = { merah:"#dd4b39", biru:"#2463c9", kuning:"#f5c13d", hijau:"#2d7a52", putih:"#fffaf0" }, garisS = 'fill="none" stroke="#22283a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const SIMBOL = [
  ["kucing", `<path d="M5 20V6L10 10H18L23 6V20Q14 27 5 20Z" ${garisS}/><path d="M10 15V16M18 15V16M12 20Q14 22 16 20" ${garisS}/>`], ["bulan sabit", `<path d="M19 4A11 11 0 1 0 24 19A9 9 0 0 1 19 4Z" ${garisS}/>`], ["petir", `<path d="M16 3L6 16H13L11 25L22 11H15Z" ${garisS}/>`], ["payung", `<path d="M3 14A11 10 0 0 1 25 14ZM14 14V22Q14 25 11 25T8 22" ${garisS}/>`],
  ["ikan", `<path d="M3 14Q11 4 20 14Q11 24 3 14ZM20 14L26 8V20Z" ${garisS}/><path d="M8 13V13.1" ${garisS}/>`], ["spiral", `<path d="M14 14Q16 11 18 14T14 19T8 13T15 6T23 14T14 24" ${garisS}/>`], ["kunci", `<circle cx="9" cy="9" r="5" ${garisS}/><path d="M13 13L24 24M20 20L23 17M17 17L20 14" ${garisS}/>`], ["rumah", `<path d="M4 13L14 4L24 13M7 11V24H21V11M12 24V17H16V24" ${garisS}/>`],
  ["bintang", `<path d="M14 3L17 11H25L19 16L21 24L14 19L7 24L9 16L3 11H11Z" ${garisS}/>`], ["mata", `<path d="M2 14Q14 2 26 14Q14 26 2 14Z" ${garisS}/><circle cx="14" cy="14" r="3.5" ${garisS}/>`], ["jangkar", `<circle cx="14" cy="6" r="3" ${garisS}/><path d="M14 9V25M9 13H19M4 17Q5 25 14 25T24 17" ${garisS}/>`], ["daun", `<path d="M5 23Q3 5 24 4Q25 24 8 20M5 23L16 12" ${garisS}/>`],
  ["gelas", `<path d="M7 4H21L18 24H10ZM8 11H20" ${garisS}/>`], ["jamur", `<path d="M3 14Q4 4 14 4T25 14ZM10 14V24H18V14" ${garisS}/>`], ["hati", `<path d="M14 24Q-2 13 6 6Q11 3 14 9Q17 3 22 6Q30 13 14 24Z" ${garisS}/>`], ["mahkota", `<path d="M4 22V8L9 14L14 5L19 14L24 8V22Z" ${garisS}/>`]
];
const simbolSvg = s => `<svg viewBox="0 0 28 28" role="img" aria-label="${SIMBOL[s][0]}">${SIMBOL[s][1]}</svg>`, panahSvg = r => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17V4M4 10L10 4L16 10" transform="rotate(${r} 10 10)" ${garisS}/></svg>`;
function labirinSvg(buka, pos, tuju) {
  let x = `<rect x="8" y="8" width="90" height="90" rx="3" fill="#fffaf0"/>`; for (let i = 0; i < 5; i++) x += `<text x="${17+i*18}" y="6" text-anchor="middle" font-size="6.5" font-weight="700">${"ABCDE"[i]}</text><text x="3.6" y="${19.5+i*18}" text-anchor="middle" font-size="6.5" font-weight="700">${i+1}</text>`;
  for (let s = 0; s < 25; s++) { const a = 8+s%5*18, b = 8+(s/5|0)*18; x += `<circle cx="${a+9}" cy="${b+9}" r="1.3" fill="#c3b896"/>`; if (buka) x += `<path d="${buka[s]&1 ? "" : `M${a} ${b}h18`}${buka[s]&8 ? "" : `M${a} ${b}v18`}${s%5 === 4 ? `M${a+18} ${b}v18` : ""}${s > 19 ? `M${a} ${b+18}h18` : ""}" stroke="#22283a" stroke-width="2.4" stroke-linecap="round" fill="none"/>`; }
  if (pos !== undefined) x += `<path d="M${17+tuju%5*18-5} ${17+(tuju/5|0)*18+4}L${17+tuju%5*18} ${17+(tuju/5|0)*18-5}L${17+tuju%5*18+5} ${17+(tuju/5|0)*18+4}Z" fill="#dd4b39"/><circle cx="${17+pos%5*18}" cy="${17+(pos/5|0)*18}" r="5" fill="#2463c9" stroke="#fff" stroke-width="1.4"/>`;
  return `<svg class="labB" viewBox="0 0 100 100" role="img" aria-label="Labirin">${x}</svg>`;
}
const menitan = ms => { const s = Math.max(0, Math.ceil(ms/1000)); return (s/60|0) + ":" + String(s%60).padStart(2, "0"); };
let detikBom = null;
tiap(() => { const w = document.querySelector(".jamBom"); if (!w || !state || !state.d || state.game !== "bom" || state.d.fase !== "main") { detikBom = null; return; } const s = batasLokal - performance.now(), k = Math.ceil(s/1000); w.textContent = menitan(s); w.classList.toggle("mepet", s < 30000); if (k !== detikBom && k <= 30 && k > 0) nada(k <= 10 ? 1300 : 950, 0, .05, .08, "square"); detikBom = k; }, 200);
PANGGUNG.bom = {
  aktif:(d, i) => d.fase === "siap" ? !d.siap[i] : d.fase === "main", kecil:(d, i) => i === d.teknisi ? "Teknisi" : "Pemandu",
  kabar(d) {
    if (d.usai) return ["Semua bom jinak!", "Kalian tim yang bahaya. Buat bomnya."];
    const aku = d.teknisi === saya; if (d.fase === "main") return [aku ? "Kamu pegang bomnya" : "Kamu pegang bukunya", aku ? "Ceritakan yang kamu lihat, ikuti arahannya." : "Tanya dia lihat apa, lalu kasih arahan."];
    if (d.fase === "jinak") return ["Bom " + (d.ke+1) + " jinak!", "Berikutnya kalian tukar peran."]; if (d.fase === "meledak") return ["Meledak!", d.sebab + " Jangan saling nyalahin, ya."]; return ["Bom " + (d.ke+1) + " dari 4", d.siap[saya] ? "Menunggu " + state.nama[1-saya] + " siap." : "Telepon atau pakai chat buat ngobrol."];
  },
  gambar(el, d) {
    if (!berubah(el, [d.n, d.fase, d.usai])) return;
    const lalu = el.dataset.fase, beresLalu = +el.dataset.beres; el.dataset.fase = d.fase; el.dataset.beres = d.beres.filter(x => x).length; const y = el.scrollTop; el.innerHTML = ""; const aku = d.teknisi === saya, kaki = elemen("div", "", "kaki");
    if (d.usai) { el.append(elemen("strong", "4 bom", "persen"), elemen("p", "Jinak dalam " + menitan(d.lama) + (d.ledakan ? ", setelah " + d.ledakan + " kali meledak." : ", tanpa sekali pun meledak."), "vonis")); return; }
    if (d.fase !== "main") {
      if (lalu === "main") { if (d.fase === "meledak") { BUNYI.ledak(); getar([80,40,200]); } else BUNYI.tangga(); }
      const judul = d.fase === "siap" ? "Bom " + (d.ke+1) : d.fase === "jinak" ? "Bom " + (d.ke+1) + " aman" : "Yah, meledak"; el.append(elemen("h2", judul));
      if (d.fase === "siap") { const p = elemen("div", "", "peranB"), a = elemen("div", "", aku ? "aku" : ""), b = elemen("div", "", aku ? "" : "aku"); a.append(elemen("h3", namaku(d.teknisi) + ": teknisi"), elemen("p", "Cuma kamu yang lihat dan pegang bomnya.".replace("kamu", aku ? "kamu" : "dia"))); b.append(elemen("h3", namaku(1-d.teknisi) + ": pemandu"), elemen("p", "Punya buku panduan, tapi nggak bisa lihat bomnya.")); p.append(a, b);
        el.append(p, elemen("p", "Isi bom: " + d.isi.map(j => NAMA_MODUL[j].toLowerCase()).join(", ") + ". Waktunya " + menitan(d.waktu*1000) + ", tiga kali salah meledak.")); const s = lanjutkan(d.siap[saya] ? "Menunggu dia" : "Siap", {tipe:"siap"}); s.disabled = d.siap[saya]; kaki.append(s); }
      else { el.append(elemen("p", d.fase === "jinak" ? "Tarik napas dulu. Yang berikutnya lebih susah." : "Coba lagi bom yang sama levelnya, isinya diacak ulang.", "vonis")); kaki.append(lanjutkan(d.fase === "jinak" ? "Bom berikutnya" : "Coba lagi", {tipe:"lanjut", n:d.n})); }
      el.append(kaki); return;
    }
    if (lalu === "main") { if (d.salah !== null) { BUNYI.beda(); getar(120); } else if (+el.dataset.beres > beresLalu) BUNYI.jawab(); else BUNYI.langkah(3); }
    const atas = elemen("div", "", "atasB"), ny = elemen("div", "", "nyawaB"); ny.setAttribute("aria-label", "Sisa kesempatan " + d.nyawa); ny.innerHTML = [0,1,2].map(i => `<svg class="${i < d.nyawa ? "" : "hilang"}" viewBox="0 0 28 28" aria-hidden="true"><path d="M14 24Q-2 13 6 6Q11 3 14 9Q17 3 22 6Q30 13 14 24Z" fill="#dd4b39"/></svg>`).join(""); atas.append(elemen("span", menitan(batasLokal - performance.now()), "jamBom"), elemen("span", d.beres.filter(x => x).length + " dari " + d.isi.length + " beres"), ny);
    const isi = elemen("div", "", "isiB"); d.isi.forEach((j, m) => isi.append(aku ? PANGGUNG.bom.modul(d, j, m) : PANGGUNG.bom.buku(d, j, m))); el.append(atas, isi);
  },
  modul(d, j, m) {
    const M = d.modul[m], x = elemen("div", "", "modulB" + (d.beres[m] ? " beres" : "") + (d.salah === m ? " salahB" : "")), h = elemen("h3", NAMA_MODUL[j]), kirim = (v, t) => { x.querySelectorAll("button").forEach(b => b.disabled = true); kirimAksi({tipe:"modul", m, v, t}); }; if (d.beres[m]) h.append(elemen("span", "Beres")); x.append(h);
    if (j === "kabel") { const g = elemen("div", "", "kabelB"); M.kabel.forEach((w, i) => { const p = M.putus.includes(i), b = tombol("", "", () => kirim(i)), y = i%2 ? 4 : 20; b.disabled = p; b.setAttribute("aria-label", "Kabel " + (i+1) + " " + w + (p ? ", putus" : "")); b.innerHTML = `<svg viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true">${[["#22283a",11],[WKABEL[w],7]].map(([c, t]) => `<path d="${p ? "M4 12Q40 " + y + " 84 15M116 9Q160 " + (24-y) + " 196 12" : "M4 12Q60 " + y + " 100 12T196 12"}" fill="none" stroke="${c}" stroke-width="${t}" stroke-linecap="round"/>`).join("")}</svg>`; g.append(b); }); x.append(g); }
    if (j === "simbol") { const g = elemen("div", "", "simbolB"); M.tombol.forEach(s => { const b = tombol("", M.sudah.includes(s) ? "sudah" : "", () => kirim(s)); b.innerHTML = simbolSvg(s); b.disabled = M.sudah.includes(s); g.append(b); }); x.append(g); }
    if (j === "angka") { const g = elemen("div", "", "angkaB"); M.tombol.forEach((n, i) => g.append(tombol(n, "", () => kirim(i, M.ke)))); x.append(elemen("p", "Tahap " + Math.min(3, M.ke+1) + " dari 3", "nomor"), elemen("div", M.layar, "layarB"), g); }
    if (j === "labirin") { const g = elemen("div", "", "arahB"), k = elemen("div", ""); k.innerHTML = labirinSvg(null, M.pos, M.tuju); ["Atas","Kanan","Bawah","Kiri"].forEach((n, i) => { const b = tombol("", "", () => kirim(i)); b.innerHTML = panahSvg(i*90); b.setAttribute("aria-label", n); g.append(b); }); x.append(elemen("p", "Bawa titik biru ke segitiga. Temboknya nggak kelihatan.", "nomor"), k, g); }
    return x;
  },
  buku(d, j, m) {
    const B = d.buku[m], x = elemen("div", "", "bukuB" + (d.beres[m] ? " beres" : "")); x.append(elemen("h3", NAMA_MODUL[j] + (d.beres[m] ? " (beres)" : "")));
    if (j === "kabel") { const o = elemen("ol", ""); B.forEach(([s, p]) => o.append(elemen("li", s ? "Kalau " + s + ", " + p + "." : "Kalau tidak ada yang cocok, " + p + "."))); x.append(elemen("p", "Baca dari atas, pakai aturan pertama yang cocok."), o); }
    if (j === "simbol") { const g = elemen("div", "", "kolomB"); B.forEach(k => { const c = elemen("div", ""); c.innerHTML = k.map(simbolSvg).join(""); g.append(c); }); x.append(elemen("p", "Cari kolom yang punya keempat simbolnya. Tekan urut dari atas ke bawah."), g); }
    if (j === "angka") { const t = elemen("table", ""), h = elemen("tr", ""); h.append(...["Layar","Tahap 1","Tahap 2","Tahap 3"].map(q => elemen("th", q))); t.append(h); for (let l = 0; l < 4; l++) { const r = elemen("tr", ""); r.append(elemen("th", l+1), ...B.map(q => elemen("td", q[l][0] === "posisi" ? "urutan ke-" + q[l][1] : "angka " + q[l][1]))); t.append(r); } x.append(elemen("p", "Lihat angka di layarnya, lalu tekan tombol di urutan atau berangka ini."), t); }
    if (j === "labirin") { const k = elemen("div", ""); k.innerHTML = labirinSvg(B); x.append(elemen("p", "Garis tebal itu tembok. Tanya dia ada di kotak mana dan mau ke mana."), k); }
    return x;
  }
};

/* ===== KATA RAHASIA ===== */
let ketikK = "", kunciK = null;
function tekanK(c) {
  const d = state && state.d; if (!d || state.game !== "kata" || d.fase !== "main" || d.poin[saya] !== null || $("panggung").dataset.kirim === kunciK) return;
  if (c === "Hapus") ketikK = ketikK.slice(0, -1); else if (c === "Tebak") {
    const t = ketikK, sudah = d.tebak[saya].some(x => x.t === t), pesan = t.length < 5 ? "Hurufnya belum lima." : !/[AIUEO]/.test(t) ? "Harus ada huruf hidupnya." : sudah ? "Kata itu sudah kamu coba." : ""; if (pesan) { $("pesan").textContent = pesan; BUNYI.beda(); return; }
    $("panggung").dataset.kirim = kunciK; kirimAksi({tipe:"tebak", t, ke:d.ke, n:d.tebak[saya].length}); return;
  } else if (ketikK.length < 5) ketikK += c; BUNYI.langkah(ketikK.length); PANGGUNG.kata.isi();
}
addEventListener("keydown", e => { if (!state || state.game !== "kata" || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || document.querySelector("dialog[open]")) return; const c = e.key === "Backspace" ? "Hapus" : e.key === "Enter" ? "Tebak" : /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : null; if (c) { e.preventDefault(); tekanK(c); } });
PANGGUNG.kata = {
  aktif:(d, i) => d.fase === "main" && d.poin[i] === null, nilai:(d, i) => [d.skor[i], "poin"], kecil:(d, i) => d.poin[i] === null ? "Tebakan ke-" + (d.tebak[i].length+1) : d.poin[i] ? "Ketemu, +" + d.poin[i] : "Belum ketemu",
  kabar(d) { if (d.usai) return kabarUsai(d); if (d.fase === "buka") return ["Ronde " + (d.ke+1) + " selesai", "Makin sedikit tebakan, makin besar poinnya."]; return [d.poin[saya] === null ? "Ronde " + (d.ke+1) + " dari 3" : "Menunggu " + state.nama[1-saya], d.poin[saya] === null ? "Hijau: pas. Kuning: ada, tapi salah tempat." : d.poin[saya] ? "Ketemu! Kamu dapat " + d.poin[saya] + " poin." : "Kesempatanmu habis."]; },
  gambar(el, d) {
    const kunci = window.kodeRoom + "/" + d.ke + "/" + d.tebak[saya].length; if (!berubah(el, [d.ke, d.fase, d.tebak.map(t => t.length), d.usai])) return;
    const lama = +el.dataset.punyaku, baru = el.dataset.ronde === String(d.ke) && d.tebak[saya].length > lama; if (kunciK !== kunci) { kunciK = kunci; ketikK = ""; } el.dataset.punyaku = d.tebak[saya].length; el.dataset.ronde = d.ke; el.innerHTML = "";
    const dua = elemen("div", "", "duaK"); [saya, 1-saya].forEach(i => { const x = elemen("div", "", i === saya ? "" : "kecilK"), g = elemen("div", "", "petiK"); x.append(elemen("p", i === saya ? "Katamu" : "Kata " + state.nama[i]), g);
      for (let b = 0; b < 6; b++) for (let k = 0; k < 5; k++) { const q = d.tebak[i][b], c = elemen("i", q && q.t ? q.t[k] : "", q ? "h" + q.h[k] : ""); if (i === saya && baru && b === d.tebak[i].length-1) { c.classList.add("baru"); c.style.animationDelay = k*.12 + "s"; setTimeout(() => BUNYI.langkah(q.h[k]*2), k*120); } g.append(c); } x.append(elemen("p", d.kata[i] ? "Jawabannya " + d.kata[i] : "", "kunciK")); dua.append(x); }); el.append(dua);
    if (d.fase === "main" && d.poin[saya] === null) { const nilai = {}; d.tebak[saya].forEach(q => [...q.t].forEach((c, k) => nilai[c] = Math.max(nilai[c] ?? 0, q.h[k]))); const p = elemen("div", "", "papanK"); ["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"].forEach((r, n) => { const x = elemen("div", ""); if (n === 2) x.append(tombol("Tebak", "lebarK", () => tekanK("Tebak"))); [...r].forEach(c => x.append(tombol(c, nilai[c] === undefined ? "" : "h" + nilai[c], () => tekanK(c)))); if (n === 2) x.append(tombol("Hapus", "lebarK", () => tekanK("Hapus"))); p.append(x); }); el.append(p); PANGGUNG.kata.isi(); }
    if (baru && d.poin[saya]) setTimeout(() => BUNYI.tangga(), 650);
    if (d.fase === "buka") { const k = elemen("div", "", "kaki"); k.append(elemen("span", ""), lanjutkan("Ronde berikutnya", {tipe:"lanjut", ke:d.ke})); el.append(k); }
  },
  isi() { const d = state.d, g = $("panggung").querySelectorAll(".petiK")[0]; if (!g) return; const b = d.tebak[saya].length; for (let k = 0; k < 5; k++) { const c = g.children[b*5+k]; if (c) { c.textContent = ketikK[k] || ""; c.className = ketikK[k] ? "isi" : ""; } } }
};

/* ===== ADU CEPAT ===== */
const JENIS_C = { urut:["Urut angka","Ketuk 1 sampai 16 berurutan."], beda:["Cari yang beda","Ketuk kotak yang warnanya beda sendiri."], hitung:["Hitung kilat","Pilih jawaban yang benar."], tinta:["Warna tinta","Pilih warna hurufnya, bukan tulisannya."] };
const dtk = ms => (ms/1000).toFixed(2).replace(".", ",") + " dtk";
let lombaC = null;
tiap(() => { const c = lombaC; if (!c || !state || state.game !== "cepat" || state.d.fase !== "main" || c.selesai) return; const t = performance.now() - c.awal; if (t < 0) { const n = Math.ceil(-t/1000); if (c.hitung !== n && n <= 3) { c.hitung = n; const e = document.querySelector(".hitungC"); if (e) e.textContent = n; nada(520, 0, .12, .16); } return; } if (!c.mulai) { c.mulai = true; nada(1040, 0, .3, .18); PANGGUNG.cepat.soal(); } const e = document.querySelector(".jamC"); if (e) e.textContent = dtk(t + c.salah*1000); }, 50);
PANGGUNG.cepat = {
  aktif:(d, i) => d.fase === "main" ? !d.sudah[i] : !d.siap[i], nilai:(d, i) => [d.skor[i], "poin"], kecil:(d, i) => d.fase === "main" ? (d.sudah[i] ? "Selesai" : "Lagi ngerjain") : d.usai ? "Selesai" : d.siap[i] ? "Siap" : "Belum siap",
  kabar(d) { if (d.usai) return kabarUsai(d); if (d.fase === "main") return [d.sudah[saya] ? "Menunggu " + state.nama[1-saya] : "Ronde " + (d.ke+1) + " dari 7", d.sudah[saya] ? "Waktunya dibuka kalau kalian berdua selesai." : "Salah ketuk tambah 1 detik."]; if (d.fase === "buka") return [d.juara < 0 ? "Sama persis!" : d.juara === saya ? "Kamu lebih cepat!" : state.nama[d.juara] + " lebih cepat", d.siap[saya] ? "Menunggu " + state.nama[1-saya] + " siap." : "Siap buat yang berikutnya?"]; return ["Adu cepat", d.siap[saya] ? "Menunggu " + state.nama[1-saya] + " siap." : "Mulainya barengan setelah kalian berdua siap."]; },
  gambar(el, d) {
    if (!berubah(el, [d.ke, d.fase, d.siap[saya], d.sudah[saya], d.usai])) return;
    if (d.fase === "siap") lombaC = null;
    el.innerHTML = ""; const garis = elemen("div", "", "langkah"); garis.style.gridTemplateColumns = "repeat(7,1fr)"; for (let i = 0; i < 7; i++) garis.append(elemen("i", "", i < d.ke || d.usai || d.fase === "buka" && i === d.ke ? "cocok" : i === d.ke ? "kini" : "")); el.append(garis);
    if (d.fase === "main") {
      if (d.sudah[saya]) { const h = d.hasil[saya]; el.append(elemen("h2", "Selesai dalam " + dtk(h.ms)), elemen("p", h.salah ? "Termasuk " + h.salah + " detik penalti." : "Tanpa salah sama sekali.", "vonis")); return; }
      const k = window.kodeRoom + "/" + d.ke + "/" + d.skor; if (!lombaC || lombaC.k !== k) lombaC = { k, awal:batasLokal - 60000, salah:0, langkah:0 }; lombaC.d = d; if (lombaC.mulai) return PANGGUNG.cepat.soal();
      el.append(elemen("h2", JENIS_C[d.jenis][0]), elemen("p", JENIS_C[d.jenis][1]), elemen("div", "", "hitungC")); return;
    }
    if (d.hasil) { const x = elemen("div", "", "hasilC"); el.append(elemen("h2", d.usai ? "Hasil akhir " + d.skor[saya] + " : " + d.skor[1-saya] : JENIS_C[lombaC && lombaC.d && lombaC.d.ke === d.ke ? lombaC.d.jenis : d.jenis][0])); [saya, 1-saya].forEach(i => { const h = d.hasil[i], p = elemen("p", "", d.juara === i ? "menang" : ""); p.innerHTML = titikPion(i); p.append(elemen("b", namaku(i)), elemen("span", h.salah ? h.salah + " salah" : ""), elemen("strong", h.habis ? "Waktu habis" : dtk(h.ms))); x.append(p); }); el.append(x); if (el.dataset.bunyi !== String(d.ke) && !d.usai) { el.dataset.bunyi = d.ke; d.juara === saya ? BUNYI.jawab() : BUNYI.beda(); } }
    if (d.usai) return;
    const j = JENIS_C[d.jenis]; if (!d.hasil) el.append(elemen("h2", "Tujuh ronde, siapa paling cepat?")); const k = elemen("div", "", "kaki"), s = lanjutkan(d.siap[saya] ? "Menunggu dia" : "Siap", {tipe:"siap", ke:d.ke}); s.disabled = d.siap[saya]; k.append(elemen("p", "Berikutnya: " + j[0] + ". " + j[1]), s); el.append(k);
  },
  soal() {
    const c = lombaC, d = c.d, S = d.soal, el = $("panggung"), garis = el.querySelector(".langkah"); el.innerHTML = ""; const atas = elemen("div", "", "atasC"), jam = elemen("b", "", "jamC"), maju = elemen("span", ""); atas.append(elemen("span", JENIS_C[d.jenis][1]), maju, jam); el.append(garis, atas);
    const isi = elemen("div", ""); el.append(isi);
    const total = d.jenis === "urut" ? 16 : S.length, benar = () => { c.langkah++; BUNYI.langkah(c.langkah%8); if (c.langkah >= total) { c.selesai = true; const ms = Math.round(performance.now() - c.awal); isi.style.pointerEvents = "none"; BUNYI.jawab(); kirimAksi({tipe:"selesai", ke:d.ke, ms, salah:c.salah}); } else if (d.jenis !== "urut") lukis(); maju.textContent = c.langkah + "/" + total; }, salah = b => { c.salah++; BUNYI.beda(); getar(50); b.classList.remove("keliruC"); void b.offsetWidth; b.classList.add("keliruC"); };
    const cepatT = (teks, kelas, f) => { const b = elemen("button", teks, kelas); b.type = "button"; b.onpointerdown = e => { e.preventDefault(); f(b); }; b.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(b); } }; return b; };
    const lukis = () => { isi.innerHTML = ""; const q = S[c.langkah];
      if (d.jenis === "urut") { const g = elemen("div", "", "gridC"); g.style.gridTemplateColumns = "repeat(4,1fr)"; S.forEach(n => g.append(cepatT(n+1, n < c.langkah ? "sudah" : "", b => { if (n < c.langkah) return; if (n === c.langkah) { b.className = "sudah"; benar(); } else salah(b); }))); isi.append(g); }
      if (d.jenis === "beda") { const g = elemen("div", "", "gridC warnaC"); g.style.gridTemplateColumns = `repeat(${q.s},1fr)`; for (let i = 0; i < q.s*q.s; i++) { const b = cepatT("", "", x => i === q.i ? benar() : salah(x)); b.setAttribute("aria-label", "Kotak " + (i+1)); b.style.background = `hsl(${q.h} 62% ${52 + (i === q.i ? q.t : 0)}%)`; g.append(b); } isi.append(g); }
      if (d.jenis === "hitung") { const g = elemen("div", "", "opsiC"); q.o.forEach(o => g.append(cepatT(o, "", b => o === q.h ? benar() : salah(b)))); isi.append(elemen("p", q.t.replace("x", "×"), "soalC"), g); }
      if (d.jenis === "tinta") { const g = elemen("div", "", "opsiC"), t = elemen("p", NWK[q[0]].toUpperCase(), "soalC"); t.style.color = ["#dd4b39","#c08a00","#2d7a52","#2463c9"][q[1]]; NWK.forEach((n, w) => g.append(cepatT(n[0].toUpperCase() + n.slice(1), "", b => w === q[1] ? benar() : salah(b)))); isi.append(t, g); } };
    lukis(); maju.textContent = c.langkah + "/" + total;
  }
};
