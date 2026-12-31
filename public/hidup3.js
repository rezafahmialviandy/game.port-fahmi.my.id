/* ===== KARTU, DADU, DAN BENDA MEJA: gerak 3D tanpa WebGL (transform biasa, ringan di HP) ===== */
const tengahKotak = e => { const r = e.getBoundingClientRect(); return { x:r.left+r.width/2, y:r.top+r.height/2, l:e.offsetWidth || r.width }; }, tampak = e => e && e.isConnected && e.offsetWidth > 0;
/* Terbangkan salinan kartu dari satu tempat ke tempat aslinya. balik = mulai dari punggung kartu */
function terbang(dari, el, { balik = false, lama = 460, tunda = 0, putar = -14, punggung = "kw balikW" } = {}) {
  if (tenang || document.hidden || !dari || !tampak(el)) return; const k = tengahKotak(el), t = el.offsetHeight, w = elemen("div", "", "terbang3"), isi = elemen("div", "", "isiT"), d = el.cloneNode(true); d.removeAttribute("id"); d.classList.remove("mendaratW","jatuhP","bisa"); d.style.cssText += ";margin:0;transform:none;rotate:none;translate:none;width:100%;height:100%;visibility:visible;animation:none";
  w.style.cssText = `left:${k.x-k.l/2}px;top:${k.y-t/2}px;width:${k.l}px;height:${t}px`; w.style.setProperty("--lk", k.l+"px"); isi.append(d); if (balik) { const b = elemen("div", "", punggung + " punggungT"); isi.append(b); } w.append(isi); w.setAttribute("aria-hidden", "true"); document.body.append(w); el.style.visibility = "hidden";
  const dx = dari.x-k.x, dy = dari.y-k.y, s = dari.l/k.l, a = isi.animate([{ transform:`translate3d(${dx}px,${dy}px,0) scale(${s}) rotateY(${balik ? 180 : 0}deg) rotateZ(${putar}deg)` }, { transform:`translate3d(${dx*.42}px,${dy*.42-34}px,120px) scale(${(s+1)/2}) rotateX(18deg) rotateY(${balik ? 84 : -22}deg) rotateZ(${putar*.4}deg)`, offset:.52 }, { transform:"none" }], { duration:lama, delay:tunda, easing:"cubic-bezier(.3,.1,.25,1)", fill:"both" }), beres = () => { w.remove(); el.style.visibility = ""; }; a.onfinish = a.oncancel = beres; setTimeout(beres, lama+tunda+400);
}
const geserHalus = (el, dari, lama = 320) => { if (tenang || !dari || !tampak(el)) return; const k = tengahKotak(el), dx = dari.x-k.x, dy = dari.y-k.y; if (Math.hypot(dx, dy) > 2) el.animate([{ translate:`${dx}px ${dy}px` }, { translate:el.style.translate || "0px 0px" }], { duration:lama, easing:"cubic-bezier(.2,.8,.2,1)" }); };
const bungkus = (g, sebelum, sesudah) => { const asli = PANGGUNG[g].gambar; PANGGUNG[g].gambar = function (el, d) { let s = null; try { s = sebelum(el, d); } catch (e) {} const h = asli.call(this, el, d); try { sesudah(el, d, s); } catch (e) { console.error("gerak", e); } return h; }; };

/* --- Dadu kubus --- */
const MUKA3 = ["", "rotateY(90deg)", "rotateX(90deg)", "rotateX(-90deg)", "rotateY(-90deg)", "rotateY(180deg)"], HADAP3 = [[0,0],[0,-90],[-90,0],[90,0],[0,90],[0,180]], POSE3 = "perspective(420px) rotateX(-17deg) rotateY(-21deg)";
function kubus(n, tutup) {                       // n = mata yang menghadap depan; tutup = dadu rahasia
  const s = elemen("span", "", "kubus" + (tutup ? " rahasia" : "")), c = elemen("span", "", "badanK"), [x, y] = HADAP3[n-1]; c.innerHTML = MUKA3.map((r, i) => `<i style="transform:${r} translateZ(calc(var(--sk)*.495))">${tutup ? "?" : mukaDadu(i+1)}</i>`).join(""); c.style.transform = `${POSE3} rotateX(${x}deg) rotateY(${y}deg)`; c.children[[1,5,1,1,0,4][n-1]].className = "sisi"; c.dataset.m = n; s.append(c, elemen("span", "", "bayangK")); if (!tutup) s.setAttribute("aria-label", "mata " + n); return s;
}
function gulirkan(s, tunda = 0, lama = 900) {
  if (tenang || document.hidden) return; const c = s.firstChild, [x, y] = HADAP3[c.dataset.m-1], q = Math.random() < .5 ? -1 : 1, p = (t, a, b, g) => `translate(${g}px,${t}px) ${POSE3} rotateX(${x+a}deg) rotateY(${y+b}deg)`;
  c.animate([{ transform:p(-86, 720, 540*q, -34*q), easing:"cubic-bezier(.5,0,.9,.6)" }, { transform:p(0, 420, 300*q, -16*q), offset:.4, easing:"cubic-bezier(.1,.6,.5,1)" }, { transform:p(-26, 230, 150*q, -7*q), offset:.6, easing:"cubic-bezier(.5,0,.9,.6)" }, { transform:p(0, 70, 40*q, -2*q), offset:.8, easing:"ease-out" }, { transform:p(0, 0, 0, 0) }], { duration:lama, delay:tunda, fill:"backwards" });
  s.lastChild.animate([{ transform:"scale(.4)", opacity:.1 }, { transform:"none", opacity:1, offset:.4 }, { transform:"scale(.75)", opacity:.5, offset:.6 }, { transform:"none", opacity:1, offset:.8 }, { transform:"none", opacity:1 }], { duration:lama, delay:tunda, fill:"backwards" });
}

