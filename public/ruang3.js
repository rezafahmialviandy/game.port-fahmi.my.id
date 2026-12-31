/* ===== MESIN 3D: satu kanvas WebGL yang dipindah ke arena yang sedang tampil. Kalau tidak kuat atau tidak ada, gambar datar yang lama dipakai. ===== */
const T3 = { siap:false, mati:false, aktif:false, r:null, kanvas:null, mutu:0, lambat:0, n:0, adegan:null, kunci:null }, TIGA = {};
const M3 = {}, G3 = {}, ponsel3 = matchMedia("(pointer:coarse)").matches;
function mulai3() {
  try {
    const r = T3.r = new THREE.WebGLRenderer({ antialias:true, powerPreference:"high-performance" }); T3.kanvas = r.domElement; T3.kanvas.className = "kanvas3"; T3.kanvas.setAttribute("aria-hidden", "true"); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    T3.kanvas.addEventListener("webglcontextlost", () => { matikan3(); });
    M3.warna = new THREE.MeshLambertMaterial({ vertexColors:true }); M3.kilap = new THREE.MeshPhongMaterial({ vertexColors:true, shininess:70, specular:0x555555 }); M3.putih = new THREE.MeshBasicMaterial({ color:"#ffffff" }); T3.siap = true; pasangKlik3(); document.documentElement.classList.add("ada3"); panaskan3();
  } catch (e) { T3.mati = true; }
}
async function panaskan3() {                     // siapkan semua jenis bahan di lobi, supaya adegan pertama tidak tersendat
  try {
    const a = adegan3(20, 20, {}), g = kotak3(1, 1, 1), peta = lukisan3(2, 2, x => { x.fillStyle = "#fff"; x.fillRect(0, 0, 2, 2); }), P = M3.hangat = [M3.warna, M3.kilap, polos3("#ffffff"), nyala3("#ffffff"), nyala3("#ffffff", .5), new THREE.MeshLambertMaterial({ map:peta }), new THREE.MeshLambertMaterial({ side:2 })], b = gabung3([[g, "#ffffff"]]);
    P.forEach((m, i) => { const o = jala3(m.vertexColors ? b : g, m); o.position.set(3+i*2, 1, 10); a.s.add(o); }); a.s.add(ikon3("obat")); a.serpih.d.push({ x:5, y:3, z:5, vx:0, vy:0, vz:0, t:0, l:9, r:1, a:0, w:W3("#fff") }); majuSerpih(a, .001); bidikKamera(a, 1);
    if (T3.r.compileAsync) await T3.r.compileAsync(a.s, a.k); if (T3.siap && !T3.kunci) { T3.r.setSize(64, 64, false); T3.uk = ""; T3.r.render(a.s, a.k); } a.m.shadow.map && a.m.shadow.map.dispose();
  } catch (e) {}
}
function matikan3() { T3.siap = T3.aktif = false; T3.mati = true; T3.adegan = null; T3.kunci = null; if (T3.kanvas) T3.kanvas.remove(); document.documentElement.classList.remove("ada3"); document.querySelectorAll(".layarA[style*='--as']").forEach(e => e.style.removeProperty("--as")); }
addEventListener("load", () => setTimeout(() => { const s = document.createElement("script"); s.src = "/three.min.js?160"; s.onload = mulai3; s.onerror = () => T3.mati = true; document.head.append(s); }, 150));
function ukurMutu(dt) {                          // HP lambat: turunkan ketajaman, lalu bayangan, terakhir balik ke gambar datar
  if (document.hidden || dt <= 0 || dt > .4) return; T3.lambat += dt; if (++T3.n < 50) return; const rata = T3.lambat/T3.n; T3.lambat = T3.n = 0; if (rata < .026 || ambil("paksa3")) return;
  T3.mutu++; if (T3.mutu === 1) T3.r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25)); else if (T3.mutu === 2) T3.r.setPixelRatio(1); else if (T3.mutu === 3) { T3.r.shadowMap.enabled = false; if (T3.adegan) T3.adegan.s.traverse(o => { if (o.isLight) o.castShadow = false; if (o.material) o.material.needsUpdate = true; }); } else if (T3.mutu > 5 && rata > .07) matikan3(); T3.uk = "";
}

