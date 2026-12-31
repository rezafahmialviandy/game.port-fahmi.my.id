/* ===== DAFTAR GAME SATU TIM ===== */
Object.assign(DAFTAR, {
  kabur:{ nama:"Kabur Berdua", ket:"10 ruangan, saling bukain pintu", latar:"#b9dfe3", seni:() => `<path d="M6 41V6H74V41Z" fill="#fffaf0" ${garisT}/><path d="M40 6V17M40 31V41" stroke="#22283a" stroke-width="4"/><path d="M40 18V30" stroke="#dd4b39" stroke-width="3" stroke-dasharray="3 2.4"/><rect x="15" y="26" width="13" height="10" rx="2.5" fill="#dd4b39" ${garisT}/><g transform="translate(21.5 25) scale(1.9)">${bentukPion("#2463c9")}</g><g transform="translate(54 24) scale(1.9)">${bentukPion("#e8832a")}</g><path d="M63 34H70V15H63Z" fill="#a9d6bd" ${garisT}/>` },
  sandi:{ nama:"Kata Sandi", ket:"Satu petunjuk, banyak tebakan", latar:"#a9c9e8", seni:() => [0,1,2,3,4,5].map(i => `<rect x="${9+i%3*21.5}" y="${8+(i/3|0)*16}" width="19" height="13" rx="2.5" fill="${["#2d7a52","#fffaf0","#fffaf0","#fffaf0","#22283a","#2d7a52"][i]}" ${garisT}/>`).join("") + `<path d="M14.5 14.5H22.5M36 14.5H44M57.5 14.5H65.5M14.5 30.5H22.5M57.5 30.5H65.5" stroke="#c9b98c" stroke-width="2.4" stroke-linecap="round"/><path d="M36 30.5H44" stroke="#dd4b39" stroke-width="2.4" stroke-linecap="round"/>` },
  warung:{ nama:"Warung Panik", ket:"Pesanan di kamu, tombol di dia", latar:"#f3a48d", seni:() => `<path d="M10 17H70V41H10Z" fill="#fffaf0" ${garisT}/><path d="M6 17L12 5H68L74 17Z" fill="#dd4b39" ${garisT}/>${[0,1,2].map(i => `<path d="M${17+i*20} 17L${21+i*17} 5H${29+i*15}L${28+i*20} 17Z" fill="#fffaf0"/>`).join("")}<path d="M6 17H74" ${garisT}/><path d="M22 31H44Q43 39 33 39T22 31Z" fill="#f5c13d" ${garisT}/><path d="M28 27Q26 24 28 21M36 27Q34 24 36 21" fill="none" ${garisT}/><rect x="52" y="24" width="12" height="17" fill="#3a4258" ${garisT}/>` },
  pikiran:{ nama:"Satu Pikiran", ket:"Urutkan kartu tanpa ngomong", latar:"#d9b8e0", seni:() => [["12",-14,20,"#fffaf0"],["47",0,40,"#f5c13d"],["88",14,60,"#fffaf0"]].map(([t, r, x, w]) => `<g transform="rotate(${r} ${x} 44)"><rect x="${x-10}" y="10" width="20" height="28" rx="3.5" fill="${w}" ${garisT}/><text x="${x}" y="28" text-anchor="middle" font-family="Grandstander" font-weight="800" font-size="11" fill="#22283a">${t}</text></g>`).join("") }
});
const hatiSisa = (n, m, label) => { const e = elemen("div", "", "nyawaB"); e.setAttribute("aria-label", label + " " + n); e.innerHTML = Array.from({length:m}, (_, i) => `<svg class="${i < n ? "" : "hilang"}" viewBox="0 0 28 28" aria-hidden="true"><path d="M14 24Q-2 13 6 6Q11 3 14 9Q17 3 22 6Q30 13 14 24Z" fill="#dd4b39"/></svg>`).join(""); return e; };
const tombolSiap = (d, data, teks = "Siap") => { const b = lanjutkan(d.siap[saya] ? "Menunggu dia" : teks, data); b.disabled = d.siap[saya]; return b; };
const kabarSiap = d => d.siap[saya] ? "Menunggu " + state.nama[1-saya] + " siap." : d.siap[1-saya] ? state.nama[1-saya] + " sudah siap." : "Mulai setelah kalian berdua siap.";