/* --- Kartu Warna --- */
const ingatW = { tangan:[] }, urutkan = L => [...L].sort((a, b) => a-b);
function kipas(t) {                              // tangan dibuka seperti kipas, per baris
  const B = new Map(); for (const k of t.children) { const y = Math.round(k.offsetTop/12); if (!B.has(y)) B.set(y, []); B.get(y).push(k); } const arah = t.classList.contains("lawanW") ? -1 : 1; for (const L of B.values()) L.forEach((k, i) => { const m = i-(L.length-1)/2, s = Math.min(3.2, 22/L.length); k.style.rotate = (m*s*arah).toFixed(2) + "deg"; k.style.translate = `0 ${(m*m*Math.min(1.1, 9/L.length)*.55*arah).toFixed(1)}px`; });
}
bungkus("warna", el => el.querySelector(".mejaW") && { n:el.dataset.n, t:[...el.querySelectorAll(".tanganW:not(.lawanW) .kw")].map(tengahKotak), l:[...el.querySelectorAll(".lawanW .kw")].map(tengahKotak) }, (el, d, s) => {
  const tangan = el.querySelector(".tanganW:not(.lawanW)"), lawan = el.querySelector(".lawanW"); if (!tangan || s && s.n === el.dataset.n && tangan.dataset.k) return; tangan.dataset.k = 1; kipas(tangan); kipas(lawan);
  const lama = ingatW.tangan.slice(), kini = urutkan(d.tanganku), dek = tengahKotak(el.querySelector(".dekW .kw")), a = d.akhir, atas = el.querySelectorAll(".dekW")[1].firstChild; ingatW.tangan = kini; if (!s || +s.n >= d.n) return; atas.classList.remove("mendaratW");
  if (a && a.tipe === "main") { if (a.pemain === saya) { const i = lama.indexOf(a.kartu); terbang(s.t[i] || s.t[s.t.length>>1], atas, { putar:9 }); if (i >= 0) { lama.splice(i, 1); s.t.splice(i, 1); } } else terbang(s.l[s.l.length>>1], atas, { balik:!d.tanganmu, putar:-10 }); }
  let baru = 0; [...tangan.children].forEach((k, n) => { const i = lama.indexOf(kini[n]); if (i >= 0) { geserHalus(k, s.t[i]); lama.splice(i, 1); s.t.splice(i, 1); } else terbang(dek, k, { balik:true, tunda:120+90*baru++ }); });
  const L = [...lawan.children]; if (!d.tanganmu) L.slice(s.l.length).forEach((k, i) => terbang(dek, k, { tunda:120+90*i }));
});

/* --- Baca Pikiran --- */
bungkus("pikiran", el => el.querySelector(".tanganP") && { n:el.dataset.n, t:[...el.querySelectorAll(".tanganP .angkaP")].map(tengahKotak) }, (el, d, s) => {
  const atas = el.querySelector(".mejaP .jatuhP"), a = d.akhir; if (!atas || !s || s.n === el.dataset.n || !a) return; atas.classList.remove("jatuhP"); const k = tengahKotak(atas); if (a.pemain === saya) terbang(s.t[0] || { x:k.x, y:k.y+160, l:k.l*.7 }, atas, { putar:8 }); else if (!a.bintang) terbang({ x:k.x, y:Math.max(-40, k.y-220), l:k.l*.7 }, atas, { balik:true, punggung:"angkaP punggungP" });
  [...el.querySelectorAll(".tanganP .angkaP")].forEach((b, i) => geserHalus(b, s.t[i+(a.pemain === saya ? 1 : 0)]));
});

/* --- Kartu Jodoh: kartu diangkat dari meja lalu dibalik --- */
bungkus("kartu", el => [...el.querySelectorAll(".kartu")].map(b => b.classList.contains("buka")), (el, d, s) => {
  const K = [...el.querySelectorAll(".kartu")]; if (!s.length) { if (!tenang) K.forEach((b, i) => b.animate([{ transform:"translateY(-60px) translateZ(220px) rotateX(-60deg) rotateZ(20deg)", opacity:0 }, { transform:"none", opacity:1 }], { duration:480, delay:i*32, easing:"cubic-bezier(.2,.8,.2,1)", fill:"backwards" })); return; } if (tenang) return;
  K.forEach((b, i) => { const buka = b.classList.contains("buka"); if (buka === s[i]) return; const [p, q] = buka ? [0, 180] : [180, 0]; b.animate([{ transform:`rotateY(${p}deg)` }, { transform:`translateZ(85px) rotateX(-10deg) rotateY(90deg)`, offset:.5 }, { transform:`rotateY(${q}deg)` }], { duration:540, easing:"cubic-bezier(.35,.1,.3,1)" }); });
});