/* ===== BENTUK ===== */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), W3 = w => new THREE.Color(w);
const bentuk3 = (nama, f) => G3[nama] || (G3[nama] = f());
const bola3 = (r, n = 18) => new THREE.SphereGeometry(r, n, Math.round(n*.7)), tabung3 = (a, b, t, n = 20) => new THREE.CylinderGeometry(a, b, t, n), kotak3 = (x, y, z) => new THREE.BoxGeometry(x, y, z);
function bulat3(l, t, d, r = .5, g = 3) {        // kotak bersudut tumpul, berpusat di tengah
  r = Math.min(r, l/2-.01, t/2-.01, d/2-.01); const q = r*.7, f = new THREE.ExtrudeGeometry(kecilkan(l, d, r, q, g), { depth:t-q*2, bevelEnabled:true, bevelSize:q, bevelThickness:q, bevelSegments:g, curveSegments:g }); f.translate(0, 0, -(t-q*2)/2); f.rotateX(-Math.PI/2); return f;
}
function kecilkan(l, d, r, q) { const s = new THREE.Shape(), k = Math.max(.01, r-q), a = l/2-q-k, b = d/2-q-k; s.absarc(a, b, k, 0, Math.PI/2); s.absarc(-a, b, k, Math.PI/2, Math.PI); s.absarc(-a, -b, k, Math.PI, Math.PI*1.5); s.absarc(a, -b, k, Math.PI*1.5, Math.PI*2); return s; }
function gabung3(D) {                            // [bentuk, warna, x, y, z, rx, ry, rz, skala] -> satu bentuk berwarna
  const P = [], N = [], C = [], m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion();
  for (const [g0, w, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1] of D) { const g = g0.index ? g0.toNonIndexed() : g0.clone(), k = Array.isArray(s) ? V3(...s) : V3(s, s, s); q.setFromEuler(e.set(rx, ry, rz)); g.applyMatrix4(m.compose(V3(x, y, z), q, k)); const c = W3(w), p = g.attributes.position; P.push(p.array); N.push(g.attributes.normal.array); const a = new Float32Array(p.count*3); for (let i = 0; i < p.count; i++) { a[i*3] = c.r; a[i*3+1] = c.g; a[i*3+2] = c.b; } C.push(a); }
  const satu = L => { const n = new Float32Array(L.reduce((a, b) => a+b.length, 0)); let i = 0; for (const a of L) { n.set(a, i); i += a.length; } return n; }, h = new THREE.BufferGeometry(); h.setAttribute("position", new THREE.BufferAttribute(satu(P), 3)); h.setAttribute("normal", new THREE.BufferAttribute(satu(N), 3)); h.setAttribute("color", new THREE.BufferAttribute(satu(C), 3)); return h;
}
const jala3 = (g, m = M3.warna, b = true) => { const o = new THREE.Mesh(g, m); o.castShadow = b; o.receiveShadow = b; return o; };
const benda3 = (nama, f, m) => jala3(bentuk3(nama, () => gabung3(f())), m);
const nyala3 = (w, o = 1) => M3["n"+w+o] || (M3["n"+w+o] = new THREE.MeshBasicMaterial({ color:w, transparent:o < 1, opacity:o, depthWrite:o >= 1 }));
const polos3 = w => M3["p"+w] || (M3["p"+w] = new THREE.MeshLambertMaterial({ color:w }));
function lukisan3(l, t, f, skala = 8) { const c = document.createElement("canvas"); c.width = l*skala; c.height = t*skala; const x = c.getContext("2d"); x.scale(skala, skala); x.lineCap = x.lineJoin = "round"; f(x); const q = new THREE.CanvasTexture(c); q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 4; return q; }
function lantai3(s, l, t, f, skala) { const o = new THREE.Mesh(new THREE.PlaneGeometry(l, t), new THREE.MeshLambertMaterial({ map:lukisan3(l, t, f, skala) })); o.rotation.x = -Math.PI/2; o.position.set(l/2, 0, t/2); o.receiveShadow = true; s.add(o); return o; }
const cincin3 = (r, w = "#f5c13d", tebal = .5) => { const o = new THREE.Mesh(new THREE.RingGeometry(r-tebal, r, 40), nyala3(w)); o.rotation.x = -Math.PI/2; o.position.y = .12; return o; };