/* ===== KABUR BERDUA ===== */
const WP = ["#dd4b39","#8a5bb0","#2d7a52"], TANDAP = [`<circle cx="5" cy="5" r="1.7"/>`,`<path d="M5 3.1L6.9 6.7H3.1Z"/>`,`<rect x="3.4" y="3.4" width="3.2" height="3.2"/>`]; let antreK = 0, terakhirK = 0;
function petaSvg(p) {
  let x = `<rect width="100" height="90" fill="#22304d"/>`; const s = p.join(""), t = i => s[i] === "#";
  for (let i = 0; i < 90; i++) { const c = s[i], a = i%10*10, b = (i/10|0)*10; if (c === "#") { if (i > 79 || !t(i+10)) x += `<rect x="${a}" y="${b+7}" width="10" height="3" fill="#16213a"/>`; continue; }
    x += `<rect x="${a}" y="${b}" width="10" height="10" fill="${(i%10+(i/10|0))%2 ? "#f4e8c8" : "#fbf4e2"}"/>`;
    if ("pq".includes(c)) { const w = PION["pq".indexOf(c)]; x += `<rect x="${a}" y="${b}" width="10" height="10" fill="${w}" opacity=".32"/><path d="M${a+1} ${b+9}L${a+9} ${b+1}M${a+1} ${b+4}L${a+4} ${b+1}M${a+6} ${b+9}L${a+9} ${b+6}" stroke="${w}" stroke-width="1"/>`; }
    if ("12".includes(c)) x += `<rect x="${a+1}" y="${b+1}" width="8" height="8" rx="1.6" fill="none" stroke="${PION[c-1]}" stroke-width="1.2" stroke-dasharray="2 1.2"/><path d="M${a+3.4} ${b+7}V${b+3}H${a+6.6}V${b+7}Z" fill="${PION[c-1]}"/>`;
    if ("abc".includes(c)) { const n = "abc".indexOf(c); x += `<g class="pelat" data-h="${n}" transform="translate(${a} ${b})"><rect x="1.2" y="1.2" width="7.6" height="7.6" rx="1.6" fill="${WP[n]}" stroke="#22283a" stroke-width=".5"/><g fill="#fff">${TANDAP[n]}</g></g>`; }
    if ("ABC".includes(c)) { const n = "ABC".indexOf(c), tegak = t(i-10) && t(i+10); x += `<g class="gerbang${tegak ? " tegakP" : ""}" data-h="${n}"><g transform="translate(${a} ${b})"><rect class="daunP" ${tegak ? 'x="3" y="0" width="4" height="10"' : 'x="0" y="3" width="10" height="4"'} fill="${WP[n]}" stroke="#22283a" stroke-width=".5"/><g class="tandaP" fill="#fff">${TANDAP[n]}</g></g></g>`; } }
  return x;
}
function jalanK(g) { const d = state && state.d; if (!d || state.game !== "kabur" || d.fase !== "main" || antreK > 1 || performance.now() - terakhirK < 110) return; terakhirK = performance.now(); antreK++; kirimAksi({tipe:"jalan", g, ke:d.ke}); antrean.then(() => antreK--, () => antreK--); }
addEventListener("keydown", e => { if (!state || state.game !== "kabur" || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || document.querySelector("dialog[open]")) return; const g = { ArrowUp:0, w:0, ArrowRight:1, d:1, ArrowDown:2, s:2, ArrowLeft:3, a:3 }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (g !== undefined) { e.preventDefault(); jalanK(g); } });
PANGGUNG.kabur = {
  aktif:d => d.fase === "main", kecil:(d, i) => i ? "Oranye" : "Biru",
  kabar:d => d.usai ? ["Kalian berhasil kabur!", "Sepuluh ruangan, dua orang, satu tim."] : d.fase === "buka" ? ["Pintunya kebuka!", "Siap ke ruangan berikutnya?"] : ["Ruangan " + (d.ke+1) + " dari " + d.total, "Berdiri di pintu keluar warna masing-masing, barengan."],
  gambar(el, d) {
    if (d.usai) { if (berubah(el, "usai")) { el.innerHTML = ""; delete el.dataset.ke; el.append(elemen("strong", "Bebas!", "persen"), elemen("p", d.langkah + " langkah dalam " + menitan(d.lama) + (d.ulang ? ", mengulang ruangan " + d.ulang + " kali." : ", tanpa mengulang ruangan sekali pun."), "vonis")); } return; }
    if (el.dataset.ke !== String(d.ke)) {
      el.dataset.ke = d.ke; delete el.dataset.lalu; el.innerHTML = ""; const k = elemen("div", "", "ruangK"); k.innerHTML = `<svg viewBox="0 0 100 90" role="img" aria-label="Ruangan ${d.ke+1}">${petaSvg(d.peta)}<g class="kotakK"></g>${[1-saya, saya].map(i => `<g class="orangK" data-i="${i}">${i === saya ? `<circle cy="3" r="4.6" fill="none" stroke="#f5c13d" stroke-width=".9"/>` : ""}<g transform="scale(1.12)">${bentukPion(PION[i])}</g></g>`).join("")}</svg>`;
      k.querySelector(".kotakK").innerHTML = d.kotak.map(() => `<g class="petiO"><rect x="-4" y="-4" width="8" height="8" rx="1" fill="#a86f49" stroke="#22283a" stroke-width=".6"/><path d="M-4 -4L4 4M4 -4L-4 4" stroke="#5e3a25" stroke-width=".9"/></g>`).join("");
      const p = elemen("div", "", "arahK"); ["Atas","Kanan","Bawah","Kiri"].forEach((n, g) => { const b = tombol("", "arah" + g, () => {}); b.innerHTML = panahSvg(g*90); b.setAttribute("aria-label", n); let t; const henti = () => clearInterval(t); b.onpointerdown = e => { e.preventDefault(); jalanK(g); clearInterval(t); t = setInterval(() => { if (!b.isConnected) return henti(); jalanK(g); }, 170); }; b.onpointerup = b.onpointerleave = b.onpointercancel = henti; b.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); jalanK(g); } }; p.append(b); });
      const kaki = elemen("div", "", "kaki"), l = tombol("Ulangi ruangan", "kedua", () => kirimAksi({tipe:"lagi", ke:d.ke})), lj = lanjutkan("Ruangan berikutnya", {tipe:"lanjut", ke:d.ke}); lj.classList.add("lanjutK"); kaki.append(l, elemen("span", "Injak pelat buat buka pintu yang warnanya sama. Kotak bisa didorong.", "nomor"), lj); el.append(k, p, kaki);
    }
    if (!berubah(el, [d.ke, d.n, d.fase])) return;
    const letak = (e, s) => { e.style.transform = `translate(${s%10*10+5}px,${(s/10|0)*10+5}px)`; }; [0,1].forEach(i => letak(el.querySelector(`.orangK[data-i="${i}"]`), d.pos[i])); if (d.pos[0] === d.pos[1]) [0,1].forEach(i => { const e = el.querySelector(`.orangK[data-i="${i}"]`); e.style.transform += ` translateX(${i ? 2 : -2}px)`; }); el.querySelectorAll(".petiO").forEach((e, i) => letak(e, d.kotak[i]));
    const isi = [...d.pos, ...d.kotak]; el.querySelectorAll(".gerbang").forEach(e => e.classList.toggle("bukaP", d.buka[e.dataset.h])); el.querySelectorAll(".pelat").forEach(e => { const m = /translate\((\d+) (\d+)\)/.exec(e.getAttribute("transform")); e.classList.toggle("tekanP", isi.includes(m[2]*1 + m[1]/10)); });
    const lalu = JSON.parse(el.dataset.lalu || "null"); if (lalu) { if (lalu.b !== d.buka.join()) d.buka.filter(x => x).length > lalu.b.split(",").filter(x => x === "true").length ? BUNYI.jawab() : BUNYI.keping(); else if (lalu.p !== d.pos[saya]) BUNYI.langkah(d.langkah%6); } el.dataset.lalu = JSON.stringify({ b:d.buka.join(), p:d.pos[saya] });
    el.classList.toggle("selesaiK", d.fase === "buka"); if (d.fase === "buka") BUNYI.tangga();
  }
};

