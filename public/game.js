const tiap = (f, ms) => addEventListener("DOMContentLoaded", () => setInterval(f, ms));   // menunggu skrip utama siap
/* ===== DAFTAR GAME & GAMBARNYA ===== */
const bulatan = (x, y, r, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${w}" stroke="#22283a" stroke-width="1.2"/>`;
const hati = (x, y, s, w) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6C-9-1-5-8 0-3.4C5-8 9-1 0 6Z" fill="${w}" stroke="#22283a" stroke-width="${1.2/s}" stroke-linejoin="round"/>`;
const DAFTAR = {
  ular:{ nama:"Ular Tangga", ket:"Digigit ular? Jawab jujur", latar:"#a9d6bd", seni:() => `<g transform="translate(6 2) scale(1.28)">${gambarTangga({x:6,y:30},{x:19,y:4})}${gambarUlar({x:52,y:9},{x:23,y:28}, KULIT[2])}</g>` },
  kompak:{ nama:"Seberapa Kompak", ket:"10 pertanyaan, jawab barengan", latar:"#f3a48d", seni:() => `<path d="M8 8H42V28H24L16 35V28H8Z" fill="#fffaf0" stroke="#22283a" stroke-width="1.4" stroke-linejoin="round"/><path d="M38 17H72V37H64V43L56 37H38Z" fill="#f5c13d" stroke="#22283a" stroke-width="1.4" stroke-linejoin="round"/>${hati(25,18,1,"#dd4b39")}${hati(55,27,1,"#dd4b39")}` },
  gambar:{ nama:"Tebak Gambar", ket:"Gantian gambar dan nebak", latar:"#f8d873", seni:() => `<rect x="12" y="6" width="46" height="34" rx="2" fill="#fffaf0" stroke="#22283a" stroke-width="1.4"/><path d="M19 32Q19 20 27 20T37 30Q41 18 49 25" fill="none" stroke="#2463c9" stroke-width="2.6" stroke-linecap="round"/><g transform="translate(49 25) rotate(48)"><path d="M0 0L-3.4-8H3.4Z" fill="#fbdcae" stroke="#22283a" stroke-width="1.1"/><path d="M-3.4-8H3.4V-24H-3.4Z" fill="#dd4b39" stroke="#22283a" stroke-width="1.2"/></g>` },
  empat:{ nama:"Empat Sejajar", ket:"Jejerkan 4 keping duluan", latar:"#a9c9e8", seni:() => `<rect x="11" y="4" width="58" height="38" rx="4" fill="#1d3557" stroke="#22283a" stroke-width="1.2"/>` + [0,1,2].map(b => [0,1,2,3,4].map(k => bulatan(18+k*11, 11+b*12, 4.3, ["__o__","_ob__","obbo_"][b][k] === "o" ? "#e8832a" : ["__o__","_ob__","obbo_"][b][k] === "b" ? "#2463c9" : "#fbf4e2")).join("")).join("") },
  kartu:{ nama:"Cari Pasangan", ket:"Buka kartu, ingat tempatnya", latar:"#d9b8e0", seni:() => `<g stroke="#22283a" stroke-width="1.3"><rect x="14" y="9" width="21" height="29" rx="3" fill="#dd4b39" transform="rotate(-9 24 24)"/><rect x="45" y="8" width="21" height="29" rx="3" fill="#fffaf0" transform="rotate(8 55 23)"/></g>${hati(24.5,24,.9,"#f5c13d")}${hati(55.5,23,1.1,"#dd4b39")}` },
  suit:{ nama:"Suit Tantangan", ket:"Yang kalah kena tantangan", latar:"#b9dfe3", seni:() => `<path d="M7 31Q5 21 14 18T29 23Q32 33 23 36T7 31Z" fill="#a8a294" stroke="#22283a" stroke-width="1.4"/><path d="M53 13L70 9L74 31L57 35Z" fill="#fff" stroke="#22283a" stroke-width="1.4" stroke-linejoin="round"/><path d="M58 19L68 16.5M59 24L69 21.5" stroke="#2463c9" stroke-width="1.2"/><g fill="none" stroke="#22283a" stroke-linecap="round"><path d="M36 7L46 31M48 7L38 31" stroke-width="2.6"/><circle cx="36.5" cy="35" r="4" stroke="#dd4b39" stroke-width="2.6"/><circle cx="47.5" cy="35" r="4" stroke="#dd4b39" stroke-width="2.6"/></g>` }
};
function ubinGame(id, saatKlik) {
  const g = DAFTAR[id], b = document.createElement("button"); b.className = "ubin"; b.dataset.game = id; b.type = "button";
  b.innerHTML = `<svg viewBox="0 0 80 46" style="background:${g.latar}" aria-hidden="true">${g.seni()}</svg>`;
  const t = elemen("span", ""); t.append(elemen("b", g.nama), elemen("small", g.ket)); b.append(t); b.onclick = () => saatKlik(id); return b;
}

/* ===== KERANGKA ===== */
let lainTampil = null, usaiLain = null, batasLokal = 0;
const namaku = i => i === saya ? "Kamu" : state.nama[i];
const titikPion = i => `<svg class="pionKecil" viewBox="-3.4 -5 6.8 9.4" aria-hidden="true">${bentukPion(PION[i])}</svg>`;
const tombol = (teks, kelas, f) => { const b = elemen("button", teks, kelas); b.type = "button"; b.onclick = f; return b; };
const berubah = (el, kunci) => el.dataset.kunci !== String(kunci) && (el.dataset.kunci = kunci, true);
function gambarLain(g) {
  const d = state.d, P = PANGGUNG[g], el = $("panggung"), s = state.skorGame || [0,0];
  if (lainTampil !== window.kodeRoom + g) { lainTampil = window.kodeRoom + g; usaiLain = null; el.innerHTML = ""; for (const k of Object.keys(el.dataset)) delete el.dataset[k]; el.className = "lembar p-" + g; }
  if (P.gambar(el, d)) return;                     // animasi masih jalan, kabar menyusul
  if (usaiLain === false && d.usai) { if (d.gagal) BUNYI.kalah(); else { g === "kompak" || d.menang === saya || d.menang === null ? BUNYI.menang() : BUNYI.kalah(); konfeti(); } }
  usaiLain = d.usai;
  $("pemain").innerHTML = "";
  state.nama.forEach((_, i) => {
    const x = elemen("div", "", !d.usai && P.aktif(d, i) ? "aktif" : ""), info = elemen("p", ""), n = P.nilai && P.nilai(d, i);
    x.innerHTML = titikPion(i); info.append(elemen("b", namaku(i)), elemen("small", P.kecil ? P.kecil(d, i) : "Menang: " + s[i])); x.append(info);
    if (n) { const k = elemen("span", n[0]); k.prepend(elemen("small", n[1])); x.append(k); }
    $("pemain").append(x);
  });
  const [a, b] = P.kabar(d); $("giliran").textContent = a; $("pesan").textContent = b;
  $("btnUlang").classList.toggle("sembunyi", !d.usai);
}
const kabarUsai = d => [d.menang === null ? "Seri!" : d.menang === saya ? "Kamu menang!" : state.nama[d.menang] + " menang!", ""];
const kabarGiliran = (d, x) => d.usai ? kabarUsai(d) : [d.giliran === saya ? "Giliran kamu" : "Giliran " + state.nama[d.giliran], x];

/* ===== SEBERAPA KOMPAK ===== */
const PANGGUNG = {};
PANGGUNG.kompak = {
  aktif:(d, i) => d.fase === "pilih" && !d.sudah[i],
  kecil:(d, i) => d.usai ? "Selesai" : d.fase === "buka" ? "Sudah pilih" : d.sudah[i] ? "Sudah pilih" : "Lagi mikir",
  kabar(d) {
    const c = d.hasil.filter(x => x).length;
    if (d.usai) return [c*10 + "% kompak", ""];
    if (d.fase === "buka") return d.hasil[d.ke] ? ["Sehati!", "Pilihan kalian sama."] : ["Beda, nih", "Coba jelaskan alasannya."];
    return [d.sudah[saya] ? "Menunggu " + state.nama[1-saya] : "Pilih satu", d.sudah[1-saya] && !d.sudah[saya] ? state.nama[1-saya] + " sudah memilih." : "Jawabannya dibuka kalau kalian berdua sudah memilih."];
  },
  gambar(el, d) {
    if (!berubah(el, [d.ke, d.fase, d.pilih, d.usai])) return;
    const lalu = el.dataset.fase; el.dataset.fase = d.fase + d.ke; el.innerHTML = "";
    const garis = elemen("div", "", "langkah"); for (let i = 0; i < 10; i++) garis.append(elemen("i", "", i < d.hasil.length ? (d.hasil[i] ? "cocok" : "beda") : i === d.ke ? "kini" : "")); el.append(garis);
    if (d.usai) {
      const c = d.hasil.filter(x => x).length;
      el.append(elemen("strong", c*10 + "%", "persen"), elemen("p", c >= 9 ? "Ini sih satu otak dibagi dua." : c >= 7 ? "Kompak banget. Pertahankan!" : c >= 5 ? "Lumayan sehati, sisanya bahan obrolan." : c >= 3 ? "Beda itu seru, asal mau dengar." : "Kutub utara dan selatan. Makanya saling tarik.", "vonis"));
      if (d.beda.length) { el.append(elemen("h3", "Yang kalian jawab beda")); d.beda.forEach(b => { const x = elemen("div", "", "bedaan"); x.append(elemen("b", b.t));
        [0,1].forEach(i => { const p = elemen("p", ""); p.innerHTML = titikPion(i); p.append(namaku(i) + ": " + b.o[b.p[i]]); x.append(p); }); el.append(x); }); }
      return;
    }
    el.append(elemen("p", "Pertanyaan " + (d.ke+1) + " dari 10", "nomor"), elemen("h2", d.soal.t));
    const o = elemen("div", "", "opsi");
    d.soal.o.forEach((t, v) => {
      const b = tombol(t, "opsi" + v + (d.pilih[saya] === v ? " dipilih" : ""), () => { BUNYI.langkah(v*4); o.querySelectorAll("button").forEach(x => x.disabled = true); b.classList.add("dipilih"); kirimAksi({tipe:"pilih", ke:d.ke, v}); });
      b.disabled = d.pilih[saya] !== null;
      if (d.fase === "buka") { const p = elemen("div", "", "pemilih"); p.innerHTML = [0,1].filter(i => d.pilih[i] === v).map(titikPion).join(""); b.append(p); if (!p.innerHTML) b.classList.add("sepi"); }
      o.append(b);
    });
    el.append(o);
    if (d.fase === "buka") {
      const c = d.hasil[d.ke]; if (lalu && lalu !== "buka"+d.ke) c ? BUNYI.jawab() : BUNYI.beda();
      const kaki = elemen("div", "", "kaki"); kaki.append(elemen("strong", c ? "Sehati!" : "Beda!", c ? "cocok" : "beda"), tombol(d.ke === 9 ? "Lihat hasil" : "Lanjut", "utama", () => kirimAksi({tipe:"lanjut", ke:d.ke}))); el.append(kaki);
    }
  }
};

/* ===== SUIT ===== */
const TANGAN = [["✊","Batu"],["✌️","Gunting"],["✋","Kertas"]];
let bukaSuit = [0, 0];
const suitTutup = d => d.fase === "buka" && bukaSuit[0] === d.ronde && performance.now() - bukaSuit[1] < 950;   // hasil ditahan sampai animasi selesai
PANGGUNG.suit = {
  aktif:(d, i) => d.fase === "pilih" && !d.sudah[i], nilai:(d, i) => [d.skor[i] - (suitTutup(d) && d.hasil === i ? 1 : 0), "poin"],
  kabar(d) {
    if (d.usai) return kabarUsai(d);
    if (suitTutup(d)) return ["Batu, gunting...", ""];
    if (d.fase === "buka") return [d.hasil < 0 ? "Seri!" : d.hasil === saya ? "Poin buat kamu" : "Poin buat " + state.nama[d.hasil], ""];
    return [d.sudah[saya] ? "Menunggu " + state.nama[1-saya] : "Pilih tanganmu", "Yang duluan dapat 3 poin menang."];
  },
  gambar(el, d) {
    if (!berubah(el, [d.ronde, d.fase, d.pilih, d.sudah, d.tantangan])) return;
    el.innerHTML = "";
    if (d.fase === "buka") { bukaSuit = [d.ronde, performance.now()]; setTimeout(gambar, 1000); }
    const adu = elemen("div", "", "adu" + (d.fase === "buka" ? " buka" : ""));
    [1-saya, saya].forEach(i => {
      const x = elemen("div", "", "tangan" + (i === saya ? " aku" : "") + (d.fase !== "pilih" && d.hasil >= 0 ? (d.hasil === i ? " menang" : " kalah") : "") + (d.fase === "pilih" && d.sudah[i] ? " siap" : ""));
      const t = d.pilih[i], isi = elemen("span", d.fase !== "usai" ? "✊" : TANGAN[t][0]); if (d.fase === "buka") setTimeout(() => { isi.textContent = TANGAN[t][0]; x.lastChild.textContent = TANGAN[t][1]; }, 880); x.append(elemen("b", namaku(i)), isi, elemen("small", d.fase === "buka" ? "..." : d.fase === "pilih" ? (i === saya && t !== null ? TANGAN[t][0] + " " + TANGAN[t][1] : d.sudah[i] ? "Siap" : "Belum pilih") : TANGAN[t][1])); adu.append(x);
    });
    el.append(adu);
    if (d.fase === "buka") { [0,1,2].forEach(i => setTimeout(() => BUNYI.langkah(i), i*280)); setTimeout(() => d.hasil < 0 ? BUNYI.beda() : d.hasil === saya ? BUNYI.jawab() : BUNYI.beda(), 1000); }
    if (d.fase === "pilih") { const p = elemen("div", "", "pilihTangan"); TANGAN.forEach(([e, n], v) => { const b = tombol(e, d.pilih[saya] === v ? "dipilih" : "", () => { BUNYI.langkah(v*3); p.querySelectorAll("button").forEach(x => x.disabled = true); b.classList.add("dipilih"); kirimAksi({tipe:"pilih", ronde:d.ronde, v}); }); b.append(elemen("small", n)); b.disabled = d.pilih[saya] !== null; p.append(b); }); el.append(p); }
    if (d.usai) { const t = elemen("div", "", "tantangan"); t.append(elemen("small", "Tantangan buat " + (d.menang === saya ? state.nama[1-saya] : "kamu")), elemen("strong", d.tantangan)); if (d.menang === saya) t.append(tombol("Ganti tantangan", "kedua", () => kirimAksi({tipe:"acak"}))); el.append(t); }
  }
};

/* ===== EMPAT SEJAJAR ===== */
PANGGUNG.empat = {
  aktif:(d, i) => d.giliran === i, kabar:d => kabarGiliran(d, "Jejerkan 4 keping: datar, tegak, atau miring."),
  gambar(el, d) {
    if (!el.firstChild) {
      el.innerHTML = `<div class="rangka"><svg viewBox="0 0 70 60" aria-hidden="true"><defs><mask id="lubang"><rect width="70" height="60" fill="#fff"/>${[...Array(42).keys()].map(i => `<circle cx="${i%7*10+5}" cy="${(i/7|0)*10+5}" r="4" fill="#000"/>`).join("")}</mask></defs><rect width="70" height="60" fill="#13243e"/><g id="keping"></g><rect width="70" height="60" fill="#f5c13d" mask="url(#lubang)"/><g id="garisMenang"></g></svg><div class="kolom"></div></div>`;
      for (let k = 0; k < 7; k++) { const b = tombol("", "", () => { const x = state.d; if (x.giliran !== saya || x.usai || x.papan[k] !== -1) return; el.querySelectorAll(".kolom button").forEach(q => q.disabled = true); kirimAksi({tipe:"jatuh", k, n:x.n}); }); b.setAttribute("aria-label", "Kolom " + (k+1)); el.querySelector(".kolom").append(b); }
      el.dataset.n = -1;
    }
    el.style.setProperty("--ku", PION[saya]);
    el.querySelectorAll(".kolom button").forEach((b, k) => b.disabled = d.usai || d.giliran !== saya || d.papan[k] !== -1);
    if (+el.dataset.n === d.n && !d.usai) return;
    const baru = +el.dataset.n >= 0 && d.n === +el.dataset.n + 1; if (+el.dataset.n === d.n && el.dataset.usai) return;
    el.dataset.n = d.n; d.usai ? el.dataset.usai = 1 : delete el.dataset.usai;
    $("keping").innerHTML = d.papan.map((p, i) => p < 0 ? "" : `<g ${baru && i === d.akhir ? `class="jatuh" style="--dari:${-((i/7|0)*10+10)}px;animation-duration:${.28+(i/7|0)*.07}s"` : ""}><circle cx="${i%7*10+5}" cy="${(i/7|0)*10+5}" r="4.4" fill="${PION[p]}"/><circle cx="${i%7*10+5}" cy="${(i/7|0)*10+5}" r="2.7" fill="none" stroke="#fff6" stroke-width=".7"/></g>`).join("");
    $("garisMenang").innerHTML = d.garis.map(i => `<circle cx="${i%7*10+5}" cy="${(i/7|0)*10+5}" r="4" fill="none" stroke="#fff" stroke-width="1.2"/>`).join("");
    if (baru) setTimeout(() => BUNYI.keping(), 230+(d.akhir/7|0)*60);
  }
};

/* ===== CARI PASANGAN ===== */
const ISI_KARTU = ["🍜","🛵","🌙","🐱","🌻","🍉","🎸","☕","💌","🏖️"], NAMA_KARTU = ["mi","motor","bulan","kucing","bunga","semangka","gitar","kopi","surat cinta","pantai"];
PANGGUNG.kartu = {
  aktif:(d, i) => d.giliran === i, nilai:(d, i) => [d.skor[i], "pasang"],
  kabar:d => kabarGiliran(d, d.tahan ? "Belum cocok. Ingat tempatnya!" : d.giliran === saya ? "Buka dua kartu. Kalau cocok, jalan lagi." : "Perhatikan kartu yang dibuka."),
  gambar(el, d) {
    if (!el.firstChild) { const m = elemen("div", "", "meja"); for (let i = 0; i < 20; i++) { const b = tombol("", "kartu", () => { if (state.d.giliran === saya && !state.d.tahan && state.d.isi[i] === null) { b.classList.add("tekan"); kirimAksi({tipe:"buka", i}); } }); b.innerHTML = "<i></i><i></i>"; m.append(b); } el.append(m); el.dataset.skor = ""; }
    let dibuka = false;
    el.querySelectorAll(".kartu").forEach((b, i) => {
      const x = d.isi[i], buka = x !== null; if (buka && !b.classList.contains("buka")) dibuka = true;
      if (buka) b.lastChild.textContent = ISI_KARTU[x];
      b.classList.toggle("buka", buka); b.classList.remove("tekan"); b.classList.toggle("bisa", d.giliran === saya && !d.tahan && !buka && !d.usai);
      b.style.setProperty("--milik", d.milik[i] < 0 ? "transparent" : PION[d.milik[i]]); b.classList.toggle("dimiliki", d.milik[i] >= 0);
      b.setAttribute("aria-label", "Kartu " + (i+1) + (buka ? ", " + NAMA_KARTU[x] : ", tertutup"));
    });
    const skor = d.skor.join(); if (el.dataset.skor && el.dataset.skor !== skor && !d.usai) setTimeout(() => BUNYI.jawab(), 250); else if (dibuka) BUNYI.kartu(); el.dataset.skor = skor;
  }
};

/* ===== TEBAK GAMBAR ===== */
const TINTA = ["#22283a","#dd4b39","#e8832a","#f5c13d","#3f9a6b","#2463c9","#8a4fa3","#ffffff"], NAMA_TINTA = ["hitam","merah","oranye","kuning","hijau","biru","ungu","penghapus"], KUAS = [6,14,34];
const gl = { ronde:-1, kv:-1, data:[], antre:[], warna:0, kuas:0, kirim:[], s:0 };
const infoGores = () => state && state.game === "gambar" ? [gl.ronde, gl.kv, gl.data.length] : undefined;
function coret(g) { const c = $("kanvas"); if (!c) return; const x = c.getContext("2d"), p = g.p; x.strokeStyle = TINTA[g.w]; x.lineWidth = KUAS[g.u]; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(p[0], p[1]*.75); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i+1]*.75); x.stroke(); }
function ulangKanvas() { gl.antre = []; const c = $("kanvas"); if (!c) return; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 1000, 750); gl.data.forEach(coret); }
function majuCoret() {                             // goresan lawan digambar bertahap supaya terlihat mengalir
  let jatah = Math.max(2, Math.ceil(gl.antre.reduce((n, g) => n + g.p.length/2, 0)/22));
  while (jatah > 0 && gl.antre.length) { const g = gl.antre[0], n = Math.min(jatah, g.p.length/2-1); coret({ ...g, p:g.p.slice(0, n*2+2) }); jatah -= n; if (n >= g.p.length/2-1) gl.antre.shift(); else g.p = g.p.slice(n*2); }
  if (gl.antre.length) requestAnimationFrame(majuCoret); else gl.jalan = false;
}
function terimaGores(d) {
  const juru = d.juru === saya, ganti = gl.ronde !== d.ronde;
  if (ganti || gl.kv !== d.kv) {
    const lokal = juru && !ganti; gl.ronde = d.ronde; gl.kv = d.kv;
    if (lokal && !gl.muatUlang) return;            // juru gambar sudah menerapkan perubahannya sendiri
    gl.data = d.gores; gl.kirim = []; gl.s = d.gores.reduce((m, g) => Math.max(m, g.s+1), 0); gl.perlu = true; return;
  }
  if (juru || !d.gores.length || d.dari > gl.data.length) return;
  const baru = d.gores.slice(gl.data.length - d.dari); gl.data.push(...baru); gl.antre.push(...baru.map(g => ({ ...g })));
  if (!gl.jalan) { gl.jalan = true; requestAnimationFrame(majuCoret); }
}
function kirimGores() { if (gl.kirim.length) { const b = gl.kirim; gl.kirim = []; kirimAksi({tipe:"gores", ronde:gl.ronde, b}); } }
function pasangKanvas(c) {
  let kini = null, tunda;
  const letak = e => { const r = c.getBoundingClientRect(), j = v => Math.round(Math.min(1, Math.max(0, v))*1000); return [j((e.clientX-r.left)/r.width), j((e.clientY-r.top)/r.height)]; };
  const setor = () => { if (kini && kini.p.length >= 4) { const g = { ...kini, p:[...kini.p] }; gl.data.push(g); gl.kirim.push(g); kini.p = kini.p.slice(-2); } kirimGores(); };
  const boleh = () => state.d && state.d.juru === saya && state.d.fase === "gambar";
  c.onpointerdown = e => { if (!boleh() || kini) return; e.preventDefault(); c.setPointerCapture(e.pointerId); const [x, y] = letak(e); kini = { w:gl.warna, u:gl.kuas, s:gl.s++, p:[x, y, x, y], id:e.pointerId }; coret(kini); tunda = setInterval(setor, 300); };
  c.onpointermove = e => { if (!kini || e.pointerId !== kini.id) return; for (const q of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) { const [x, y] = letak(q), n = kini.p.length; if (Math.hypot(x-kini.p[n-2], y-kini.p[n-1]) < 4) continue; kini.p.push(x, y); coret({ ...kini, p:kini.p.slice(-4) }); if (kini.p.length >= 600) setor(); } };
  c.onpointerup = c.onpointercancel = e => { if (!kini || e.pointerId !== kini.id) return; clearInterval(tunda); setor(); kini = null; };
}
PANGGUNG.gambar = {
  aktif:(d, i) => d.fase === "gambar" ? i !== d.juru : d.fase === "pilih" && i === d.juru, nilai:(d, i) => [d.skor[i], "poin"],
  kabar(d) {
    const j = d.juru === saya, n = state.nama[d.juru], l = state.nama[1-d.juru];
    if (d.usai) return kabarUsai(d);
    if (d.fase === "pilih") return [j ? "Pilih kata" : n + " lagi memilih kata", "Ronde " + (d.ronde+1) + " dari 6"];
    if (d.fase === "gambar") return [j ? "Ayo gambar!" : "Tebak gambarnya!", j ? l + " sedang menebak. Jangan tulis hurufnya, ya." : "Tebakan benar 2 poin, yang gambar dapat 1."];
    return [d.benar ? (j ? l + " berhasil nebak!" : "Tebakanmu benar!") : "Nggak ketebak", "Jawabannya: " + d.kata];
  },
  gambar(el, d) {
    terimaGores(d);
    const j = d.juru === saya;
    if (berubah(el, [d.ronde, d.fase])) {
      const lalu = el.dataset.fase; el.dataset.fase = d.fase; el.innerHTML = "";
      if (lalu === "gambar" && d.fase === "buka") d.benar ? BUNYI.jawab() : BUNYI.beda();
      if (d.fase === "pilih") { const x = elemen("div", "", "pilihKata");
        if (j) { x.append(elemen("h2", "Mau gambar apa?")); d.opsi.forEach((o, i) => x.append(tombol(o, "kedua", () => { x.querySelectorAll("button").forEach(b => b.disabled = true); kirimAksi({tipe:"pilih", ronde:d.ronde, i}); }))); }
        else x.append(elemen("h2", state.nama[d.juru] + " lagi memilih kata"), elemen("p", "Siap-siap menebak!")); el.append(x); return; }
      const atas = elemen("div", "", "atasGambar"); atas.append(elemen("strong", "", "pola"), elemen("span", "", "waktu")); atas.firstChild.id = "pola"; atas.lastChild.id = "waktu"; el.append(atas);
      const bar = elemen("div", "", "bar"); bar.innerHTML = "<i id=\"barWaktu\"></i>"; if (d.fase === "gambar") el.append(bar);
      const c = document.createElement("canvas"); c.id = "kanvas"; c.width = 1000; c.height = 750; c.setAttribute("aria-label", "Kanvas gambar"); if (j && d.fase === "gambar") c.className = "aktif"; el.append(c); pasangKanvas(c); ulangKanvas(); gl.perlu = false;
      if (d.fase === "gambar" && j) {
        const alat = elemen("div", "", "alat"), pilih = () => { alat.querySelectorAll("[data-w]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.w === gl.warna)); alat.querySelectorAll("[data-u]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.u === gl.kuas)); };
        const w = elemen("div", ""), u = elemen("div", "");
        TINTA.forEach((t, i) => { const b = tombol("", "tinta", () => { gl.warna = i; pilih(); }); b.dataset.w = i; b.style.background = t; b.setAttribute("aria-label", NAMA_TINTA[i]); if (i === 7) b.classList.add("hapus"); w.append(b); });
        KUAS.forEach((_, i) => { const b = tombol("", "kuas", () => { gl.kuas = i; pilih(); }); b.dataset.u = i; b.innerHTML = `<i style="width:${6+i*7}px;height:${6+i*7}px"></i>`; b.setAttribute("aria-label", "Kuas " + ["kecil","sedang","besar"][i]); u.append(b); });
        u.append(tombol("Urungkan", "teks", () => { if (!gl.data.length) return; kirimGores(); const s = gl.data[gl.data.length-1].s; gl.data = gl.data.filter(g => g.s !== s); ulangKanvas(); kirimAksi({tipe:"urung", ronde:gl.ronde}); }), tombol("Bersihkan", "teks", () => { if (!gl.data.length) return; gl.kirim = []; gl.data = []; ulangKanvas(); kirimAksi({tipe:"bersih", ronde:gl.ronde}); }));
        alat.append(w, u); el.append(alat); pilih();
      } else if (d.fase === "gambar") {
        const f = document.createElement("form"); f.className = "tebak"; f.innerHTML = `<input id="tebakan" maxlength="40" autocomplete="off" placeholder="Tulis tebakanmu" aria-label="Tulis tebakanmu" enterkeyhint="send"><button class="utama">Tebak</button>`;
        f.append(tombol("Nyerah", "kedua", () => kirimAksi({tipe:"nyerah", ronde:d.ronde})));
        f.onsubmit = e => { e.preventDefault(); const t = $("tebakan").value.trim(); if (!t) return; $("tebakan").value = ""; $("tebakan").focus(); kirimAksi({tipe:"tebak", ronde:d.ronde, teks:t}); }; el.append(f);
      } else if (d.fase === "buka") { const k = elemen("div", "", "kaki"); k.append(elemen("strong", d.benar ? "Ketebak!" : "Nggak ketebak", d.benar ? "cocok" : "beda"), tombol(d.ronde === 5 ? "Lihat hasil" : "Ronde berikutnya", "utama", () => kirimAksi({tipe:"lanjut", ronde:d.ronde}))); el.append(k); }
      if (d.fase === "gambar") { const t = elemen("div", "", "daftarTebak"); t.id = "daftarTebak"; t.setAttribute("aria-live", "polite"); el.append(t); }
    }
    if (gl.perlu && $("kanvas")) { gl.perlu = false; ulangKanvas(); }
    if ($("pola")) $("pola").textContent = d.kata || d.pola || "";
    const t = $("daftarTebak");
    if (t && berubah(t, d.tebakan.length + JSON.stringify(d.tebakan.slice(-1)))) { if (d.tebakan.length) BUNYI.langkah(2); t.innerHTML = ""; d.tebakan.slice(-6).reverse().forEach(x => t.append(elemen("span", x.teks + (x.dekat ? " (dikit lagi!)" : ""), x.dekat ? "dekat" : ""))); }
  }
};
tiap(() => { const w = $("waktu"); if (!w || !state.d || state.d.fase !== "gambar") return; const s = Math.max(0, batasLokal - performance.now()); w.textContent = Math.ceil(s/1000) + " dtk"; $("barWaktu").style.transform = `scaleX(${Math.min(1, s/80000)})`; w.classList.toggle("mepet", s < 15000); }, 200);