/* ===== ADEGAN & KAMERA ===== */
function adegan3(L, T, o = {}) {
  const s = new THREE.Scene(); s.background = W3(o.latar || "#22304d"); s.add(new THREE.HemisphereLight(o.langit || "#ffffff", o.tanah || "#8a8f7a", o.redup || 1.9)); const m = new THREE.DirectionalLight(o.matahari || "#fff1d6", o.terang || 2.3), j = Math.max(L, T)*.78; m.position.set(L*.5-j*.55, j*1.25, T*.5-j*.35+(o.depan || 0)); m.target.position.set(L/2, 0, T/2); m.castShadow = T3.mutu < 3; const c = m.shadow.camera; c.left = c.bottom = -j; c.right = c.top = j; c.near = 1; c.far = j*3.4; m.shadow.mapSize.setScalar(ponsel3 ? 1024 : 2048); m.shadow.normalBias = L*.004; m.shadow.bias = -.0006; s.add(m, m.target);
  const k = new THREE.PerspectiveCamera(o.fov || 25, 1, 1, 1200), a = { s, k, L, T, o, serpih:null, arwah:[], w:0, dasar:null, m, isi:{} }; a.serpih = serpih3(s); return a;
}
function bidikKamera(a, aspek) {                 // cari jarak supaya seluruh arena pas di layar
  const k = a.k, o = a.o, el = (o.miring || 56)*Math.PI/180, pu = (o.putar || 0)*Math.PI/180; k.aspect = aspek; k.updateProjectionMatrix(); let j = a.T*2, tx = a.L/2, tz = a.T/2, ty = 0; const h = o.tinggi || 5, S = o.titik || [[0,0,0],[a.L,0,0],[0,0,a.T],[a.L,0,a.T],[0,h,0],[a.L,h,0]], v = V3(0, 0, 0), pas = o.pas || .97;
  if (o.tegak) { ty = tz; tz = 0; }
  for (let n = 0; n < 40; n++) { k.position.set(tx+Math.sin(pu)*Math.cos(el)*j, ty+Math.sin(el)*j, tz+Math.cos(pu)*Math.cos(el)*j); k.lookAt(tx, ty, tz); k.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of S) { v.set(...p).project(k); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } const luas = Math.max((x1-x0)/2, (y1-y0)/2)/pas, t = Math.tan(k.fov*Math.PI/360)*j; const mx = (x0+x1)/2*t*aspek*.8, my = (y0+y1)/2*t*.8; if (o.tegak) { tx += mx; ty += my; } else { const u = my/Math.max(.4, Math.sin(el)); tx += mx*Math.cos(pu)-u*Math.sin(pu); tz -= mx*Math.sin(pu)+u*Math.cos(pu); } j *= 1+(luas-1)*.7; }
  a.dasar = { p:k.position.clone(), t:V3(tx, ty, tz) }; a.aspek = aspek;
}
function pakai3(wadah, kunci, buat) {            // pasang kanvas di arena ini dan siapkan adegannya
  if (!T3.siap) return null; if (T3.kunci !== kunci) { if (T3.adegan) buang3(T3.adegan); T3.kunci = kunci; T3.adegan = buat(); T3.uk = ""; } if (T3.kanvas.parentNode !== wadah) { wadah.append(T3.kanvas); T3.uk = ""; }
  const l = wadah.clientWidth, t = wadah.clientHeight; if (T3.uk !== l+"x"+t && l && t) { T3.uk = l+"x"+t; T3.r.setSize(l, t, false); bidikKamera(T3.adegan, l/t); } T3.aktif = true; return T3.adegan;
}
function buang3(a) { a.s.traverse(o => { if (o.geometry && !Object.values(G3).includes(o.geometry)) o.geometry.dispose(); if (o.material && !Object.values(M3).includes(o.material)) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.isLight && o.shadow && o.shadow.map) o.shadow.map.dispose(); }); }
function lukis3(a, dt, ikut) {
  a.w += dt; const d = a.dasar, k = a.k, g = guncang > 0 && !tenang ? guncang*a.L*.012 : 0; a.ix = (a.ix || 0)+(((ikut ? ikut.x : a.L/2)-a.L/2)*(a.o.ikut ?? .06)-(a.ix || 0))*Math.min(1, dt*3); a.iz = (a.iz || 0)+(((ikut ? ikut.y : a.T/2)-a.T/2)*(a.o.ikut ?? .06)*.6-(a.iz || 0))*Math.min(1, dt*3); if (guncang > 0) guncang -= dt*3;
  k.position.set(d.p.x+a.ix*1.6+(Math.random()-.5)*g, d.p.y+(Math.random()-.5)*g, d.p.z+a.iz); k.lookAt(d.t.x+a.ix*.4, d.t.y, d.t.z+a.iz*.4); if (a.kam) a.kam(k, dt, g); majuSerpih(a, dt); a.arwah = a.arwah.filter(q => { q.t += dt/q.l; if (q.t >= 1) { a.s.remove(q.o); return false; } q.f(q.o, q.t); return true; }); T3.r.render(a.s, k); ukurMutu(dt);
}
const kePapan = (a, x, y, z) => { const v = V3(x, y, z).project(a.k); return [(v.x+1)*50, (1-v.y)*50/a.aspek]; };     // titik 3D -> satuan kanvas tulisan (lebar 100)
const sinar3 = { r:null, m:null };
function titikTanah(e, el, h = 0, tegak) {       // letak penunjuk di layar -> titik di lantai (atau di bidang tegak)
  const r = el.getBoundingClientRect(), a = T3.adegan; sinar3.r = sinar3.r || new THREE.Raycaster(); sinar3.r.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1, 1-(e.clientY-r.top)/r.height*2), a.k); const p = V3(0, 0, 0), ok = sinar3.r.ray.intersectPlane(new THREE.Plane(tegak ? V3(0, 0, 1) : V3(0, 1, 0), -h), p); return ok ? tegak ? [p.x, p.y] : [p.x, p.z] : null;
}