/* ===== KATA SANDI ===== */
let pilihS = -1;
const salahSandi = (k, d) => !/^[A-Z-]{2,20}$/.test(k) ? "Petunjuknya satu kata aja, huruf semua." : d.kata.some((x, s) => !d.ketemu.includes(s) && (x === k || Math.min(x.length, k.length) >= 4 && (x.includes(k) || k.includes(x)))) ? "Nggak boleh pakai kata yang ada di papan." : "";
PANGGUNG.sandi = {
  aktif:(d, i) => d.fase === "petunjuk" ? d.pemberi === i : d.pemberi !== i, kecil:(d, i) => d.usai ? "Selesai" : d.pemberi === i ? "Kasih petunjuk" : "Menebak",
  kabar(d) {
    if (d.usai) return d.gagal ? ["Misi gagal", d.akhir && d.akhir.v === 2 ? d.kata[d.akhir.s] + " ternyata bom." : "Putarannya habis. Tinggal " + (15-d.ketemu.length) + " kata lagi padahal."] : ["Semua kata ketemu!", "Kalian nyambung banget."];
    const a = d.akhir, x = a && a.v === 0 && d.fase === "petunjuk" ? d.kata[a.s] + " bukan. " : "", aku = d.pemberi === saya; if (d.fase === "petunjuk") return [aku ? "Kasih petunjuk" : "Menunggu petunjuk", x + (aku ? "Satu kata yang nyambung ke beberapa kata hijaumu." : state.nama[d.pemberi] + " lagi mikir.")];
    return [aku ? state.nama[1-saya] + " lagi menebak" : "Tebak maksudnya", aku ? "Muka datar ya, jangan kasih kode." : "Pilih katanya, lalu pencet Tebak."];
  },
  gambar(el, d) {
    if (!berubah(el, [d.n, d.fase, d.usai])) return;
    const baru = el.dataset.n !== undefined && +el.dataset.n !== d.n; el.dataset.n = d.n; pilihS = -1; el.innerHTML = ""; const aku = d.pemberi === saya, nebak = d.fase === "tebak" && !aku;
    const atas = elemen("div", "", "atasC"); atas.append(elemen("b", d.ketemu.length + " dari 15 ketemu"), elemen("span", d.usai ? "" : "Putaran " + d.putaran + " dari " + d.maks)); el.append(atas);
    const pita = elemen("div", "", "pitaS"); if (d.petunjuk) { pita.append(elemen("span", namaku(d.petunjuk.pemain) + ":"), elemen("strong", d.petunjuk.k), elemen("b", d.petunjuk.j)); el.append(pita); }
    const g = elemen("div", "", "gridS" + (nebak ? " nebakS" : "")), kaki = elemen("div", "", "kaki"), bt = tombol("Pilih satu kata", "utama", () => { if (pilihS < 0) return; bt.disabled = true; kirimAksi({tipe:"tebak", s:pilihS, n:d.n}); }); bt.disabled = true;
    d.kata.forEach((k, s) => { const v = d.kunciku[s], ada = d.ketemu.includes(s), salahku = d.netral[saya].includes(s), salahnya = d.netral[1-saya].includes(s), bisa = nebak && !ada && !salahku;
      const b = tombol(k, (ada ? "ketemuS" : "k" + v) + (salahku ? " salahS" : "") + (d.akhir && d.akhir.s === s && baru ? " baruS" : "") + (d.usai && !ada && d.kuncimu[s] === 1 ? " luputS" : "") + (d.usai && d.akhir && d.akhir.v === 2 && d.akhir.s === s ? " bomS" : ""), () => { if (!bisa) return; pilihS = s; BUNYI.langkah(2); g.querySelectorAll("button").forEach((x, i) => x.setAttribute("aria-pressed", i === s)); bt.textContent = "Tebak " + k; bt.disabled = false; });
      if (!bisa) b.classList.add("diamS"); b.setAttribute("aria-label", k + (ada ? ", ketemu" : [", netral", ", hijau", ", bom"][v] + " di petamu")); if (salahku || salahnya) { const t = elemen("i", ""); t.innerHTML = (salahku ? titikPion(saya) : "") + (salahnya ? titikPion(1-saya) : ""); b.append(t); } g.append(b); }); el.append(g);
    el.append(elemen("p", d.usai ? "Garis putus-putus: hijau di petanya dia yang belum ketemu." : nebak ? "Garis kecil di bawah kata itu petamu sendiri. Yang kamu tebak sekarang petanya " + state.nama[1-saya] + ", dan itu beda." : "Warna ini petamu: hijau yang harus dia tebak, hitam jangan sampai. Petanya dia beda.", "nomor ketS"));
    if (d.usai) return;
    if (d.fase === "petunjuk" && aku) {
      const f = elemen("form", "", "formS"), t = document.createElement("input"), step = elemen("div", "", "stepD"), n = elemen("b", "2"); let j = 2; t.maxLength = 20; t.placeholder = "Satu kata"; t.autocomplete = "off"; t.setAttribute("aria-label", "Kata petunjuk"); const p = elemen("p", "", "galatS"), kr = document.createElement("button"); kr.textContent = "Kirim petunjuk"; kr.className = "utama";
      const ubah = x => { j = Math.max(1, Math.min(9, j+x)); n.textContent = j; }, a = tombol("-", "", () => ubah(-1)), b = tombol("+", "", () => ubah(1)); a.setAttribute("aria-label", "Kurangi jumlah"); b.setAttribute("aria-label", "Tambah jumlah"); step.append(a, n, b, elemen("span", "kata")); f.append(t, step, kr, p); f.onsubmit = e => { e.preventDefault(); const k = t.value.trim().toUpperCase(), s = salahSandi(k, d); p.textContent = s; if (s) { BUNYI.beda(); return; } kr.disabled = true; kirimAksi({tipe:"petunjuk", k, j, n:d.n}); }; el.append(f); if (baru) BUNYI.giliran();
    } else if (nebak) { if (d.tebakan) kaki.append(tombol("Cukup, ganti giliran", "kedua", e => { e.currentTarget.disabled = true; kirimAksi({tipe:"cukup", n:d.n}); })); else kaki.append(elemen("span", "")); kaki.append(bt); el.append(kaki); }
    if (baru && d.akhir) d.akhir.v === 1 ? BUNYI.jawab() : BUNYI.beda(); else if (baru && nebak) BUNYI.giliran();
  }
};