/* --- Kata Sandi: petak dibalik saat ketahuan --- */
bungkus("sandi", el => [...el.querySelectorAll(".gridS button")].map(b => /, (?!ketemu)|ketemu/.test(b.getAttribute("aria-label") || "") + b.className + b.children.length), (el, d, s) => {
  if (!s.length || tenang) return; [...el.querySelectorAll(".gridS button")].forEach((b, i) => { const k = /, (?!ketemu)|ketemu/.test(b.getAttribute("aria-label") || "") + b.className + b.children.length; if (d.akhir && d.akhir.s === i && s[i] !== undefined && s[i] !== k) b.animate([{ transform:"perspective(500px) rotateX(180deg) scale(1.1)" }, { transform:"perspective(500px) translateZ(60px) rotateX(80deg)", offset:.5 }, { transform:"perspective(500px)" }], { duration:560, easing:"cubic-bezier(.3,.1,.3,1)" }); });
});

/* --- Kapal Perang: peluru jatuh dari langit --- */
function percik(x, y, W, n, v) { for (let i = 0; i < n; i++) { const p = elemen("i", "", "percik3"), a = Math.random()*6.283, s = v*(.4+Math.random()*.6), dx = Math.cos(a)*s, u = 6+Math.random()*8; p.style.cssText = `left:${x}px;top:${y}px;width:${u}px;height:${u}px;background:${W[i%W.length]}`; document.body.append(p); const q = p.animate([{ transform:"translate(-50%,-50%)" }, { transform:`translate(${dx*.6}px,${-s*(.8+Math.random()*.5)}px) rotate3d(1,1,0,240deg) scale(1.3)`, offset:.4, easing:"ease-in" }, { transform:`translate(${dx}px,${s*.35}px) rotate3d(1,1,0,520deg) scale(.2)`, opacity:.6 }], { duration:560+Math.random()*320, easing:"cubic-bezier(.1,.7,.5,1)" }); q.onfinish = q.oncancel = () => p.remove(); setTimeout(() => p.remove(), 1300); } }
bungkus("kapal", el => el.dataset.n, (el, d, n) => {
  if (tenang || document.hidden || !d.akhir || n === undefined || +n+1 !== d.n) return; const t = el.querySelector(".laut .baru"); if (!t) return; const k = tengahKotak(t), kena = t.classList.contains("kena"), r = elemen("i", "", "rudal3"); r.style.cssText = `left:${k.x}px;top:${k.y}px`; document.body.append(r);
  const a = r.animate([{ transform:"translate(-50%,-50%) translate(-150px,-430px) scale(2.6) rotate(-19deg)" }, { transform:"translate(-50%,-50%) scale(.6) rotate(-19deg)" }], { duration:400, easing:"cubic-bezier(.5,0,.9,.7)" }), beres = () => { if (!r.isConnected) return; r.remove(); if (kena) { percik(k.x, k.y, ["#dd4b39","#f5c13d","#fffaf0","#4c5568"], d.akhir.karam ? 26 : 14, d.akhir.karam ? 95 : 62); t.closest(".laut").animate([{ translate:"0 0" }, { translate:"6px -4px" }, { translate:"-5px 3px" }, { translate:"0 0" }], { duration:220 }); } else percik(k.x, k.y, ["#dff1f8","#8fc7de","#ffffff"], 11, 44); }; a.onfinish = beres; setTimeout(beres, 700);
});

/* --- Permukaan yang miring mengikuti tetikus --- */
const MIRING = ".ubin,.opsi button,.pilihTangan button,.kartuZ button,.mejaW .kw,.gridS button,.senjataM button,.mukaD button,.tanganP button.angkaP:not(.nantiP)"; let miringE = null;
const tegakkan = () => { const e = miringE; miringE = null; if (e) { const r = e.style.rotate; e.style.rotate = ""; if (r && e.isConnected) e.animate([{ rotate:r }, { rotate:"1 0 0 0deg" }], { duration:260, easing:"cubic-bezier(.2,.8,.2,1)" }); } };
document.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || tenang) return; const t = e.target.closest && e.target.closest(MIRING); if (t !== miringE) tegakkan(); if (!t || t.disabled) return; miringE = t; const r = t.getBoundingClientRect(), x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5, m = Math.hypot(x, y); t.style.rotate = m < .02 ? "" : `${(-y).toFixed(3)} ${x.toFixed(3)} 0 ${Math.min(13, m*22).toFixed(1)}deg`; }, { passive:true });
document.addEventListener("pointerleave", tegakkan);