/* ===== SERPIHAN, KOLAM BENDA, GERAK ===== */
function serpih3(s) { const n = 300, m = new THREE.InstancedMesh(bentuk3("serpih", () => kotak3(1, 1, 1)), new THREE.MeshLambertMaterial(), n); m.frustumCulled = false; m.castShadow = true; for (let i = 0; i < n; i++) m.setColorAt(i, W3("#fff")); m.count = 0; s.add(m); return { m, d:[] }; }
function pecah3(x, z, w, n, v, h = 3) { const a = T3.adegan; if (!a || tenang) return; for (let i = 0; i < n; i++) { const q = Math.random()*6.283, s = v*(.25+Math.random()*.75); a.serpih.d.push({ x, y:h, z, vx:Math.cos(q)*s, vz:Math.sin(q)*s, vy:v*(.3+Math.random()*.9), t:0, l:.5+Math.random()*.6, r:(.5+Math.random()*.9)*(a.o.butir || 1), a:Math.random()*6, w:W3(Array.isArray(w) ? w[i%w.length] : w) }); } if (a.serpih.d.length > 300) a.serpih.d.splice(0, a.serpih.d.length-300); }
const bantu3 = { m:null };
function majuSerpih(a, dt) { const b = bantu3.m = bantu3.m || new THREE.Object3D(), S = a.serpih, g = a.o.gravitasi ?? 75, d0 = a.o.lantai ?? 0; S.d = S.d.filter(p => (p.t += dt) < p.l); S.d.forEach((p, i) => { p.vy -= g*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.z += p.vz*dt; if (p.y < d0+p.r*.5 && g) { p.y = d0+p.r*.5; p.vy *= -.42; p.vx *= .7; p.vz *= .7; } b.position.set(p.x, p.y, p.z); b.rotation.set(p.a+p.t*9, p.a*2+p.t*7, 0); b.scale.setScalar(p.r*Math.min(1, (1-p.t/p.l)*2.4)); b.updateMatrix(); S.m.setMatrixAt(i, b.matrix); S.m.setColorAt(i, p.w); }); S.m.count = S.d.length; S.m.instanceMatrix.needsUpdate = true; S.m.instanceColor.needsUpdate = true; }
function kolam3(a, nama, L, buat, atur, mati) {  // benda ber-id: muncul dengan membal, hilang dengan animasi
  const K = a.isi[nama] = a.isi[nama] || new Map(), ada = new Set(); for (const q of L) { ada.add(q[0]); let o = K.get(q[0]); if (!o) { o = buat(q); o.userData.t = 0; K.set(q[0], o); a.s.add(o); } o.userData.t += a.dt; atur(o, q); }
  for (const [id, o] of K) if (!ada.has(id)) { K.delete(id); if (mati && !tenang) a.arwah.push({ o, t:0, ...mati(o) }); else a.s.remove(o); }
}
const mbal = t => t >= 1 ? 1 : 1+2.2*(t-1)**3+1.2*(t-1)**2, dekatA = (a, b, k) => a+Math.atan2(Math.sin(b-a), Math.cos(b-a))*Math.min(1, k);
function jalan3(o, x, z, a, dt, r = 1) {         // taruh tokoh, ayunkan kaki sesuai kecepatannya
  const u = o.userData, v = u.x === undefined || dt <= 0 ? 0 : Math.min(60, Math.hypot(x-u.x, z-u.z)/dt); u.v = (u.v || 0)+(v-(u.v || 0))*Math.min(1, dt*10); u.x = x; u.z = z; u.f = (u.f || Math.random()*6)+u.v*dt*.62/r; const g = Math.min(1, u.v/9); u.a = u.a === undefined ? a : dekatA(u.a, a, dt*16); o.position.set(x, Math.abs(Math.sin(u.f))*.7*g*r, z); o.rotation.y = -u.a; if (u.k) u.k.forEach((q, i) => { q.rotation.z = Math.sin(u.f+i*Math.PI)*.85*g; q.position.y = q.userData.y-o.position.y; }); if (u.b) u.b.rotation.x = Math.sin(u.f)*.09*g; return g;
}
function tokoh3(nama, badan, kaki, r = 1) { const o = new THREE.Group(), b = benda3("tb"+nama, badan), k = [-1,1].map(i => { const q = benda3("tk"+nama, kaki); q.position.set(0, 1.5*r, i*.95*r); q.userData.y = 1.5*r; return q; }); o.add(b, ...k); o.userData.b = b; o.userData.k = k; return o; }
const mata3 = (x, y, z, r, p = "#22283a") => [-1,1].flatMap(i => [[bola3(r, 10), "#ffffff", x, y, i*z], [bola3(r*.55, 8), p, x+r*.62, y, i*z*1.02]]);
const orang3 = (i, senjata = true, r = 1.3) => { const o = tokoh3("o"+i+senjata, () => [[tabung3(1.35, 2, 3, 18), PION[i], 0, 3.1, 0], [bola3(1.36), PION[i], 0, 4.5, 0], [bola3(1.75), PION[i], 0, 6.1, 0], [new THREE.TorusGeometry(1.45, .3, 8, 20), "#fffaf0", 0, 4.75, 0, Math.PI/2], ...mata3(1.32, 6.35, .72, .5), ...(senjata ? [[bulat3(3.6, .9, .9, .25), "#22283a", 2.6, 3.7, 1.1], [bulat3(.8, 1.5, .7, .2), "#22283a", 1.6, 3.1, 1.1], [bola3(.62, 10), PION[i], 1.9, 3.5, 1.5], [bola3(.62, 10), PION[i], 2.5, 3.5, .5]] : [[bola3(.62, 10), PION[i], .5, 3.6, 2], [bola3(.62, 10), PION[i], .5, 3.6, -2]])], () => [[tabung3(.55, .55, 1.4, 10), "#22283a", 0, -.6, 0], [bulat3(1.7, .7, 1.1, .3), "#22283a", .25, -1.15, 0]]); o.scale.setScalar(r); return o; };
const ikon3 = j => { const n = "ik"+j; if (!M3[n]) { M3[n] = new THREE.SpriteMaterial({ map:lukisan3(8, 8, x => { barang(x, 4, 4, j, 1); }, 16) }); } const o = new THREE.Sprite(M3[n]); o.scale.setScalar(8); return o; };
function layang3(a, nama, L, j, h = 4) { kolam3(a, nama, L.map(q => [q[0]+"_"+q[1]+"_"+(q[2] ?? ""), q[0], q[1], q[2]]), q => { const o = new THREE.Group(), i = ikon3(typeof j === "function" ? j(q[3]) : j), b = cincin3(3, "#fffaf0", .35); o.add(i, b); o.userData.i = i; o.position.set(q[1], 0, q[2]); return o; }, o => { const t = o.userData.t; o.scale.setScalar(Math.max(.01, mbal(Math.min(1, t*2.6)))); o.userData.i.position.y = h+Math.sin(t*3)*.7; }, () => ({ l:.25, f:(o, t) => { o.scale.setScalar(1-t); o.position.y = t*7; } })); }
const bayangTulis = (x, a, X, Y, Z, l, n, w) => { const [u, v] = kePapan(a, X, Y, Z); batang(x, u-l/2, v, l, n, w); return [u, v]; };
const pohon3 = (s, x, z, r = 1, w = "#3f8f62") => { const o = benda3("ph"+w, () => [[tabung3(.7, 1, 4, 8), "#7a5238", 0, 2, 0], [new THREE.IcosahedronGeometry(3.4, 1), w, 0, 6, 0], [new THREE.IcosahedronGeometry(2.4, 1), w, 1.4, 8.4, .6]]); o.position.set(x, 0, z); o.scale.setScalar(r); o.rotation.y = x*3; s.add(o); return o; };