/* ===== SATU PIKIRAN ===== */
PANGGUNG.pikiran = {
  aktif:(d, i) => d.fase === "main" ? d.jumlah[i] > 0 : !d.siap[i], kecil:(d, i) => d.fase === "main" ? d.jumlah[i] + " kartu" : d.usai ? "Selesai" : d.siap[i] ? "Siap" : "Belum siap",
  kabar(d) {
    if (d.usai) return d.gagal ? ["Nyawanya habis", "Kalian sampai level " + d.level + "."] : ["Sepuluh level tembus!", "Ini mah udah telepati."];
    if (d.fase === "siap") return ["Level " + d.level + " dari " + d.maks, kabarSiap(d)]; if (d.fase === "beres") return ["Level " + d.level + " lewat!", kabarSiap(d)];
    const a = d.akhir; if (d.usul[1-saya]) return [state.nama[1-saya] + " mau pakai bintang", "Setuju? Kartu terkecil kalian berdua dibuang."]; if (d.usul[saya]) return ["Kamu mengajukan bintang", "Menunggu dia setuju."];
    return [a && a.buang && a.buang.length && !a.bintang ? "Kelewat!" : "Diam-diaman, rasakan", a ? a.bintang ? "Bintang dipakai: " + a.buang.join(" dan ") + " dibuang." : a.buang.length ? "Masih ada " + a.buang.join(", ") + ". Kurang satu nyawa." : namaku(a.pemain) + " menaruh " + a.k + "." : "Makin kecil angkanya, makin cepat ditaruh."];
  },
  gambar(el, d) {
    if (!berubah(el, [d.n, d.fase, d.usai])) return;
    const lalu = el.dataset.n === undefined ? null : +el.dataset.n, baru = lalu !== null && lalu !== d.n; el.dataset.n = d.n; el.innerHTML = ""; const a = d.akhir, salah = a && !a.bintang && a.buang.length;
    const atas = elemen("div", "", "atasB"), bt = elemen("div", "", "bintangP"); bt.setAttribute("aria-label", "Bintang " + d.bintang); bt.innerHTML = Array.from({length:d.bintang}, () => `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 3L17 11H25L19 16L21 24L14 19L7 24L9 16L3 11H11Z" fill="#f5c13d"/></svg>`).join(""); atas.append(elemen("b", "Level " + d.level), bt, hatiSisa(d.nyawa, Math.max(3, d.nyawa), "Nyawa")); el.append(atas);
    if (baru && d.fase !== "siap" && a) { if (salah) { BUNYI.beda(); getar(150); } else if (a.bintang) BUNYI.tangga(); else BUNYI.kartu(); }
    const m = elemen("div", "", "mejaP" + (baru && salah ? " salahP" : "")), kartu = (k, kelas) => elemen("div", k, "angkaP " + (kelas || ""));
    if (d.fase === "siap") { el.append(elemen("h2", "Level " + d.level + ": " + d.level + " kartu per orang"), elemen("p", "Taruh semua kartu dari yang terkecil, gabungan punya kalian berdua. Nggak boleh ngomong atau kasih kode, cukup rasain kapan harus nunggu.", "vonisP"), tombolSiap(d, {tipe:"siap", level:d.level})); return; }
    m.append(d.atas === null ? kartu("", "kosongP") : kartu(d.atas, baru ? "jatuhP" : "")); el.append(m);
    const riw = elemen("p", d.tumpuk.length > 1 ? d.tumpuk.slice(0, -1).slice(-9).join("  ") : "", "riwP"); el.append(riw);
    if (d.usai) { if (d.gagal) el.append(elemen("p", "Kartu yang tersisa. Kamu: " + (d.tanganku.join(", ") || "habis") + ". Dia: " + (d.sisamu.join(", ") || "habis") + ".", "vonis")); return; }
    if (d.fase === "beres") { el.append(elemen("h2", d.hadiah ? "Bonus satu " + d.hadiah + "!" : "Level " + d.level + " beres"), tombolSiap(d, {tipe:"siap", level:d.level}, "Level berikutnya")); if (baru && !d.siap[0] && !d.siap[1]) setTimeout(() => BUNYI.tangga(), 250); return; }
    const t = elemen("div", "", "tanganP"); d.tanganku.forEach((k, i) => { const b = tombol(k, "angkaP" + (i ? " nantiP" : ""), () => { if (i) return; b.disabled = true; kirimAksi({tipe:"taruh", k}); }); b.disabled = i > 0; b.setAttribute("aria-label", i ? "Kartu " + k : "Taruh kartu " + k); t.append(b); }); if (!d.tanganku.length) t.append(elemen("p", "Kartumu habis. Percaya sama dia.", "nomor")); el.append(t);
    if (d.bintang > 0) { const k = elemen("div", "", "kaki tengahP"); k.append(tombol(d.usul[saya] ? "Batal pakai bintang" : d.usul[1-saya] ? "Setuju pakai bintang" : "Ajukan pakai bintang", d.usul[1-saya] ? "utama" : "kedua", e => { e.currentTarget.disabled = true; kirimAksi({tipe:"bintang"}); })); el.append(k); }
  }
};

