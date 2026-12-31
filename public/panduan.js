/* ===== CARA MAIN: tiap game punya tiga gambar bergerak dan beberapa trik ===== */
const BR = "#2463c9", JG = "#e8832a", KR = "#fffaf0", MR = "#dd4b39", KN = "#f5c13d", HJ = "#5fc48a", GL = "#22283a", UG = "#8a5bb0", TS = "#7fd0ee", TNH = "#d9a05b";
const G$ = {
  org:(x, y, i, s = 3.4) => `<g transform="translate(${x} ${y}) scale(${s})">${bentukPion(i ? JG : BR)}</g>`,
  t:(x, y, t, u = 8, w = GL, r = "middle") => `<text x="${x}" y="${y}" font-size="${u}" fill="${w}" text-anchor="${r}" font-family="Grandstander,sans-serif" font-weight="800">${t}</text>`,
  k:(x, y, l, t, w = KR, r = 4) => `<rect x="${x}" y="${y}" width="${l}" height="${t}" rx="${r}" fill="${w}" ${garisT}/>`,
  b:(x, y, r, w = KR) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${w}" ${garisT}/>`,
  g:(d, w = GL, l = 2.4, x = "") => `<path d="${d}" fill="none" stroke="${w}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,
  isi:(d, w = KR) => `<path d="${d}" fill="${w}" ${garisT}/>`,
  omong:(x, y, t, arah = 0, u = 7.5) => { const l = Math.max(24, t.length*u*.56+12), a = arah < 0 ? x-l*.3 : arah > 0 ? x+l*.3 : x; return `<path d="M${a-4} ${y+7}L${a+(arah*3)} ${y+15}L${a+4} ${y+7}Z" fill="#fff" ${garisT}/><rect x="${x-l/2}" y="${y-9}" width="${l}" height="17" rx="7" fill="#fff" ${garisT}/><rect x="${a-3}" y="${y+5}" width="6" height="2.4" fill="#fff"/>` + G$.t(x, y+2.4, t, u); },
  panah:(a, b, c, d, w = MR, lk = 0) => { const h = Math.atan2(d-b, c-a), mx = (a+c)/2+Math.sin(h)*lk, my = (b+d)/2-Math.cos(h)*lk, q = Math.atan2(d-my, c-mx), p = s => `${(c-Math.cos(q+s)*7).toFixed(1)} ${(d-Math.sin(q+s)*7).toFixed(1)}`; return G$.g(`M${a} ${b}Q${mx.toFixed(1)} ${my.toFixed(1)} ${c} ${d}M${p(.55)}L${c} ${d}L${p(-.55)}`, w, 3); },
  geser:(x, dx, dy, s = 2.4, tahan = 1) => tenang ? x : `<g>${x}<animateTransform attributeName="transform" type="translate" values="0 0;${dx} ${dy};${tahan ? dx + " " + dy + ";" : ""}0 0" dur="${s}s" repeatCount="indefinite" calcMode="spline" keySplines="${tahan ? ".4 0 .2 1;0 0 1 1;.4 0 .2 1" : ".4 0 .2 1;.4 0 .2 1"}"/></g>`,
  lompat:(x, dx, t, s = 1.6) => tenang ? x : `<g>${x}<animateTransform attributeName="transform" type="translate" values="0 0;${dx/2} ${-t};${dx} 0;${dx} 0" keyTimes="0;.3;.6;1" dur="${s}s" repeatCount="indefinite" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .8 .4;0 0 1 1"/></g>`,
  putar:(x, a, b, s = 3) => tenang ? x : `<g>${x}<animateTransform attributeName="transform" type="rotate" from="0 ${a} ${b}" to="360 ${a} ${b}" dur="${s}s" repeatCount="indefinite"/></g>`,
  ayun:(x, a, b, d = 24, s = 2) => tenang ? x : `<g>${x}<animateTransform attributeName="transform" type="rotate" values="${-d} ${a} ${b};${d} ${a} ${b};${-d} ${a} ${b}" dur="${s}s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1"/></g>`,
  kedip:(x, s = 1.6, dari = .5) => tenang ? x : `<g>${x}<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;${dari};${Math.min(.99, dari+.08)};1" dur="${s}s" repeatCount="indefinite"/></g>`,
  hp:(x, y, i, isi = "") => `<rect x="${x}" y="${y}" width="44" height="66" rx="7" fill="${GL}"/><rect x="${x+3}" y="${y+5}" width="38" height="55" rx="3" fill="${KR}"/>` + isi + G$.org(x+22, y+76, i, 2.6),
  tbl:(x, y, t, w = MR, l) => { l = l || t.length*4.6+14; return `<rect x="${x-l/2}" y="${y-6}" width="${l}" height="15" rx="6" fill="#0003"/><rect x="${x-l/2}" y="${y-9}" width="${l}" height="15" rx="6" fill="${w}" ${garisT}/>` + G$.t(x, y+1.4, t, 7.4, w === KN || w === KR ? GL : "#fff"); },
  lantai:(y = 76, w = "#8dbf74") => `<path d="M0 ${y}H160V96H0Z" fill="${w}"/><path d="M0 ${y}H160" stroke="${GL}" stroke-width="1.4"/>`,
  bintang:(x, y, r = 7, w = KN) => { let d = ""; for (let i = 0; i < 10; i++) { const h = i*.6283-1.571, q = i%2 ? r*.46 : r; d += (i ? "L" : "M") + (x+Math.cos(h)*q).toFixed(1) + " " + (y+Math.sin(h)*q).toFixed(1); } return `<path d="${d}Z" fill="${w}" ${garisT}/>`; },
  mahkota:(x, y) => G$.isi(`M${x-9} ${y+5}L${x-10} ${y-5}L${x-4} ${y}L${x} ${y-7}L${x+4} ${y}L${x+10} ${y-5}L${x+9} ${y+5}Z`, KN),
  petak:(x, y, l, t, n, m, a, b) => { let s = ""; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) s += `<rect x="${x+i*l}" y="${y+j*t}" width="${l}" height="${t}" fill="${(i+j)%2 ? b : a}"/>`; return s + `<rect x="${x}" y="${y}" width="${l*n}" height="${t*m}" fill="none" ${garisT}/>`; },
  zom:(x, y, r = 7) => G$.b(x, y, r, "#9cc46f") + G$.b(x-r*.35, y-r*.2, r*.24) + G$.b(x+r*.35, y-r*.2, r*.24) + G$.g(`M${x-r*.35} ${y+r*.45}H${x+r*.35}`, GL, 1.4),
  tank:(x, y, i, h = 0) => `<g transform="translate(${x} ${y}) rotate(${h})"><rect x="-9" y="-8" width="18" height="4" rx="2" fill="${GL}"/><rect x="-9" y="4" width="18" height="4" rx="2" fill="${GL}"/><rect x="-8" y="-6" width="16" height="12" rx="3" fill="${i ? JG : BR}" ${garisT}/><rect x="0" y="-2" width="14" height="4" rx="1.5" fill="${KR}" ${garisT}/></g>`,
  mobil:(x, y, w = BR, h = 0) => `<g transform="translate(${x} ${y}) rotate(${h})"><rect x="-11" y="-8" width="5" height="16" rx="1.5" fill="${GL}"/><rect x="5" y="-8" width="5" height="16" rx="1.5" fill="${GL}"/><rect x="-12" y="-5.5" width="24" height="11" rx="4" fill="${w}" ${garisT}/><circle r="3.6" fill="${KR}" ${garisT}/></g>`,
  kartu:(x, y, t, w = "#fff", c = GL) => `<rect x="${x-9}" y="${y-13}" width="18" height="26" rx="3.5" fill="${w}" ${garisT}/>` + G$.t(x, y+4, t, 11, c),
  dadu:(x, y, t, w = KR) => G$.k(x-7, y-7, 14, 14, w, 3.5) + G$.t(x, y+3.8, t, 10)
};
const o = G$, PANDUAN = {
  sumo:["Dorong lawan sampai jatuh dari meja.", [
    [o.k(20, 62, 120, 12, "#c98a52", 4)+o.org(56, 56, 0, 2.6)+o.org(104, 56, 1, 2.6)+o.panah(68, 48, 90, 48), "Tahan tombol seruduk biar tenaganya penuh, arahkan, lalu lepas."],
    [o.k(20, 62, 120, 12, "#c98a52", 4)+o.b(104, 48, 17, "#7fd0ee66")+o.org(104, 56, 1, 2.6)+o.org(56, 56, 0, 2.6)+o.panah(90, 40, 66, 30, MR, 6), "Kuda-kuda nahan seruduk. Kalau pencetnya pas dia nyampe, dia yang mental."],
    [o.k(20, 62, 120, 12, "#c98a52", 4)+o.org(74, 56, 0, 2.6)+o.org(92, 56, 1, 2.6)+o.panah(92, 34, 124, 50, MR, 14), "Dia kuda-kuda terus? Dekati, lalu ketuk seruduk sebentar buat ngebanting."],
    [o.k(20, 62, 120, 12, "#c98a52", 4)+o.b(44, 50, 7, "#dd3b2a")+o.b(80, 50, 7, "#fffdf5")+o.b(116, 50, 7, "#f7d23e")+o.t(44, 88, "ngebut", 8)+o.t(80, 88, "besar", 8)+o.t(116, 88, "licin", 8), "Cabai bikin ngebut, nasi kepal bikin besar, pisang ninggalin kulit licin."]
  ], ["Jangan nahan kuda-kuda lama-lama, nanti kecapekan.","Lewat 30 detik, mejanya menciut."]],
  oleng:["Bawa kapal sampai ke pulau tanpa karam.", [
    [o.k(12, 14, 62, 50, "#e6eefb", 8)+o.k(86, 14, 62, 50, "#fdeedd", 8)+o.t(43, 34, "W A S D", 10, BR)+o.t(43, 52, "F   G", 11)+o.t(117, 34, "\u2190 \u2191 \u2193 \u2192", 11, "#b85a12")+o.t(117, 52, "K   L", 11)+o.org(43, 80, 0, 2.8)+o.org(117, 80, 1, 2.8), "Yang duduk di kiri pakai WASD, F, dan G. Yang di kanan pakai panah, K, dan L. F atau K buat ambil dan pakai, G atau L buat lempar."],
    [o.isi("M10 58H150V84H10Z", "#c98f58")+o.b(104, 66, 8, GL)+o.g("M104 60V36M98 60L92 42M110 60L116 42", TS, 4)+o.geser(o.org(38, 58, 0)+o.k(44, 42, 26, 6, "#e0ae72", 2), 40, 0, 2.6)+o.tbl(134, 24, "Tahan F", BR), "Kapal bocor? Ambil papan, bawa ke lubangnya, lalu tahan tombol. Air yang sudah masuk dipompa keluar."],
    [o.ayun(o.isi("M30 50H130Q125 76 106 78H54Q35 76 30 50Z", MR)+o.g("M80 50V16", TNH, 3)+o.org(48, 44, 0, 2.8)+o.org(62, 44, 1, 2.8), 80, 66, 9, 2.6)+o.g("M0 84Q20 76 40 84T80 84T120 84T160 84", "#3b9cc4", 5), "Kapal miring? Lari ke sisi yang naik, atau gotong tong ke sana. Kelamaan di merah, kapalnya kebalik."]
  ], ["Meriam: isi bola, tahan tombol, arahkan naik turun, lepas buat nembak.", "Lempar barang ke dia, langsung ketangkap kalau tangannya kosong.", "Nambal lubang yang sama berdua dua kali lebih cepat.", "Dia hanyut? Ke pagar di sisi itu dan tahan tombol buat narik dia."]],
  tali:["Sampai garis akhir berdua, badan kalian diikat satu tali.", [
    [o.k(0, 62, 62, 40, "#8dbf74", 3)+o.k(104, 62, 60, 40, "#8dbf74", 3)+o.g("M44 50Q80 66 118 50", KN, 3)+o.org(42, 52, 0)+o.lompat(o.org(62, 52, 1), 56, 24, 2), "Lompati jurang satu-satu atau barengan. Jangan jauh-jauhan, talinya bakal narik balik."],
    [o.k(0, 34, 84, 62, "#8dbf74", 3)+o.org(66, 24, 0)+o.g("M70 24Q92 26 100 60", KN, 3)+o.geser(o.org(102, 70, 1), -4, -34, 2.6)+o.tbl(34, 60, "Tahan Tarik", BR), "Dia jatuh? Dia gantung di talimu. Diam, lalu tahan Tarik sampai dia naik. Waktunya cuma 8 detik."],
    [o.k(92, 28, 70, 68, "#8dbf74", 3)+o.lantai(82)+o.org(78, 72, 0)+o.lompat(o.org(78, 52, 1), 36, 26, 2.2)+o.panah(56, 62, 60, 30, MR), "Dinding ketinggian? Lompat ke pundak dia, lompat lagi ke atas, terus Tarik dia naik."]
  ], ["Tarik juga bisa narik dia nyebrangin jurang yang terlalu lebar.","Yang gantung bisa pencet Lompat berkali-kali biar lebih cepat naik.","Bendera hijau itu titik simpan."]],
  mahkota:["Pegang mahkota sampai total 25 detik. Duluan 2 ronde menang.", [
    [o.lantai(70, "#b9a5e0")+o.geser(o.org(42, 58, 0), 38, 0, 2.2)+o.mahkota(92, 50)+`<path d="M84 0H100L104 42H80Z" fill="#f5c13d55"/>`, "Ambil mahkota di bawah cahaya kuning. Waktumu langsung jalan."],
    [o.lantai(76, "#b9a5e0")+o.geser(o.org(46, 64, 1), 32, 0, 1.5)+o.org(98, 64, 0)+o.geser(o.mahkota(98, 40), 26, -18, 1.5)+o.tbl(30, 24, "Seruduk"), "Mahkotanya di dia? Seruduk! Mahkotanya bakal lepas dan bisa direbut."],
    [o.k(98, 40, 62, 60, "#b9a5e0", 3)+o.lantai(80, "#b9a5e0")+o.k(58, 74, 26, 6, MR, 3)+o.lompat(o.org(70, 66, 0)+o.mahkota(70, 42), 50, 34, 2), "Yang pegang larinya lebih pelan. Kabur lewat pegas, atau pencet Lompat dua kali buat naik."]
  ], ["Waktumu nggak hilang walau mahkotanya kerebut.","Jangan sampai jatuh, mahkotanya balik ke tengah."]],
  cat:["Bikin lantai paling banyak berwarna kamu dalam 50 detik.", [
    [o.petak(16, 24, 16, 16, 8, 4, "#fbf3e2", "#eee2cb")+o.k(16, 40, 64, 16, BR, 0)+o.geser(o.org(40, 46, 0), 56, 0, 2.4), "Lari aja, lantai yang kamu injak langsung jadi warnamu. Lari di warna dia bikin lambat."],
    [o.petak(16, 40, 16, 16, 8, 3, "#fbf3e2", "#eee2cb")+o.kedip(o.b(80, 64, 26, BR), 2, .45)+o.geser(o.org(80, 20, 0), 0, 42, 2)+o.tbl(130, 20, "Lompat 2x"), "Lompat, lalu pencet Lompat lagi di udara. Kamu menghantam lantai dan catnya nyiprat lebar."],
    [o.petak(16, 40, 16, 16, 8, 3, "#fbf3e2", "#eee2cb")+o.b(108, 62, 16, BR)+o.geser(o.org(50, 58, 0), 40, 0, 1.6)+o.org(108, 58, 1)+o.t(108, 26, "pusing", 8, MR), "Seruduk dia. Dia pusing sebentar dan lantai di bawahnya jadi warnamu."]
  ], ["Ember ungu meledak jadi area besar, rebutan!","Sepatu kuning bikin lari kencang dan sapuan lebih lebar.","Rebut warna dia di detik terakhir."]],
  balap:["Finis duluan dari dia. Menang 2 lintasan, juara.", [
    [`<path d="M0 30H160V84H0Z" fill="#5e6a80"/>`+o.g("M0 57H160", KR, 2.4, 'stroke-dasharray="12 9"')+o.geser(o.mobil(40, 46, BR), 60, 0, 2)+o.geser(o.mobil(30, 70, JG), 48, 0, 2.2), "Gasnya jalan sendiri. Kamu cuma belok."],
    [`<path d="M20 96Q20 20 150 20V54Q62 54 62 96Z" fill="#5e6a80"/>`+o.ayun(o.mobil(56, 58, BR, -50), 56, 58, 9, 1)+o.g("M34 84Q34 74 38 68M46 90Q46 80 50 74", MR, 3)+o.tbl(118, 78, "Tahan Drift", BR), "Pas nikung, tahan Drift. Lepas begitu lurus, kamu dapat dorongan."],
    [`<path d="M0 30H160V84H0Z" fill="#5e6a80"/>`+o.mobil(36, 57, BR)+o.geser(o.isi("M58 53H72L80 57L72 61H58Z", KR), 44, 0, 1.4, 0)+o.mobil(136, 57, JG)+o.t(80, 20, "Turbo, oli, roket, tameng", 8, GL), "Tabrak kotak buat dapat barang, lalu pencet Item. Yang ketinggalan lebih sering dapat roket."]
  ], ["Garis ungu di jalan itu turbo gratis.","Mobil lain cuma pengganggu, nggak dihitung."]],
  bola:["Duluan 7 gol. Habis tiap gol aturannya berubah.", [
    [o.lantai(20, "#6cbf6a")+o.k(56, 14, 48, 14, "#fff9", 1)+o.org(80, 72, 0)+o.geser(o.b(80, 56, 5), 12, -34, 1.6, 0)+o.panah(110, 74, 110, 36, KR), "Gawangmu selalu di bawah. Serang ke atas."],
    [o.lantai(20, "#6cbf6a")+o.org(50, 60, 0)+o.b(64, 64, 5)+o.k(36, 34, 30, 6, GL, 3)+(tenang ? o.k(37, 35, 24, 4, KN, 2) : `<rect x="37" y="35" width="0" height="4" rx="2" fill="${KN}"><animate attributeName="width" values="0;28;28;0" keyTimes="0;.6;.75;1" dur="2s" repeatCount="indefinite"/></rect>`)+o.tbl(118, 58, "Tahan Tendang"), "Tahan Tendang biar kencang, lepas buat nembak. Pencet sebentar buat operan pelan."],
    [o.lantai(20, "#6cbf6a")+o.geser(o.org(44, 60, 0), 40, 0, 1.6)+o.org(100, 60, 1)+o.geser(o.b(112, 66, 5), 20, 10, 1.6)+o.tbl(80, 34, "Seruduk", BR), "Dia bawa bola? Seruduk, bolanya lepas."]
  ], ["Temanmu dan kiper main sendiri, kamu fokus nyerang.","Kalau tenaga api penuh, tendanganmu susah ditahan."]],
  pulau:["Jadi yang terakhir berdiri. Duluan 5 poin menang.", [
    [o.k(0, 0, 160, 96, "#8fc3dc", 0)+[[44,56],[70,56],[96,56],[57,72],[83,72]].map(([x, y], i) => (i === 2 ? o.geser : q => q)(o.isi(`M${x-13} ${y}L${x-6} ${y-7}H${x+6}L${x+13} ${y}L${x+6} ${y+7}H${x-6}Z`, i === 2 ? JG : "#fbe3a0"), 0, 44, 2.6)).join("")+o.org(58, 48, 0), "Petak yang oranye sebentar lagi jatuh. Pindah!"],
    [o.k(0, 0, 160, 96, "#8fc3dc", 0)+o.k(20, 60, 84, 14, "#fbe3a0", 4)+o.geser(o.org(50, 50, 0), 30, 0, 1.4)+o.geser(o.org(94, 50, 1), 32, 24, 1.4)+o.tbl(46, 22, "Seruduk", BR), "Seruduk dia ke pinggir sampai kecebur. Dekati dulu, soalnya bisa meleset."],
    [o.k(0, 0, 160, 96, "#8fc3dc", 0)+o.k(14, 66, 132, 14, "#fbe3a0", 4)+o.geser(o.k(20, 56, 30, 9, MR, 4), 84, 0, 1.8, 0)+o.lompat(o.org(80, 58, 0), 0, 30, 1.8)+o.tbl(130, 22, "Lompat"), "Tiap ronde bahayanya ganti: palu dan ombak dilompati, meteor dan bola guling dihindari."]
  ], ["Petak merah muda itu pegas, bisa mental tinggi.","Petak biru licin, ngerem dari jauh.","Sebelum mulai, lihat dulu bentuk pulaunya."]],
  dapur:["Antar pesanan sebanyak-banyaknya sampai target koin.", [
    [o.k(8, 58, 144, 38, "#a86f49", 5)+o.b(26, 52, 7, MR)+o.panah(38, 44, 60, 44)+o.k(64, 48, 24, 7, TNH, 2)+[70,76,82].map(x => o.b(x, 45, 3, MR)).join("")+o.panah(94, 44, 116, 44)+o.isi("M120 42H144V54Q132 60 120 54Z", "#4c5568"), "Ambil bahan, taruh di talenan, tahan Olah buat motong. Ada yang perlu dimasak dulu di kompor."],
    [o.k(8, 58, 144, 38, "#a86f49", 5)+o.b(44, 50, 12, "#fff")+o.b(41, 48, 4, HJ)+o.b(48, 51, 4, MR)+o.panah(62, 46, 100, 46)+o.k(106, 26, 40, 30, HJ, 4)+o.t(126, 45, "Loket", 9, "#fff"), "Ambil piring, isi sesuai gambar pesanan, lalu antar ke loket."],
    [o.k(8, 62, 144, 34, "#a86f49", 5)+o.isi("M60 50H96V60Q78 68 60 60Z", "#4c5568")+o.geser(o.isi("M78 20Q92 36 84 48H70Q64 36 78 20Z", JG), 0, -4, .7, 0)+o.org(122, 56, 0)+o.tbl(36, 30, "Tahan Olah", BR), "Kompor yang ditinggal bisa kebakaran. Dekati, tahan Olah buat madamin."]
  ], ["Bagi tugas: satu motong, satu masak dan ngantar.","Barang bisa dioper lewat meja.","Tong sampah buat buang yang gosong."]],
  zombi:["Bertahan berdua sampai gelombang 10.", [
    [o.lantai(0, "#7fb08a")+o.org(64, 54, 0)+o.org(84, 60, 1)+o.geser(o.zom(20, 30), 14, 8, 2)+o.geser(o.zom(140, 40), -16, 4, 2)+o.geser(o.b(74, 48, 2, KN), 54, -6, .8, 0), "Nembaknya otomatis ke zombi terdekat. Kamu tinggal gerak dan jaga jarak."],
    [o.lantai(0, "#7fb08a")+o.org(80, 56, 1)+`<circle cx="80" cy="54" r="24" fill="none" stroke="${KR}" stroke-width="2" stroke-dasharray="5 4"/>`+o.geser(o.org(30, 54, 0), 34, 0, 2.4)+o.t(80, 20, "Bangunin!", 10, KR), "Dia jatuh? Berdiri di dalam lingkarannya sampai dia bangun."],
    [o.k(14, 20, 38, 54, "#fff", 6)+o.geser(o.k(61, 20, 38, 54, KN, 6)+o.bintang(80, 42, 9, KR), 0, -8, 1.6)+o.k(108, 20, 38, 54, "#fff", 6)+o.bintang(33, 42, 9)+o.bintang(127, 42, 9), "Habis tiap gelombang, pilih satu kemampuan baru. Tempatnya juga pindah."]
  ], ["Jangan pisah terlalu jauh.","Gelombang 5 dan 10 ada bosnya."]],
  tank:["Tembak dia 3 kali buat dapat poin. Duluan 5 poin.", [
    [o.lantai(0, "#e6cd8e")+o.geser(o.tank(36, 60, 0), 24, 0, 2)+o.tank(128, 34, 1, 160)+o.panah(70, 80, 110, 80, GL), sentuh => sentuh ? "Tuas kiri buat jalan, tuas kanan buat ngarahin dan nembak." : "Jalan pakai WASD atau panah. Arahkan pakai mouse, klik buat nembak."],
    [o.lantai(0, "#e6cd8e")+o.k(70, 34, 14, 48, "#a86f49", 2)+o.tank(30, 70, 0, -55)+o.g("M38 58L78 8L118 56", MR, 2.4, 'stroke-dasharray="5 5"')+o.tank(126, 66, 1, 180)+o.k(0, 0, 160, 6, "#a86f49", 0), "Peluru mantul sekali. Bisa kena dia dari balik tembok, bisa juga balik ke kamu."],
    [o.lantai(0, "#e6cd8e")+o.geser(o.tank(30, 56, 0), 44, 0, 2)+o.b(104, 56, 10)+o.isi("M104 48L111 51Q111 60 104 64Q97 60 97 51Z", TS), "Lindas bulatan yang muncul: nyawa, perisai, tembakan tiga, atau kebut."]
  ], ["Peti kayu hancur kalau ditembak dua kali.","Arena ganti tiap ronde."]],
  jejak:["Jangan nabrak garis. Duluan 5 poin.", [
    [o.k(0, 0, 160, 96, "#1a2744", 0)+o.g("M10 80H70V40H100", BR, 4)+o.g("M150 16H120V66", JG, 4)+o.b(100, 40, 4)+o.b(120, 66, 4), "Kamu jalan terus dan ninggalin garis. Tinggal belok kiri atau kanan."],
    [o.k(0, 0, 160, 96, "#1a2744", 0)+o.g("M16 80V30H110", BR, 4)+o.geser(o.b(80, 78, 4, JG), 0, -40, 1.6)+o.g("M80 90V80", JG, 4)+o.t(80, 22, "Kena!", 10, KN), "Nabrak garis siapa pun, rintangan, atau tepi berarti kalah."],
    [o.k(0, 0, 160, 96, "#1a2744", 0)+o.g("M10 50H64M92 50H150", BR, 4)+o.geser(o.b(78, 84, 4, JG), 0, -66, 2, 0), "Garisnya sesekali putus. Celah itu bisa kamu tembus."]
  ], ["Potong jalannya, bikin dia kejebak.","Ambil bulatan buat hapus garis, tembus garis, atau kebut."]],
  meriam:["Habiskan nyawanya. Menang 2 ronde, juara.", [
    [o.lantai(74)+o.k(18, 62, 18, 12, BR)+o.ayun(o.g("M27 62L48 44", GL, 6), 27, 62, 12, 2.4)+o.g("M52 40Q92 0 128 64", MR, 2, 'stroke-dasharray="4 5"')+o.k(120, 62, 18, 12, JG), "Tarik di layar buat atur sudut dan tenaga, lalu tembak. Gantian."],
    [o.lantai(74)+o.geser(o.g("M30 26H74M44 38H92M24 50H62", TS, 3), 30, 0, 1.8, 0)+o.panah(104, 30, 140, 30, MR), "Lihat arah angin. Angin ngedorong pelurumu di udara."],
    [`<path d="M0 70H54Q80 96 106 70H160V96H0Z" fill="#8dbf74"/>`+o.b(80, 62, 16, JG)+o.b(80, 62, 8, KN)+o.k(118, 58, 18, 12, JG), "Ledakan melubangi tanah. Tanahnya ambrol, meriamnya ikut turun."]
  ], ["Lihat jatuhnya tembakan pertama, lalu geser sedikit.","Hati-hati kena ledakan sendiri."]],
  pesawat:["Satu nyetir, satu nembak. Lewati 8 sektor.", [
    [o.k(0, 0, 160, 96, "#1a2744", 0)+o.geser(o.isi("M80 34L96 70L80 62L64 70Z", KR), -20, 0, 2.4, 0)+o.org(28, 78, 0, 3)+o.org(132, 78, 1, 3)+o.t(28, 58, "nyetir", 8, KR)+o.t(132, 58, "nembak", 8, KR), "Lihat tugasmu di layar. Satu menghindar, satu ngarahin tembakan."],
    [o.k(0, 0, 160, 96, "#1a2744", 0)+o.isi("M40 40L56 76L40 68L24 76Z", KR)+o.geser(o.b(52, 50, 3, KN), 60, -22, .8, 0)+o.b(122, 26, 12, "#8b91a0")+o.omong(100, 66, "Batu di kanan!", -1), "Saling kasih tahu. Yang nembak lihat musuh, yang nyetir lihat jalan."],
    [o.k(0, 0, 160, 96, "#1a2744", 0)+[0,1,2,3,4,5].map(i => o.bintang(26+i*21, 34, 8)).join("")+o.tbl(80, 70, "Tembakan super", KN), "Kumpulkan 6 bintang buat tembakan super."]
  ], ["Tugasnya ditukar tiap sektor.","Sektor 4 dan 8 ada induk musuh."]],
  maling:["Ambil semua permata, lalu keluar berdua.", [
    [o.k(0, 0, 160, 96, "#3a4568", 0)+o.b(40, 70, 9, KN)+o.org(40, 66, 0)+o.k(96, 14, 8, 34, KN, 2)+o.geser(o.k(96, 48, 8, 34, KN, 2), 0, 34, 2.4)+o.org(124, 56, 1), "Satu berdiri di pijakan, pintu dengan tanda yang sama kebuka buat yang lain."],
    [o.k(0, 0, 160, 96, "#3a4568", 0)+o.ayun(`<path d="M30 48L110 20V76Z" fill="#f5c13d66"/>`+o.b(30, 48, 8, MR), 30, 48, 16, 3)+o.b(132, 26, 13, HJ)+o.org(132, 28, 0, 3), "Jauhi senter penjaga. Tanaman bisa buat sembunyi."],
    [o.k(0, 0, 160, 96, "#3a4568", 0)+o.org(100, 58, 1)+o.g("M86 30V74M94 30V74M106 30V74M114 30V74", "#8b91a0", 3)+o.geser(o.org(30, 58, 0), 38, 0, 2), "Dia ketangkap? Dekati buat bebasin."]
  ], ["Kena senter sebentar belum ketahuan, cepat mundur.","Tunggu penjaganya balik badan."]],
  benteng:["Tahan 10 serangan. Uangnya dipakai bareng.", [
    [o.lantai(0, "#a5c98a")+`<path d="M0 60H160V80H0Z" fill="#d9c08a"/>`+`<circle cx="80" cy="36" r="13" fill="#fff6" ${garisT} stroke-dasharray="4 3"/>`+o.geser(o.org(40, 40, 0), 24, 0, 2)+o.kedip(o.k(72, 18, 16, 24, "#8b91a0", 3)+o.k(69, 14, 22, 7, BR, 2), 2, .5), "Berdiri dekat lingkaran buat bangun menara."],
    [o.lantai(0, "#a5c98a")+`<path d="M0 60H160V80H0Z" fill="#d9c08a"/>`+o.k(72, 22, 16, 24, "#8b91a0", 3)+o.geser(o.zom(20, 70), 60, 0, 2.6, 0)+o.geser(o.b(80, 34, 2.4, MR), 10, 34, .9, 0)+o.k(142, 40, 18, 40, MR, 3), "Menara dan kalian otomatis nembak musuh yang mau masuk gerbang."],
    [o.lantai(0, "#a5c98a")+[50,80,110].map((x, i) => o.geser(o.b(x, 60, 6, KN), 0, -6, 1+i*.2, 0)).join("")+o.geser(o.org(24, 58, 0), 50, 0, 2)+o.t(80, 26, "Ambil koinnya!", 10), "Pungut koin yang jatuh, itu modal menara berikutnya."]
  ], ["Bagi posisi: satu di depan, satu di belakang.","Serangan 5 dan 10 ada bosnya."]],
  ular:["Sampai kotak 100 duluan.", [
    [o.petak(20, 16, 20, 16, 6, 4, "#fff3cf", "#f7dfa0")+o.dadu(142, 30, "5")+o.lompat(o.org(30, 66, 0), 40, 14, 2), "Pencet Kocok, pionmu jalan sebanyak angka dadu."],
    [o.petak(20, 16, 20, 16, 6, 4, "#fff3cf", "#f7dfa0")+o.g("M58 74L74 24M68 76L84 26M61 64H71M65 52H75M69 40H79", "#8d5a3b", 2.6)+o.g("M118 26Q100 40 116 52T112 74", HJ, 7), "Kena tangga, naik. Digigit ular, turun."],
    [o.g("M24 30Q10 46 28 56T20 82", HJ, 8)+o.k(46, 16, 104, 62, "#fff", 8)+o.t(98, 34, "Pertanyaan jujur", 9)+o.k(56, 42, 84, 24, "#f1e8d0", 4)+o.g("M62 50H120M62 58H104", "#8b91a0", 2), "Yang digigit ular harus jawab pertanyaan. Jawabannya bisa dibaca kalian berdua."]
  ], ["Semua jawaban tersimpan di Riwayat jawaban."]],
  juragan:["Jadi yang paling kaya setelah 20 putaran.", [
    [o.petak(16, 58, 26, 24, 5, 1, "#fff3cf", "#f7dfa0")+o.dadu(28, 26, "3")+o.dadu(46, 26, "4")+o.lompat(o.org(30, 56, 0), 52, 16, 2), "Lempar dua dadu. Berhenti di kota kosong, kamu boleh beli."],
    [o.k(56, 40, 48, 40, BR, 4)+o.isi("M66 66V52L80 42L94 52V66Z")+o.org(32, 66, 1)+o.geser(o.b(40, 34, 7, KN), 74, 0, 1.8, 0)+o.org(130, 66, 0), "Dia berhenti di kotamu? Dia bayar sewa ke kamu."],
    [[0,1,2].map(i => o.k(24+i*42, 66-i*14, 28, 18+i*14, [HJ,KN,MR][i], 3)).join("")+o.panah(20, 48, 110, 14, GL), "Berhenti lagi di kota sendiri buat bangun. Makin tinggi, makin mahal sewanya."]
  ], ["Lewat Mulai dapat 150.","Kalau uang habis, kotamu dijual paksa setengah harga."]],
  warna:["Habiskan kartumu duluan. Menang 3 ronde.", [
    [o.kartu(62, 48, "7", MR, "#fff")+o.geser(o.kartu(116, 48, "2", MR, "#fff"), -34, 0, 2)+o.t(80, 84, "Warna sama", 9), "Taruh kartu yang warnanya sama dengan kartu di meja."],
    [o.kartu(62, 48, "7", MR, "#fff")+o.geser(o.kartu(116, 48, "7", BR, "#fff"), -34, 0, 2)+o.t(80, 84, "Angka sama", 9), "Atau angkanya sama. Nggak punya dua-duanya? Ambil satu kartu."],
    [o.kartu(40, 44, "5", HJ, "#fff")+o.t(40, 78, "sisa 1", 8)+o.geser(o.tbl(108, 42, "Satu!", MR, 44), 0, -4, .8, 0), "Tinggal satu kartu? Cepat pencet Satu. Kalau dia lihat duluan, kamu ambil 2 kartu."]
  ], ["Kartu ganti warna bisa dipakai kapan saja.","Lewati, ambil 2, dan ambil 4 bikin kamu jalan lagi."]],
  golf:["Masukkan bola dengan pukulan paling sedikit.", [
    [o.lantai(0, "#8dbf74")+o.b(40, 58, 5)+o.g("M40 58L18 74", GL, 2, 'stroke-dasharray="4 4"')+o.geser(o.b(18, 74, 4, KN), -6, 6, 1.6)+o.panah(48, 52, 90, 26), "Tarik ke belakang dari bola, lalu lepas. Makin jauh tarikannya, makin kencang."],
    [o.lantai(0, "#8dbf74")+o.k(66, 30, 12, 66, "#a86f49", 2)+o.g("M30 70L72 12L112 52", KR, 2, 'stroke-dasharray="4 4"')+o.b(30, 70, 5)+o.b(116, 56, 7, GL)+o.k(0, 0, 160, 8, "#a86f49", 0), "Manfaatkan pantulan tembok buat lewati rintangan."],
    [o.lantai(0, "#8dbf74")+o.isi("M20 40Q50 26 80 42T70 76Q30 80 20 40Z", TS)+o.isi("M100 40Q130 30 144 50T116 74Q96 66 100 40Z", "#f2d38f")+o.t(50, 58, "air", 9)+o.t(122, 58, "pasir", 9), "Hati-hati air dan pasir. Pasir bikin bola pelan."]
  ], ["Maksimal 8 pukulan per lubang."]],
  kapal:["Tenggelamkan semua kapalnya.", [
    [o.petak(36, 8, 11, 11, 8, 7, "#a9d6ea", "#97c9e0")+o.k(48, 20, 42, 9, "#8b91a0", 4)+o.k(92, 42, 9, 31, "#8b91a0", 4)+o.k(48, 64, 20, 9, "#8b91a0", 4), "Susun kapalmu diam-diam. Dia nggak bisa lihat."],
    [o.petak(36, 8, 11, 11, 8, 7, "#a9d6ea", "#97c9e0")+o.g("M62 24L68 30M68 24L62 30", KR, 2.6)+o.kedip(o.b(86.5, 46.5, 5, MR), 1.8, .4)+o.panah(140, 20, 96, 42), "Gantian nembak satu petak. Silang berarti meleset, merah berarti kena."],
    [o.petak(36, 8, 11, 11, 8, 7, "#a9d6ea", "#97c9e0")+o.k(70, 42, 42, 9, "#8b91a0", 4)+[75,86,97].map(x => o.b(x, 46.5, 4, MR)).join("")+o.kedip(o.b(108, 46.5, 4, MR), 1.8, .5), "Sudah kena? Coba petak di sebelahnya sampai tenggelam."]
  ], ["Kapalnya lima: satu isi 4, dua isi 3, dua isi 2."]],
  dam:["Makan semua biji dia, atau bikin dia nggak bisa jalan.", [
    [o.petak(38, 6, 14, 14, 6, 6, "#f7ecd0", "#a86f49")+o.geser(o.b(73, 69, 5.4, BR), 14, -14, 1.8), "Biji jalan serong ke depan satu kotak."],
    [o.petak(38, 6, 14, 14, 6, 6, "#f7ecd0", "#a86f49")+o.b(87, 55, 5.4, JG)+o.lompat(o.b(73, 69, 5.4, BR), 0, 0, 2)+o.panah(73, 69, 100, 42, KN), "Lompati biji dia buat makan. Kalau bisa makan, wajib makan. Bisa beruntun."],
    [o.petak(38, 6, 14, 14, 6, 6, "#f7ecd0", "#a86f49")+o.b(73, 13, 6, BR)+o.mahkota(73, 10)+o.panah(80, 20, 100, 40, KN)+o.panah(66, 20, 48, 40, KN), "Sampai ujung jadi raja. Raja boleh maju dan mundur."]
  ], ["Jaga baris belakangmu biar dia susah jadi raja."]],
  balik:["Punya keping paling banyak pas papannya penuh.", [
    [o.petak(38, 6, 14, 14, 6, 6, "#7fb08a", "#74a57f")+o.b(59, 41, 5.4, BR)+o.b(73, 41, 5.4, JG)+o.b(87, 41, 5.4, JG)+o.geser(o.b(101, 41, 5.4, BR), 0, -4, 1.2, 0), "Taruh keping supaya keping dia kejepit di antara punyamu."],
    [o.petak(38, 6, 14, 14, 6, 6, "#7fb08a", "#74a57f")+[59,73,87,101].map(x => o.b(x, 41, 5.4, x === 73 || x === 87 ? JG : BR)).join("")+o.kedip(o.b(73, 41, 5.4, BR)+o.b(87, 41, 5.4, BR), 1.8, .45), "Semua yang kejepit berubah jadi warnamu. Datar, tegak, dan serong dihitung."],
    [o.petak(38, 6, 14, 14, 6, 6, "#7fb08a", "#74a57f")+[[45,13],[115,13],[45,83],[115,83]].map(([x, y]) => o.b(x, y, 6, KN)).join(""), "Incar pojok. Keping di pojok nggak bisa dibalik lagi."]
  ], ["Titik di papan itu tempat yang boleh.","Di awal nggak usah rakus, yang penting posisinya."]],
  bohong:["Jangan sampai dadumu habis.", [
    [[0,1,2,3,4].map(i => o.dadu(30+i*19, 34, [2,4,4,1,6][i])).join("")+o.k(18, 58, 104, 26, GL, 6)+o.t(70, 75, "dadu dia ketutup", 9, KR)+o.org(142, 42, 0), "Kamu cuma lihat dadumu sendiri. Dadu dia tertutup."],
    [o.org(28, 76, 0)+o.org(132, 76, 1)+o.omong(52, 26, "Tiga angka 4", -1)+o.kedip(o.omong(110, 48, "Empat angka 4", 1), 2.4, .4), "Tawar: tebak ada berapa dadu angka itu dari semua dadu. Tawaran berikutnya harus lebih tinggi."],
    [o.tbl(80, 26, "Bohong!", MR, 60)+[0,1,2,3].map(i => o.dadu(46+i*22, 60, [4,4,1,2][i], i < 3 ? KN : KR)).join(""), "Nggak percaya? Tuduh bohong, semua dadu dibuka. Yang salah kehilangan satu dadu."]
  ], ["Angka 1 dihitung jadi angka apa saja."]],
  kabur:["Berdua berdiri di pintu keluar warna masing-masing.", [
    [o.petak(20, 16, 20, 20, 6, 3, "#e9dfc3", "#dfd3b2")+o.k(20, 76, 120, 6, GL, 0)+o.geser(o.org(30, 46, 0), 40, 0, 2)+o.org(130, 26, 1)+o.t(80, 10, "pakai tombol panah", 8), "Jalan satu kotak tiap langkah. Kalian boleh gerak kapan saja."],
    [o.petak(20, 16, 20, 20, 6, 3, "#e9dfc3", "#dfd3b2")+o.b(50, 46, 8, KN)+o.org(50, 42, 0)+o.k(82, 16, 16, 40, KN, 2)+o.geser(o.org(112, 26, 1), -40, 0, 2.4)+o.t(50, 88, "injak pelat", 8), "Pelat yang diinjak membuka pintu warnanya. Kalau kamu pergi, pintunya nutup lagi."],
    [o.petak(20, 16, 20, 20, 6, 3, "#e9dfc3", "#dfd3b2")+o.geser(o.org(30, 46, 0)+o.k(44, 38, 16, 16, TNH, 2), 40, 0, 2.2)+o.b(110, 46, 8, KN), "Dorong kotak ke atas pelat biar pintunya tetap kebuka."]
  ], ["Kotak cuma bisa didorong, nggak bisa ditarik.","Mentok? Ulang ruangannya, nggak ada hukuman."]],
  sandi:["Temukan 15 kata hijau dalam 10 putaran.", [
    [o.hp(20, 6, 0, [0,1,2,3,4,5].map(i => o.k(25+i%2*17, 14+(i/2|0)*16, 15, 13, [HJ,KR,HJ,GL,KR,HJ][i], 2)).join(""))+o.hp(96, 6, 1, [0,1,2,3,4,5].map(i => o.k(101+i%2*17, 14+(i/2|0)*16, 15, 13, [KR,HJ,KR,HJ,GL,KR][i], 2)).join("")), "Kata hijau di layarmu beda dengan di layar dia. Kamu tahu yang harus dia tebak."],
    [o.org(24, 78, 0)+o.omong(62, 24, "LAUT, 2", -1, 9)+o.k(92, 46, 28, 16, HJ)+o.k(124, 46, 30, 16, HJ)+o.t(106, 57, "IKAN", 7)+o.t(139, 57, "KAPAL", 7), "Kasih satu kata yang nyambung ke beberapa kata hijaumu, plus jumlahnya."],
    [o.k(22, 32, 34, 22, HJ)+o.t(39, 47, "IKAN", 8)+o.k(64, 32, 34, 22, "#f1e8d0")+o.t(81, 47, "MEJA", 8)+o.k(106, 32, 34, 22, GL)+o.t(123, 47, "BOM", 8, KR)+o.t(39, 74, "lanjut", 8)+o.t(81, 74, "ganti giliran", 8)+o.t(123, 74, "tamat", 8, MR), "Kena hijau, boleh nebak lagi. Kena kata biasa, giliran ganti. Kena bom, langsung kalah."]
  ], ["Jangan kasih petunjuk yang mirip kata bom.","Ragu? Pencet Cukup setelah satu tebakan benar."]],
  warung:["Layani pesanan bareng selama lima hari.", [
    [o.hp(14, 4, 0, o.k(19, 14, 34, 16, KN, 3)+o.t(36, 24, "Santan 2", 6.4)+o.t(36, 46, "tombolnya?", 6, "#8b91a0"))+o.hp(102, 4, 1, o.t(124, 18, "Santan", 6.4)+[0,1,2,3].map(i => o.k(106+i*8.4, 24, 7.4, 10, i === 1 ? KN : "#fff", 1.5)).join("")), "Pesananmu muncul di layarmu, tapi tombolnya kebanyakan ada di layar dia."],
    [o.org(28, 76, 0)+o.org(132, 76, 1)+o.omong(58, 26, "Santan jadi 2!", -1)+o.kedip(o.omong(112, 50, "Oke, beres!", 1), 2.4, .45), "Teriakin pesananmu ke dia. Sambil itu, dengerin pesanan dia dan pencet di layarmu."],
    [o.k(20, 20, 120, 24, "#fff", 6)+o.t(80, 35, "Ada di panelmu", 9, "#2f8f5f")+o.k(20, 52, 120, 24, "#fff", 6)+o.t(80, 67, "Kasih tahu dia!", 9, MR), "Di bawah pesanan ada tulisannya: tombolnya di panelmu, atau di layar dia."]
  ], ["Main sambil duduk bareng atau teleponan.","Lima pelanggan kesal, warungnya tutup dan harinya diulang.","Saklar, tingkat 1 sampai 4, dan pilihan semuanya tinggal dipencet."]],
  bom:["Jinakkan semua modul sebelum waktunya habis.", [
    [o.hp(20, 6, 0, o.k(27, 24, 30, 24, MR, 4)+o.t(42, 40, "2:14", 9, "#fff"))+o.hp(96, 6, 1, o.g("M104 22H132M104 30H128M104 38H132M104 46H122", "#8b91a0", 2.4)), "Satu orang lihat bomnya, satu lagi pegang buku panduan. Nggak boleh ngintip."],
    [o.org(26, 78, 0)+o.org(134, 78, 1)+o.omong(62, 22, "Ada 4 kabel, atas merah", -1, 6.6)+o.kedip(o.omong(104, 50, "Potong yang kedua", 1, 6.6), 2.6, .45), "Yang lihat bom cerita apa yang ada. Yang pegang buku bacain harus ngapain."],
    [[MR,BR,KN,HJ].map((w, i) => o.g(`M30 ${22+i*16}H130`, w, 5)).join("")+o.kedip(`<path d="M72 30H88V46H72Z" fill="${KR}"/>`+o.g("M72 34L66 30M88 42L94 46", BR, 5), 2, .45)+o.t(140, 42, "2", 10), "Aturan dibaca dari atas ke bawah. Pakai aturan pertama yang cocok, sisanya abaikan."]
  ], ["Nyawanya cuma tiga. Salah tiga kali, bomnya meledak.","Ulangi kata dia sebelum mencet."]],
  pikiran:["Taruh semua kartu berurutan dari yang terkecil, tanpa ngomong.", [
    [o.kartu(40, 42, "12", "#fff", BR)+o.kartu(62, 42, "58", "#fff", BR)+o.k(94, 29, 18, 26, JG, 3.5)+o.k(116, 29, 18, 26, JG, 3.5)+o.t(114, 72, "kartu dia: rahasia", 7), "Kamu cuma lihat kartumu. Kartu dia rahasia."],
    [o.b(80, 48, 30, "#f1e8d0")+(tenang ? "" : `<g>${o.g("M80 48V28", GL, 3)}<animateTransform attributeName="transform" type="rotate" from="0 80 48" to="360 80 48" dur="4s" repeatCount="indefinite"/></g>`)+o.org(22, 66, 0)+o.org(138, 66, 1), "Kartumu kecil? Taruh cepat. Kartumu besar? Tunggu dulu, rasain temponya."],
    [o.kartu(56, 44, "12")+o.kartu(80, 44, "31")+o.geser(o.kartu(104, 44, "58"), 0, -6, 1.4)+o.panah(44, 74, 118, 74, HJ), "Kalau dia masih pegang yang lebih kecil, kalian kehilangan satu nyawa."]
  ], ["Bintang membuang kartu terkecil kalian berdua, tapi harus sama-sama setuju."]],
  obrolan:["Jawab jujur, lalu baca jawaban satu sama lain.", [
    [o.k(20, 14, 120, 24, "#fff", 7)+o.t(80, 30, "Satu pertanyaan", 9)+o.k(20, 46, 56, 34, "#f1e8d0", 5)+o.k(84, 46, 56, 34, "#f1e8d0", 5)+o.org(48, 66, 0, 3)+o.org(112, 66, 1, 3), "Kalian dapat pertanyaan yang sama dan nulis jawaban sendiri-sendiri."],
    [o.k(20, 24, 56, 48, BR, 6)+o.k(84, 24, 56, 48, JG, 6)+o.t(48, 54, "?", 22, "#fff")+o.t(112, 54, "?", 22, "#fff")+o.t(80, 88, "ketutup sampai dua-duanya selesai", 7), "Jawaban dia ketutup sampai kalian berdua selesai. Nggak ada batas waktu."],
    [o.k(14, 20, 132, 14, HJ, 5)+o.k(14, 40, 132, 14, KN, 5)+o.k(14, 60, 132, 14, MR, 5)+o.t(80, 30, "ringan", 8)+o.t(80, 50, "lebih dalam", 8)+o.t(80, 70, "paling dalam", 8, "#fff"), "Ada tiga babak, makin lama makin dalam. Tiap babak enam pertanyaan."]
  ], ["Ada 210 pertanyaan, jadi main lagi bakal dapat yang baru.","Tiap babak ada dua pertanyaan soal uang. Mau lebih? Pencet Tanya soal uang.","Nggak cocok sama pertanyaannya? Boleh diganti."]],
  gambar:["Gambar biar dia nebak, terus gantian.", [
    [o.k(16, 24, 38, 42, "#fff", 6)+o.geser(o.k(61, 24, 38, 42, KN, 6), 0, -7, 1.6)+o.k(106, 24, 38, 42, "#fff", 6)+["kucing","payung","roket"].map((t, i) => o.t(35+i*45, 48, t, 7.6)).join(""), "Yang gambar pilih satu dari tiga kata."],
    [o.k(20, 10, 86, 72, "#fff", 6)+o.g("M42 62Q36 30 62 32T84 62Z", GL, 3)+o.g("M44 38L42 22L54 32M70 32L82 22L82 40", GL, 3)+o.geser(o.g("M90 66L108 40", JG, 5), -10, -12, 1.4), "Gambar sejelas mungkin dalam 80 detik. Jangan nulis hurufnya."],
    [o.org(28, 78, 1)+o.omong(60, 26, "kucing!", -1, 9)+o.t(118, 48, "Benar!", 13, "#2f8f5f")+o.t(118, 66, "+2 dan +1", 9), "Tebakan benar: yang nebak dapat 2, yang gambar dapat 1."]
  ], ["Di tengah waktu, huruf pertamanya kelihatan."]],
  kompak:["Pilih jawaban yang sama dengan dia, 10 kali.", [
    [o.t(80, 20, "Pantai atau gunung?", 10)+o.k(18, 32, 58, 40, TS, 7)+o.k(84, 32, 58, 40, HJ, 7)+o.t(47, 56, "Pantai", 9)+o.t(113, 56, "Gunung", 9), "Muncul dua pilihan. Pilih yang paling kamu banget."],
    [o.org(40, 62, 0)+o.org(120, 62, 1)+o.k(26, 14, 28, 24, "#fff", 5)+o.k(106, 14, 28, 24, "#fff", 5)+o.t(40, 31, "?", 14)+o.t(120, 31, "?", 14), "Jawaban dibuka barengan setelah kalian berdua milih."],
    [[0,1,2,3,4,5,6,7,8,9].map(i => o.k(14+i*13.4, 40, 11, 14, i%4 === 2 ? MR : HJ, 3)).join("")+o.t(80, 28, "70% kompak", 11), "Makin banyak yang sama, makin tinggi kekompakan kalian."]
  ], ["Beda jawaban? Tanya kenapa, itu bagian serunya."]],
  cepat:["Selesaikan tantangan lebih cepat dari dia. 7 ronde.", [
    [o.petak(46, 14, 17, 17, 4, 4, "#fff", "#f1e8d0")+[1,2,3,4].map((n, i) => o.t(54.5+i*17, 26, n, 9)).join("")+o.t(54.5, 43, "5", 9)+o.geser(o.b(54.5, 40, 8, "#f5c13d88"), 17, 0, 1.2), "Tantangannya macam-macam: urutkan angka, cari warna yang beda, hitung cepat, baca warna tinta."],
    [o.org(34, 60, 0)+o.org(126, 60, 1)+o.t(34, 30, "8.2 detik", 9)+o.t(126, 30, "9.7 detik", 9)+o.bintang(34, 80, 7), "Kalian ngerjain bareng. Yang waktunya lebih kecil dapat poin."],
    [o.k(56, 26, 48, 34, MR, 7)+o.t(80, 48, "+1 detik", 9, "#fff")+o.t(80, 78, "Salah ketuk", 9), "Salah ketuk nambah satu detik, jadi jangan asal pencet."]
  ], ["Tantangan tinta: pilih warnanya, bukan tulisannya."]],
  kata:["Tebak kata lima huruf dalam 6 kali coba.", [
    [["K","A","P","A","L"].map((h, i) => o.k(22+i*24, 32, 20, 26, "#fff", 4)+o.t(32+i*24, 51, h, 14)).join(""), "Ketik kata lima huruf apa saja buat mulai. Kata rahasia kalian beda."],
    [["K","A","P","A","L"].map((h, i) => o.k(22+i*24, 18, 20, 26, [HJ,"#cfc6ad",KN,HJ,"#cfc6ad"][i], 4)+o.t(32+i*24, 37, h, 14)).join("")+o.t(80, 66, "Hijau: pas", 8.4, "#2f8f5f")+o.t(80, 80, "Kuning: ada, tempatnya salah", 8.4, "#9a7310"), "Warnanya jadi petunjuk buat tebakan berikutnya."],
    [[1,2,3,4,5,6].map(i => o.k(14+i*19, 74-(7-i)*9, 15, (7-i)*9+6, i === 1 ? KN : TS, 3)+o.t(21.5+i*19, 92, i, 7)).join("")+o.t(114, 26, "poin", 8), "Makin sedikit tebakan, makin besar poinnya. Ada tiga ronde."]
  ], ["Mulai dari kata yang banyak huruf hidupnya."]],
  suit:["Duluan menang 3 kali. Yang kalah kena tantangan.", [
    [["✊","✌️","✋"].map((h, i) => `<text x="${36+i*44}" y="52" font-size="30" text-anchor="middle">${h}</text>`).join(""), "Pilih batu, gunting, atau kertas. Dibukanya barengan."],
    [`<text x="34" y="42" font-size="22" text-anchor="middle">✊</text><text x="80" y="42" font-size="22" text-anchor="middle">✌️</text><text x="126" y="42" font-size="22" text-anchor="middle">✋</text>`+o.panah(46, 36, 66, 36)+o.panah(92, 36, 112, 36)+o.panah(126, 52, 34, 52, MR, -30), "Batu ngalahin gunting, gunting ngalahin kertas, kertas ngalahin batu."],
    [o.k(30, 18, 100, 50, KN, 8)+o.t(80, 40, "Tantangan", 12)+o.t(80, 56, "buat yang kalah", 8)+o.org(80, 86, 1, 2.6), "Yang kalah dapat tantangan acak. Yang menang boleh ngacak lagi."]
  ], ["Harus dilakuin beneran, ya!"]],
  empat:["Jejerkan empat keping duluan.", [
    [o.k(34, 18, 92, 70, BR, 6)+[0,1,2,3,4].flatMap(i => [0,1,2].map(j => o.b(46+i*17, 32+j*21, 7, j === 2 && i === 2 ? KN : KR))).join("")+o.geser(o.b(63, 10, 7, KN), 0, 64, 1.8), "Pilih kolom, kepingmu jatuh ke paling bawah."],
    [o.k(34, 18, 92, 70, BR, 6)+[0,1,2,3,4].flatMap(i => [0,1,2].map(j => o.b(46+i*17, 32+j*21, 7, j === 2 && i < 4 ? KN : KR))).join("")+o.g("M46 74H97", MR, 3), "Empat sejajar menang. Datar, tegak, atau miring."],
    [o.k(34, 18, 92, 70, BR, 6)+[0,1,2,3,4].flatMap(i => [0,1,2].map(j => o.b(46+i*17, 32+j*21, 7, j === 2 && i < 3 ? MR : j === 2 && i === 3 ? KN : KR))).join("")+o.t(80, 12, "Tutup jalannya!", 8), "Dia sudah punya tiga? Tutup ujungnya."]
  ], ["Kolom tengah paling banyak peluangnya."]],
  kartu:["Kumpulkan pasangan paling banyak.", [
    [[0,1,2,3].map(i => o.k(20+i*32, 28, 24, 36, i === 1 ? "#fff" : BR, 4)).join("")+o.bintang(64, 46, 8), "Buka dua kartu tiap giliran."],
    [o.k(38, 28, 28, 40, "#fff", 4)+o.k(94, 28, 28, 40, "#fff", 4)+o.bintang(52, 48, 9)+o.bintang(108, 48, 9)+o.t(80, 86, "Cocok, jalan lagi", 9, "#2f8f5f"), "Gambarnya sama? Pasangan itu milikmu dan kamu jalan lagi."],
    [o.k(38, 28, 28, 40, "#fff", 4)+o.k(94, 28, 28, 40, "#fff", 4)+o.bintang(52, 48, 9)+o.b(108, 48, 9, MR)+o.t(80, 86, "Ingat tempatnya!", 9), "Beda? Kartunya ditutup lagi dan giliran pindah."]
  ], ["Perhatikan juga kartu yang dibuka dia."]]
};

/* ----- jendelanya ----- */
const PD = { g:null, i:0 };
function lukisPanduan() {
  const [tuju, L, trik] = PANDUAN[PD.g], n = L.length+1, akhir = PD.i === L.length, e = $("isiPanduan"), k = typeof TOMBOL7 !== "undefined" && TOMBOL7[PD.g]; $("judulPanduan").textContent = DAFTAR[PD.g].nama; e.innerHTML = "";
  if (!akhir) { const [s, t] = L[PD.i], a = elemen("div", "", "seniP"); a.innerHTML = `<svg viewBox="0 0 160 96" aria-hidden="true">${s}</svg>`; if (PD.i === 0) e.append(elemen("p", tuju, "tujuP")); e.append(a, elemen("p", typeof t === "function" ? t(sentuh) : t, "teksP")); }
  else { if (k) { const b = elemen("div", "", "tombol7"); [[PD.g === "balap" ? "Belok" : "Jalan", sentuh ? "Tuas" : "WASD"], ...k.map(([a, c]) => [a, sentuh ? "Tombol" : c])].forEach(([a, c]) => { const s = elemen("span", ""); s.append(elemen("kbd", c), a); b.append(s); }); e.append(elemen("h3", "Tombolnya"), b); } e.append(elemen("h3", "Biar jago")); const u = elemen("ul", "", "trikP"); trik.forEach(t => u.append(elemen("li", t))); e.append(u); }
  const d = $("titikPanduan"); d.innerHTML = ""; for (let i = 0; i < n; i++) d.append(elemen("i", "", i === PD.i ? "kini" : "")); $("btnPdMundur").style.visibility = PD.i ? "visible" : "hidden"; $("btnPdMaju").textContent = akhir ? "Siap main" : "Lanjut";
}
function bukaPanduan(g) { if (!PANDUAN[g]) return; PD.g = g; PD.i = 0; simpan("pandu-"+g, "1"); lukisPanduan(); if (!$("panduan").open) $("panduan").showModal(); }
const geserPanduan = n => { const b = PD.i+n; if (b < 0) return; if (b > PANDUAN[PD.g][1].length) return $("panduan").close(); PD.i = b; lukisPanduan(); BUNYI.keping(); };
addEventListener("DOMContentLoaded", () => {
  $("btnPdMaju").onclick = () => geserPanduan(1); $("btnPdMundur").onclick = () => geserPanduan(-1); $("btnPdTutup").onclick = () => $("panduan").close(); $("btnPanduan").onclick = () => bukaPanduan(state.game || "ular");
  $("panduan").onclick = e => { if (e.target === $("panduan")) $("panduan").close(); }; $("panduan").addEventListener("keydown", e => { if (e.key === "ArrowRight") geserPanduan(1); if (e.key === "ArrowLeft") geserPanduan(-1); });
  // pertama kali main satu game: buka sendiri, asal belum di tengah permainan yang pakai waktu
  setInterval(() => { if (!state || !window.kodeRoom || !state.nama || !state.nama[0] || !state.nama[1] || ambil("tanpapandu")) return; const g = state.game || "ular", d = state.d; if ($("panduan").open) { if (PD.g !== g) $("panduan").close(); return; } if (ambil("pandu-"+g) || document.querySelector("dialog[open]") || state.kuis || d && (d.usai || d.fase === "main" && (AKSI.includes(g) || ["warung","bom","cepat"].includes(g)))) return; bukaPanduan(g); }, 700);
});