/* ===== WARUNG PANIK ===== */
let akhirW = 0, totalW = 1, detikW = null;
tiap(() => { const b = document.querySelector(".barW i"); if (!b || !state || state.game !== "warung") { detikW = null; return; } const s = akhirW - performance.now(); b.style.transform = `scaleX(${Math.max(0, Math.min(1, s/totalW))})`; b.parentNode.classList.toggle("mepetW", s < 4000); const k = Math.ceil(s/1000); if (k !== detikW && k > 0 && k <= 3) nada(1100, 0, .05, .08, "square"); detikW = k; }, 100);
PANGGUNG.warung = {
  aktif:(d, i) => d.fase === "main" || !d.siap[i], kecil:(d, i) => d.fase === "main" ? "Lagi repot" : d.usai ? "Selesai" : d.siap[i] ? "Siap" : "Belum siap",
  kabar(d) { if (d.usai) return ["Warungnya laris!", "Lima hari lewat, kalian masih akur."]; if (d.fase === "main") return ["Teriakin pesananmu!", "Tombolnya kebanyakan ada di layar dia."]; return [d.fase === "tutup" ? "Pelanggan pada kabur" : d.fase === "buka" ? "Hari " + (d.hari+1) + " beres!" : "Hari " + (d.hari+1) + " dari " + d.maks, kabarSiap(d)]; },
  gambar(el, d) {
    if (d.pesan) { akhirW = performance.now() + d.pesan.sisa; totalW = d.pesan.total; }
    if (!berubah(el, [d.fase, d.hari, d.fase === "main" ? 0 : d.siap, d.usai, d.tutup])) { if (d.fase === "main") PANGGUNG.warung.segar(el, d); return; }
    el.innerHTML = "";
    if (d.usai) { el.append(elemen("strong", d.layan, "persen"), elemen("p", "pesanan beres dalam lima hari" + (d.tutup ? ", sempat tutup " + d.tutup + " kali." : ", tanpa pernah tutup."), "vonis")); return; }
    if (d.fase !== "main") {
      if (d.fase === "tutup" && !d.siap[0] && !d.siap[1]) BUNYI.ledak(); if (d.fase === "buka" && !d.siap[0] && !d.siap[1]) BUNYI.tangga(); const h = d.hari + (d.fase === "buka" ? 1 : 0);
      el.append(elemen("h2", d.fase === "tutup" ? "Warung tutup lebih awal" : d.fase === "buka" ? "Besok lebih rame lagi" : "Warung dibuka!"), elemen("p", d.fase === "siap" ? "Pesanan muncul di layarmu, tapi alatnya kebanyakan ada di layar dia. Sebutin pesananmu keras-keras, sambil dengerin pesanan dia. Paling seru sambil teleponan." : d.fase === "tutup" ? "Lima pelanggan keburu kesal. Coba lagi hari ini, alat-alatnya diacak ulang." : "Alatnya nambah dan pelanggannya makin nggak sabar.", "vonisP"), tombolSiap(d, {tipe:"siap", hari:d.hari}, d.fase === "tutup" ? "Coba lagi" : "Buka hari " + (h+1))); return;
    }
    const atas = elemen("div", "", "atasB"); atas.append(elemen("b", "Hari " + (d.hari+1)), elemen("span", "", "beresW"), elemen("div", "", "sabarW")); const p = elemen("div", "", "pesanW"); p.setAttribute("aria-live", "assertive"); p.append(elemen("strong", ""), elemen("p", "", "asalW")); const bar = elemen("div", "", "barW"); bar.append(elemen("i", "")); p.append(bar);
    const g = elemen("div", "", "panelW"), atur = (k, v) => { BUNYI.keping(); kirimAksi({tipe:"atur", k, v, hari:d.hari}); };
    d.panel.forEach((t, k) => { const x = elemen("div", "", "alatW j-" + t.j); if (t.j === "tombol") { const b = tombol(t.n, "", () => { b.classList.remove("tekanW"); void b.offsetWidth; b.classList.add("tekanW"); atur(k, 0); }); x.append(b); } else { x.append(elemen("p", t.n)); const r = elemen("div", "", "barisW"); (t.j === "saklar" ? ["Mati","Nyala"] : t.j === "tingkat" ? [1,2,3,4] : t.o).forEach((n, i) => { const v = t.j === "tingkat" ? i+1 : i, b = tombol(n, "", () => { r.querySelectorAll("button").forEach(q => q.setAttribute("aria-pressed", q === b)); atur(k, v); }); b.dataset.v = v; r.append(b); }); x.append(r); } g.append(x); });
    el.append(atas, p, g); el.dataset.id = d.akhir ? d.akhir.id : 0; PANGGUNG.warung.segar(el, d);
  },
  segar(el, d) {
    el.querySelector(".beresW").textContent = d.beres + " dari " + d.target + " pesanan"; const s = el.querySelector(".sabarW"); s.innerHTML = ""; s.append(hatiSisa(d.sabar - d.kesal, d.sabar, "Sisa kesabaran")); const t = el.querySelector(".pesanW strong"), p = el.querySelector(".pesanW"), baru = d.akhir && +el.dataset.id !== d.akhir.id;
    d.panel.forEach((a, k) => el.querySelectorAll(".alatW")[k].querySelectorAll("[data-v]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.v === a.v)));
    const sini = d.panel.findIndex(a => { const q = d.pesan.teks, n = a.n.toLowerCase(); return a.j === "tombol" ? q === a.n + "!" : a.j === "saklar" ? q.toLowerCase().endsWith(" " + n) : q.startsWith(a.n + " "); }), as = el.querySelector(".asalW"); as.textContent = sini >= 0 ? "Ada di panelmu, pencet sendiri" : "Tombolnya di layar " + state.nama[1-saya] + ". Kasih tahu!"; as.className = "asalW " + (sini >= 0 ? "sini" : "sana"); el.querySelectorAll(".alatW").forEach((x, k) => x.classList.toggle("iniW", k === sini));
    if (t.textContent !== d.pesan.teks || baru && d.akhir.pemain === saya) { t.textContent = d.pesan.teks; if (!tenang) p.animate([{transform:"translateY(-10px)", opacity:.2}, {transform:"none", opacity:1}], {duration:220, easing:"ease-out"}); }
    if (baru) { el.dataset.id = d.akhir.id; if (d.akhir.beres) BUNYI.jawab(); else { BUNYI.beda(); getar(120); } if (d.akhir.pemain === saya) { p.classList.remove("okW","gagalW"); void p.offsetWidth; p.classList.add(d.akhir.beres ? "okW" : "gagalW"); } }
  }
};
