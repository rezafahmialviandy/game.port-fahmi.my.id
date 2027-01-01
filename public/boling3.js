/* ===== BOLING BERDUA: adegan 3D, bidikan, papan nilai; di room maupun satu laptop. Aturannya di boling.js ===== */
(function () {
  const { L, P, SUSUN, LANTAI, PAKET, BOLA, pintuX, goyangX, total } = BOLING, YP = 5.9;
  const TEMA = [
    { latar:"#1f4a4c", tanah:"#2d6462", kayu:["#e5b877","#dcab67","#eac288"], got:"#6d472c", pagar:"#dd4b39", papan:"#dd4b39", langit:"#fff6e6", bawah:"#7a8a72" },
    { latar:"#8fcfdd", tanah:"#efd79c", kayu:["#f6ead0","#eee0c0","#fbf2de"], got:"#3b9cc4", pagar:"#f5c13d", papan:"#2f86ad", langit:"#ffffff", bawah:"#c9b98a" },
    { latar:"#131f36", tanah:"#1d3049", kayu:["#47617f","#3f5876","#506b8a"], got:"#0d1626", pagar:"#5fc48a", papan:"#f5c13d", langit:"#f0f2ff", bawah:"#33445f" }
  ];
  // V: semua yang cuma ada di layar ini
  const V = { el:null, d:null, i:0, solo:false, kirim:null, segar:null, n:null, sibuk:false, main:null, tahap:0, x:L/2, s:0, k:0, p:0, j:0, t:0, jam:0, pin:[], kunci:"", tekan:{}, kam:null, sorak:0 };
  const giliranku = () => V.d && V.d.fase === "main" && !V.sibuk && !V.terkirim && (V.solo || V.d.giliran === V.i), lantai = () => LANTAI[V.main ? V.main.a.lantai : V.d.lantai[V.d.ke]], nomorL = () => V.main ? V.main.a.lantai : V.d.lantai[V.d.ke], jari = () => { const l = lantai(); return V.j === 2 ? 3 : l.br || 1.75; };
  const warnaP = () => V.main ? V.main.a.pemain : V.d.giliran, namaP = i => V.solo ? state.nama[i] : namaku(i);

  /* ----- bangun lantai ----- */
  const pin3 = () => { const o = new THREE.Group(), g = jala3(bentuk3("pinB", () => gabung3([[new THREE.LatheGeometry([[0,0],[.62,0],[.72,.3],[1.05,1.7],[1,2.5],[.62,3.8],[.46,4.4],[.52,4.9],[.68,5.4],[.6,5.95],[.3,6.3],[0,6.36]].map(q => new THREE.Vector2(...q)), 20), "#fffaf0"], [tabung3(.57, .66, .24, 20), "#dd4b39", 0, 3.9, 0], [tabung3(.5, .54, .2, 20), "#dd4b39", 0, 4.32, 0]])), M3.kilap); o.add(g); o.userData = { g }; return o; };
  const bola3b = () => { const o = new THREE.Group(); o.userData.b = [0,1].map(i => { const m = jala3(bentuk3("bolB"+i, () => gabung3([[bola3(1, 28), PION[i]], [new THREE.TorusGeometry(.985, .07, 8, 36), "#fffaf0", 0, 0, 0, .5, .3], ...[[0,.96,.18],[.24,.95,.1],[.1,.92,.36]].map(q => [bola3(.13, 10), "#16203a", ...q])])), M3.kilap); o.add(m); return m; }); const bm = jala3(bentuk3("bolBm", () => gabung3([[bola3(1, 26), "#22283a"], [tabung3(.3, .34, .3, 14), "#5d6275", 0, 1, 0], [tabung3(.07, .07, .5, 8), "#d9a05b", 0, 1.35, 0], [new THREE.TorusGeometry(1, .09, 8, 34), "#dd4b39", 0, 0, 0, Math.PI/2]])), M3.kilap); o.add(bm); o.userData.b.push(bm); return o; };
  const palem3 = (s, x, z, r) => { const o = jala3(gabung3([...[0,1,2,3].map(i => [tabung3(.5-i*.05, .62-i*.05, 3, 9), "#a5703c", i*i*.16, 1.4+i*2.8, 0, 0, 0, -i*.07]), ...[0,1,2,3,4,5,6].flatMap(i => [[bola3(1, 10), i%2 ? "#3f9a6b" : "#4fae78", 1.7+Math.cos(i*.9)*2.6, 12+(i%2)*.5, Math.sin(i*.9)*2.6, 0, -i*.9, -.35, [3, .22, .8]]]), [bola3(.55, 10), "#7a5238", 1.5, 11.4, .6], [bola3(.55, 10), "#7a5238", 2.1, 11.3, -.4]])); o.position.set(x, -1, z); o.scale.setScalar(r); o.rotation.y = x+z; s.add(o); };
  function lukisLantai(x, l, W) {
    for (let i = 0; i < 10; i++) for (let j = -1; j < 5; j++) { x.fillStyle = W.kayu[(i*7+j*3+9)%3]; x.fillRect(i*2, j*26+(i%2)*13, 2, 26); x.fillStyle = "#00000018"; x.fillRect(i*2, j*26+(i%2)*13, 2, .14); } x.fillStyle = "#0000001c"; for (let i = 1; i < 10; i++) x.fillRect(i*2-.05, 0, .1, 104);
    for (const q of l.mr || []) { const k = Math.sign(q[2]); x.fillStyle = "#2f86ad66"; x.fillRect(0, q[0], L, q[1]-q[0]); x.strokeStyle = l.tema === 1 ? "#1d3557" : "#fffaf0"; x.lineWidth = .6; for (let y = q[0]+4; y < q[1]-1; y += 6) for (const c of [4,10,16]) { x.beginPath(); x.moveTo(c-k*1.2, y-1.5); x.lineTo(c+k*1.2, y); x.lineTo(c-k*1.2, y+1.5); x.stroke(); } }
    for (const q of l.tb || []) { x.fillStyle = "#e8832a"; x.beginPath(); x.roundRect(q[0], q[1], q[2], q[3], 1); x.fill(); x.strokeStyle = "#fff3c4"; x.lineWidth = .7; for (let y = q[1]+2.4; y < q[1]+q[3]-.6; y += 3.4) { x.beginPath(); x.moveTo(q[0]+1.1, y+.8); x.lineTo(q[0]+q[2]/2, y-1); x.lineTo(q[0]+q[2]-1.1, y+.8); x.stroke(); } }
    for (const q of l.lb || []) { bul(x, q[0], q[1], q[2]+.5, "#dd4b39"); bul(x, q[0], q[1], q[2]+.1, "#0b0f1a"); }
    x.fillStyle = W.papan; [2,6,10,14,18].forEach((c, i) => { const y = 66-(2-Math.abs(i-2))*2.4; x.beginPath(); x.moveTo(c, y-1.8); x.lineTo(c+.7, y+.8); x.lineTo(c-.7, y+.8); x.fill(); }); x.fillStyle = "#22283a"; x.fillRect(0, P+1.8, L, .5); for (const [a, b] of SUSUN[l.s]) { if (!l.gy) bul(x, a, b, 1.15, "#0000001f"); }
  }
  function bangun() {
    const no = nomorL(), l = LANTAI[no], W = TEMA[l.tema], a = adegan3(L, P, { fov:40, latar:W.latar, langit:W.langit, tanah:W.bawah, redup:l.tema === 2 ? 2.1 : 1.8, terang:l.tema === 2 ? 2.2 : 2.3, matahari:l.tema === 2 ? "#fff6ea" : "#fff1d6", ikut:0, butir:.55, gravitasi:60, titik:[[0,0,0],[L,0,0],[0,0,P],[L,0,P]] }), s = a.s; s.fog = new THREE.Fog(W.latar, 130, 260);
    a.m.position.set(-28, 72, 74); const c = a.m.shadow.camera; c.left = -46; c.right = 46; c.top = 62; c.bottom = -62; c.far = 220; c.updateProjectionMatrix();
    const tn = new THREE.Mesh(new THREE.PlaneGeometry(520, 420), new THREE.MeshLambertMaterial({ color:W.tanah })); tn.rotation.x = -Math.PI/2; tn.position.set(L/2, -2.4, -20); tn.receiveShadow = true; s.add(tn);
    lantai3(s, L, 104, x => lukisLantai(x, l, W), 14); const D = [[kotak3(L, 2.2, 108), "#8d5a3b", L/2, -1.15, 50]];
    for (const k of [-1,1]) { const X = k < 0 ? -2 : L+2; D.push([kotak3(3.8, .4, 90), W.got, X, -1.5, 41], [kotak3(1, 2.2, 90), W.kayu[1], X+k*2.4, -1, 41]); if (l.pg) { D.push([bulat3(1.3, 1.1, 88, .45), W.pagar, k < 0 ? -.75 : L+.75, 1.9, 40]); for (let z = 2; z < 86; z += 12) D.push([tabung3(.3, .3, 2, 10), "#fffaf0", k < 0 ? -.75 : L+.75, .9, z]); } }
    D.push([kotak3(34, 24, 1.5), "#16203a", L/2, 8, -9], [kotak3(1.6, 14, 14), W.papan, -5.4, 5.5, -2], [kotak3(1.6, 14, 14), W.papan, L+5.4, 5.5, -2], [bulat3(30, 10, 3, .8), W.papan, L/2, 16.5, 5.5]); s.add(jala3(gabung3(D)));
    const mk = new THREE.Mesh(new THREE.PlaneGeometry(28.4, 8.6), new THREE.MeshLambertMaterial({ map:lukisan3(28.4, 8.6, x => { x.fillStyle = W.papan; x.fillRect(0, 0, 29, 9); for (let i = 0; i < 15; i++) { bul(x, 1+i*1.88, .75, .32, "#fff3c4"); bul(x, 1+i*1.88, 7.85, .32, "#fff3c4"); } x.fillStyle = "#fffaf0"; let u = 4.4; do { x.font = `800 ${u}px Grandstander,sans-serif`; u -= .2; } while (x.measureText(l.n).width > 25); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(l.n, 14.2, 4.6); }, 24) })); mk.position.set(L/2, 16.5, 7.06); s.add(mk);
    if (l.tema === 0) { for (const k of [-1,1]) for (let i = 0; i < 4; i++) { const o = jala3(gabung3([[bulat3(7, 3, 4, .6), "#dd4b39", 0, .2, 0], [bulat3(7, 5, 1.4, .5), "#c23f2f", 0, 2.6, -2], [tabung3(1.8, 1.8, .4, 18), "#f5c13d", 0, 2.4, 6], [tabung3(.4, .7, 4, 10), "#fffaf0", 0, .2, 6]])); o.position.set(k < 0 ? -17 : L+17, -.9, 14+i*20); o.rotation.y = -k*Math.PI/2; s.add(o); } const lm = jala3(gabung3([0,1,2,3].flatMap(i => [-1,1].map(k => [bola3(1.5, 14), "#ffdf8a", L/2+k*17, 17, 12+i*18]))), nyala3("#ffdf8a"), false); s.add(lm); }
    if (l.tema === 1) { [[-14,8,1.1],[-19,30,1.35],[-13,56,1],[L+14,14,1.2],[L+20,38,1.3],[L+13,64,1]].forEach(q => palem3(s, ...q)); const lt = new THREE.Mesh(new THREE.PlaneGeometry(520, 150), new THREE.MeshLambertMaterial({ color:"#4fb3d9" })); lt.rotation.x = -Math.PI/2; lt.position.set(L/2, -2.2, -110); s.add(lt); const mt = new THREE.Mesh(new THREE.CircleGeometry(13, 40), nyala3("#fff3c4")); mt.position.set(62, 36, -150); s.add(mt); }
    if (l.tema === 2) { const b = new THREE.Mesh(new THREE.CircleGeometry(14, 44), nyala3("#fff3c4")); b.position.set(-52, 52, -150); s.add(b); const T = []; for (let i = 0; i < 90; i++) T.push([bola3(.3+Math.random()*.4, 5), "#fffaf0", -150+Math.random()*320, 8+Math.random()*95, -160]); s.add(jala3(gabung3(T), nyala3("#fffaf0"), false)); a.lt = [0,1,2,3,4,5].map(i => { const o = new THREE.Mesh(bentuk3("lampB", () => bola3(1.7, 16)), nyala3(["#f5c13d","#e8832a","#7fd0ee"][i%3])); o.scale.y = 1.25; o.position.set(i%2 ? L+11 : -11, 9, 12+Math.floor(i/2)*24); s.add(o); return o; }); }
    a.pt = (l.pt || []).map((q, i) => { const o = jala3(gabung3([[bulat3(q[1], 5.4, 2.2, .5), "#dd4b39", 0, 3, 0], [bulat3(q[1]-1, 1.2, 2.5, .3), "#fffaf0", 0, 3.9, 0], ...[-1,1].map(k => [tabung3(.75, .75, 2.4, 16), "#22283a", k*q[1]*.3, .8, 0, Math.PI/2])])); s.add(o); const r = jala3(gabung3([[kotak3(L, .16, .6), "#22283a", L/2, .08, q[0]]])); r.castShadow = false; s.add(r); return o; });
    a.pl = (l.pl || []).map(q => { const o = jala3(gabung3([[tabung3(q[2], q[2]*1.12, 3, 26), "#8a5bb0", 0, 1.5, 0], [tabung3(q[2]*.75, q[2]*.75, .5, 26), "#fffaf0", 0, 3.1, 0], [bola3(q[2]*.45, 14), "#f5c13d", 0, 3.4, 0]])); o.position.set(q[0], 0, q[1]); o.userData.d = 0; s.add(o); return o; });
    a.pr = (l.pr || []).flatMap(q => [[q[0], q[1], "#7fd0ee"], [q[2], q[3], "#f5c13d"]]).map(([x, z, w]) => { const o = new THREE.Group(), d = new THREE.Mesh(new THREE.CircleGeometry(2.4, 34), nyala3("#16203a")); d.rotation.x = -Math.PI/2; d.position.y = .1; const c = [2.7,1.9,1.1].map(r => { const q = cincin3(r, w, .32); o.add(q); return q; }); o.add(d); o.userData.c = c; o.position.set(x, .05, z); s.add(o); return o; });
    a.pin = SUSUN[l.s].map(() => { const o = pin3(); o.visible = false; s.add(o); return o; }); a.bl = [0,1,2].map(() => { const o = bola3b(); o.visible = false; s.add(o); return o; }); a.org = [0,1].map(i => { const o = orang3(i, false, 1.05); o.position.set(i ? L+9.5 : -9.5, -1.2, 62); o.rotation.y = i ? Math.PI*.75 : Math.PI*.25; s.add(o); return o; });
    a.ttk = Array.from({ length:13 }, () => { const o = new THREE.Mesh(bentuk3("bdb", () => bola3(.42, 10)), nyala3("#ffffff")); o.visible = false; s.add(o); return o; }); a.kam = kamera; return a;
  }

  /* ----- kamera: di belakang bola, lalu ikut meluncur ----- */
  const a3 = () => T3.adegan.aspek || 1;
  function kamera(k, dt, g) {
    const m = V.main, sempit = a3() < 1, K = V.kam, lebar = sempit ? 1.18 : 1, z = m ? Math.max(sempit ? 44 : 38, Math.min(P, m.z)+(sempit ? 26 : 22)) : P+(sempit ? 25 : V.solo ? 25 : 21), y = m ? 15+Math.max(0, (z-40))*.03 : 13.5, x = L/2+((m ? m.x : V.x)-L/2)*.28, tz = m ? Math.max(8, z-42) : 38;
    if (!K || V.lompatK) { V.kam = { x, y:y*lebar, z, tz }; V.lompatK = false; } else { const e = Math.min(1, dt*(m ? 5.5 : 3.4)); K.x += (x-K.x)*e; K.y += (y*lebar-K.y)*e; K.z += (z-K.z)*e; K.tz += (tz-K.tz)*e; }
    const q = V.kam, f = sempit ? 58 : 42; if (k.fov !== f) { k.fov = f; k.updateProjectionMatrix(); } const gs = V.solo ? (m ? .04 : sempit ? .19 : .12) : 0; V.gs = V.gs === undefined ? gs : V.gs+(gs-V.gs)*Math.min(1, dt*4); if (V.gs > .001) k.setViewOffset(1000*a3(), 1000, 0, V.gs*1000, 1000*a3(), 1000); else if (k.view) k.clearViewOffset(); k.position.set(q.x+(Math.random()-.5)*g*2, q.y+(Math.random()-.5)*g*2, q.z); k.lookAt(L/2+(q.x-L/2)*.4, 1.5, q.tz);
  }

  /* ----- satu bingkai ----- */
  function maju(dt) {
    V.t += dt; if (V.main) return majuMain(dt); V.jam += dt; if (!giliranku()) return;
    if (V.tahap === 0) { const a = (V.tekan.kanan ? 1 : 0)-(V.tekan.kiri ? 1 : 0); if (a) V.x = Math.max(1.8, Math.min(L-1.8, V.x+a*dt*11)); } else if (V.tahap === 1) V.s = Math.sin(V.t*2.1)*.17; else { const f = (V.t*.95)%2; V.k = f < 1 ? f : 2-f; }
  }
  const lrpB = (J, f, i, n) => { const a = Math.min(J.length/n-1, Math.max(0, Math.floor(f))), b = Math.min(J.length/n-1, a+1); return (J[a*n+i]+(J[b*n+i]-J[a*n+i])*Math.max(0, Math.min(1, f-a)))/10; };
  function majuMain(dt) {
    const m = V.main, r = m.a.rek; m.t += dt; const f = m.f = m.t*30; V.jam = m.a.w+Math.min(m.t, r.n/30);
    while (m.e < r.e.length && r.e[m.e][0] <= f) bunyikan(r.e[m.e++], r); const b = r.b[0], u = Math.min(f, b[2].length/3-1); m.x = lrpB(b[2], u, 0, 3); m.z = lrpB(b[2], u, 1, 3);
    if (f < r.n && (m.gl = (m.gl || 0)-dt) <= 0 && b[2][Math.min(b[2].length/3-1, Math.floor(f))*3+2] < 2) { m.gl = .1; desis(0, .14, 170+m.z, .09, .7); }
    if (!m.umum && f >= r.n-6) { m.umum = 1; umumkan(m.a); } if (m.t > r.n/30+(m.a.hasil === "strike" || m.a.hasil === "spare" ? 2 : 1.25)) selesaiMain();
  }
  function bunyikan([f, j, q], r) {
    const a = T3.siap && T3.kunci === V.kunci && T3.adegan, u = Math.min(f, r.b[0][2].length/3-1), x = lrpB(r.b[0][2], u, 0, 3), z = lrpB(r.b[0][2], u, 1, 3);
    if (j === "kena") { const kini = performance.now(); if (kini-(V.bk || 0) > 28) { V.bk = kini; nada(620+Math.random()*420, 0, .07, .05+q*.022, "triangle", 260); desis(0, .05, 2400+Math.random()*900, .1+q*.05, 1.4); } if (q > 4 && !tenang) guncang = Math.max(guncang, q*.05); if (a && q > 3) pecah3(x, z, ["#fffaf0","#dd4b39"], 4, 14, 2); }
    else if (j === "pantul") { nada(210, 0, .12, .14, "sine", 120); if (a) for (const o of a.pl) if (Math.hypot(o.position.x-x, o.position.z-z) < 5.5) { o.userData.d = 1; nada(560, 0, .16, .12, "square", 880); } }
    else if (j === "turbo") { desis(0, .5, 900, .3, .6); nada(240, 0, .4, .1, "sawtooth", 760); } else if (j === "portal") { nada(420, 0, .3, .13, "sine", 1280); if (a) pecah3(x, z, ["#f5c13d","#7fd0ee"], 16, 16, 1); }
    else if (j === "bom") { desis(0, .5, 240, .9, .5); nada(110, 0, .5, .3, "sawtooth", 32); if (!tenang) guncang = 1.2; if (a) pecah3(x, z, ["#f5c13d","#e8832a","#dd4b39","#22283a"], 60, 34, 2); getar(120); } else if (j === "belah") { nada(760, 0, .12, .14, "triangle", 1100); if (a) pecah3(x, z, "#f5c13d", 10, 12, 1.5); }
    else if (j === "got" || j === "lubang") { nada(200, 0, .4, .16, "sine", 60); desis(0, .2, 300, .25, .7); }
  }
  function lukisIsi(a, dt) {
    const l = lantai(), m = V.main, d = V.d; a.pt.forEach((o, i) => { const q = l.pt[i], x = pintuX(q, V.jam); o.position.set(x, 0, q[0]); });
    a.pl.forEach(o => { const u = o.userData; u.d = Math.max(0, u.d-dt*3.4); const k = 1+Math.sin(u.d*Math.PI)*.25; o.scale.set(k, 1.25-k*.25, k); }); a.pr.forEach((o, i) => o.userData.c.forEach((c, n) => { const q = 1-((a.w*.7+n/3+i*.5)%1); c.scale.setScalar(.35+q*.7); c.position.y = .14+n*.02; })); if (a.lt) a.lt.forEach((o, i) => o.position.y = 9+Math.sin(a.w*.9+i*1.7)*.7);
    const S = SUSUN[l.s], f = m ? Math.min(m.f || 0, m.a.rek.n) : 0, gx = m && m.kena !== undefined && f >= m.kena ? m.a.rek.gx/1 : goyangX(l, V.jam);
    a.pin.forEach((o, i) => {
      const ada = V.pin.includes(i), u = o.userData, g = m && m.a.rek.p[i]; if (!ada) { o.visible = false; u.w = 0; return; } o.visible = true; u.w = Math.min(1, (u.w || 0)+dt*2.6*(m ? 9 : 1)); o.rotation.set(0, 0, 0); u.g.rotation.set(0, 0, 0); let y = (1-mbal(u.w))*9;
      if (!g || f < g[0]) { o.position.set(S[i][0]+gx, Math.max(0, y), S[i][1]); u.a = null; return; }
      const t = f-g[0], J = g[1], X = lrpB(J, t, 0, 2), Z = lrpB(J, t, 1, 2); if (!u.a) { const n = Math.min(J.length/2-1, 3), dx = J[n*2]-J[0], dz = J[n*2+1]-J[1], j = Math.hypot(dx, dz) || 1; u.a = V3(dz/j, 0, -dx/j); if (!dx && !dz) u.a = V3(-1, 0, 0); u.j = j; u.q = (i%2 ? 1 : -1)*Math.min(9, j*.12); }
      const s = t/30, k = Math.min(1, s/.34), e = k*k*(3-2*k); o.quaternion.setFromAxisAngle(u.a, e*1.5); if (u.q) o.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), u.q*(1-Math.exp(-s*2.4))*.7)); const jt = Z < -.5 || X < -1 || X > L+1; u.jt = jt ? (u.jt || 0)+dt*16 : 0; o.position.set(X, e*.9+Math.sin(Math.min(1, s/.6)*Math.PI)*Math.min(3.4, u.j*.035)-Math.min(2.2, u.jt), Z);
    });
    a.bl.forEach((o, n) => {
      const u = o.userData; let x, z, y, r, on = true, w = warnaP(), j = V.j;
      if (m) { const b = m.a.rek.b[n]; j = m.a.j; if (!b || m.f < b[0]) on = false; else { const J = b[2], t = Math.min(J.length/3-1, m.f-b[0]), st = J[Math.floor(t)*3+2], lp = Math.abs(J[Math.min(J.length/3-1, Math.floor(t)+1)*3+1]-J[Math.floor(t)*3+1]) > 90; x = lrpB(J, lp ? Math.floor(t) : t, 0, 3); z = lrpB(J, lp ? Math.floor(t) : t, 1, 3); r = b[1]; u.jt = st ? (u.jt || 0)+dt*(st === 1 ? 9 : 26) : 0; y = r-(st === 1 ? Math.min(1.35, u.jt) : u.jt); if (st === 5 || y < -9 || st === 3 && z < -5) on = false; } } else { on = n === 0 && d.fase === "main" && !V.sibuk; r = jari(); x = giliranku() ? V.x : L/2; z = P; y = r+(giliranku() && V.tahap === 0 ? Math.abs(Math.sin(a.w*3))*.35 : 0); }
      o.visible = on; if (!on) { u.x = undefined; return; } o.scale.setScalar(r); u.b.forEach((q, i) => q.visible = i === (j === 1 ? 2 : w)); if (u.x !== undefined) { const dx = x-u.x, dz = z-u.z, v = Math.hypot(dx, dz); if (v > 0 && v < 9) o.rotateOnWorldAxis(V3(dz/v, 0, -dx/v), v/r); } u.x = x; u.z = z; o.position.set(x, y, z);
      if (m && j === 1 && Math.random() < dt*40) a.serpih.d.push({ x, y:y+r*1.3, z, vx:(Math.random()-.5)*7, vy:9, vz:6, t:0, l:.35, r:.5, a:1, w:W3("#f5c13d") });
    });
    const bidik = giliranku(), s = V.tahap === 0 ? 0 : V.s; a.ttk.forEach((o, i) => { o.visible = bidik; if (!bidik) return; const q = 4+i*3.4+(a.w*5)%3.4; o.position.set(V.x+Math.sin(s)*q+V.p*(q/60)**2*q*.17, .5, P-Math.cos(s)*q); o.scale.setScalar(1.15-i*.055); o.material = nyala3(V.tahap === 2 && V.k > .93 ? "#ff4a2c" : l.tema === 1 ? "#1d3557" : "#ffffff"); });
    V.sorak = Math.max(0, V.sorak-dt); a.org.forEach((o, i) => { const g = V.sorak > 0 && V.soraki === i, akt = d.fase === "main" && warnaP() === i; o.position.y = -1.2+(g ? Math.abs(Math.sin(a.w*8))*3.4 : akt ? Math.abs(Math.sin(a.w*3.2))*.5 : 0); if (g) o.rotation.y += dt*7; });
  }
  // tanpa WebGL: lantai dilihat dari atas
  function datar(w) {
    const c = w.querySelector("canvas.datarB") || w.appendChild(elemen("canvas", "", "datarB")), W = c.width = w.clientWidth, H = c.height = w.clientHeight, x = c.getContext("2d"), k = Math.min(W/26, (H-(V.solo ? 150 : 0))/94), l = lantai(), m = V.main, T = TEMA[l.tema]; x.fillStyle = T.latar; x.fillRect(0, 0, W, H); x.translate(W/2-10*k, 4*k); x.scale(k, k); x.save(); x.beginPath(); x.rect(0, 0, L, 90); x.clip(); lukisLantai(x, l, T); x.restore();
    (l.pt || []).forEach(q => { x.fillStyle = "#dd4b39"; x.fillRect(pintuX(q, V.jam)-q[1]/2, q[0]-1.1, q[1], 2.2); }); (l.pl || []).forEach(q => bul(x, ...q, "#8a5bb0")); (l.pr || []).forEach(q => { bul(x, q[0], q[1], 2.4, "#7fd0ee"); bul(x, q[2], q[3], 2.4, "#f5c13d"); });
    const f = m ? m.f || 0 : 0, gx = goyangX(l, V.jam); V.pin.forEach(i => { const g = m && m.a.rek.p[i]; if (g && f >= g[0]) bul(x, lrpB(g[1], f-g[0], 0, 2), lrpB(g[1], f-g[0], 1, 2), .8, "#c9bfa4"); else bul(x, SUSUN[l.s][i][0]+gx, SUSUN[l.s][i][1], .95, "#fffaf0"); });
    if (m) m.a.rek.b.forEach(b => { if (f >= b[0]) bul(x, lrpB(b[2], f-b[0], 0, 3), lrpB(b[2], f-b[0], 1, 3), b[1], PION[m.a.pemain]); }); else { bul(x, giliranku() ? V.x : L/2, P, jari(), PION[V.d.giliran]); if (giliranku()) { x.strokeStyle = "#22283a"; x.lineWidth = .4; x.beginPath(); x.moveTo(V.x, P-3); x.lineTo(V.x+Math.sin(V.tahap ? V.s : 0)*36, P-36); x.stroke(); } }
  }
  let wB = 0;
  function putaran(w) {
    requestAnimationFrame(putaran); const dt = Math.min(.05, (w-wB)/1000); wB = w; if (!state || state.game !== "boling" || !V.d || V.d.fase === "pilih" || document.hidden) return; const lap = V.el && V.el.querySelector(".lapB"); if (!lap || !lap.isConnected || !lap.clientWidth) return;
    maju(dt); const mt = V.el.querySelector(".meterB"); if (mt) { const on = giliranku() && V.tahap === 2; mt.classList.toggle("adaB", on); if (on) mt.style.setProperty("--k", V.k); }
    if (!T3.siap) { if (T3.mati) datar(lap); return; }
    try { V.kunci = "boling"+nomorL()+(window.kodeRoom || "s")+V.n0; const baru = T3.kunci !== V.kunci, a = pakai3(lap, V.kunci, bangun); if (baru) V.lompatK = true; if (!a.dasar) return; a.dt = dt; lukisIsi(a, dt); lukis3(a, dt); } catch (e) { console.error("3D", e); matikan3(); }
  }

  /* ----- lemparan ----- */
  const UMUM = { strike:"STRIKE!", spare:"SPARE!", got:"Masuk got", lubang:"Kecebur lubang", luput:"Meleset" };
  function umumkan(a) {
    const e = V.el.querySelector(".umumB"); e.textContent = UMUM[a.hasil] || a.jatuh+" pin"; e.className = "umumB tampilB "+(a.hasil === "strike" || a.hasil === "spare" ? "besarB" : ""); V.soraki = a.pemain;
    if (a.hasil === "strike" || a.hasil === "spare") { V.sorak = 1.8; [523,659,784,1047].forEach((f, i) => nada(f, i*.08, .22, .15)); if (a.hasil === "strike") { konfeti(); getar(80); } } else if (a.jatuh) nada(520+a.jatuh*40, 0, .2, .13); else BUNYI.beda();
  }
  function mainkan(d) {
    const r = d.akhir.rek, K = r.e.find(q => q[1] === "kena" || q[1] === "bom"); V.sibuk = true; V.main = { a:d.akhir, t:0, e:0, x:r.b[0][2][0]/10, z:P, kena:K && K[0] }; V.pin = [...d.akhir.awal]; V.tahap = 0; aturan(); papanNilai(d.akhir); desis(0, .12, 500, .3, .8); clearInterval(V.jaga); const batas = performance.now()+r.n*34+6000; V.jaga = setInterval(() => { if (document.hidden || performance.now() > batas) selesaiMain(); }, 400);
  }
  function selesaiMain() { if (!V.main) return; clearInterval(V.jaga); const e = V.el.querySelector(".umumB"); if (e) e.className = "umumB"; const pindah = V.main.a.lantai !== V.d.lantai[V.d.ke]; V.main = null; V.sibuk = false; V.terkirim = false; V.tahap = 0; V.p = 0; V.j = 0; V.x = L/2; V.s = 0; if (pindah) V.jam = 0; V.segar(); }
  function kunciB() {
    if (!giliranku()) return; siapkanSuara(); if (V.tahap < 2) { V.tahap++; V.t = V.tahap === 1 ? 0 : 0; BUNYI.langkah(V.tahap*3); aturan(); return; }
    V.terkirim = true; const d = V.d; V.kirim({ tipe:"lempar", n:d.n, x:V.x, s:V.s, k:V.k, p:V.p, j:V.j, w:V.jam }); aturan(); if (!V.solo) { const n = d.n; setTimeout(() => { if (V.terkirim && V.d.n === n && !V.sibuk) { V.terkirim = false; V.tahap = 0; aturan(); } }, 6000); }
  }
  const mundurB = () => { if (giliranku() && V.tahap) { V.tahap = 0; V.s = 0; aturan(); } };

  /* ----- papan nilai dan tombol ----- */
  function papanNilai(tahan) {                    // selama bola meluncur, nilai lemparan itu belum dibocorkan
    const t = V.el.querySelector(".nilaiB"), d = V.d; if (!t) return; t.innerHTML = ""; const tr = (isi, k = "") => { const r = elemen("tr", "", k); r.append(...isi); t.append(r); }, sel = (x, k = "", tag = "td") => { const e = elemen(tag, "", k); if (Array.isArray(x)) e.append(elemen("small", x[0]), elemen("b", x[1])); else e.textContent = x; return e; }, ke = tahan ? tahan.ke : d.ke;
    tr([sel("", "", "th"), ...d.lantai.map((_, i) => sel(i+1, i === ke && !d.usai ? "kiniB" : "", "th")), sel("Total", "", "th")]);
    [0,1].forEach(i => { let S = d.skor[i].map(f => ({ ...f })); if (tahan && tahan.pemain === i) { const f = S[S.length-1]; if (f.b === null) S.pop(); else { f.b = null; f.n = f.a; } } const nm = sel("", "namaB"); nm.innerHTML = titikPion(i); nm.append(elemen("span", namaP(i))); tr([nm, ...d.lantai.map((_, x) => { const f = S[x]; return f ? sel([f.a === 10 ? "X" : f.a+(f.b === null ? "" : f.a+f.b === 10 ? " /" : " "+f.b), f.n], x === ke ? "kiniB" : "") : sel("", x === ke ? "kiniB" : ""); }), sel(total(S), "totB")], !d.usai && (tahan ? tahan.pemain : d.giliran) === i ? "aktifB" : ""); });
  }
  const IK = ['<circle cx="14" cy="14" r="9"/><path d="M11 10v.1M15 9v.1M14 13v.1"/>','<circle cx="13" cy="16" r="8"/><path d="M18 10L22 6M22 6L25 5M22 6L23 9"/>','<circle cx="14" cy="14" r="12"/><path d="M10 9v.1M15 8v.1M13 13v.1"/>','<circle cx="14" cy="8" r="4.500"/><circle cx="7" cy="19" r="4.500"/><circle cx="21" cy="19" r="4.500"/>'], PT = [[-1,"Kiri","M18 24Q18 12 8 6M8 13V6H15"],[0,"Lurus","M14 24V5M8 11L14 5L20 11"],[1,"Kanan","M10 24Q10 12 20 6M20 13V6H13"]], svgB = d => `<svg viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  function aturan() {
    const e = V.el.querySelector(".aturB"); if (!e) return; const d = V.d, bisa = giliranku(), i = V.solo ? d.giliran : V.i; e.innerHTML = ""; e.classList.toggle("matiB", !bisa); V.el.querySelector(".lapB").classList.toggle("bisaB", bisa);
    const grup = (judul, L) => { const g = elemen("div", "", "grupB"); g.setAttribute("role", "group"); g.setAttribute("aria-label", judul); g.append(elemen("p", judul)); const b = elemen("div", ""); b.append(...L); g.append(b); return g; }, pil = (isi, teks, on, mati, f) => { const b = tombol("", "", () => { f(); BUNYI.langkah(2); aturan(); }); b.innerHTML = svgB(isi); b.append(elemen("span", teks)); b.setAttribute("aria-pressed", on); b.disabled = mati; return b; };
    const pt = grup("Putaran", PT.map(([p, t, q]) => pil(`<path d="${q}"/>`, t, V.p === p, !bisa, () => V.p = p))), bl = grup("Bola", BOLA.map((t, j) => { const habis = j && !d.alat[i][j-1]; return pil(IK[j], t, V.j === j, !bisa || !!habis, () => V.j = j); })), t = elemen("div", "", "lemparB"), b = tombol(d.usai ? "Selesai" : V.sibuk ? "Meluncur..." : !bisa ? V.terkirim ? "Meluncur..." : "Giliran "+state.nama[d.giliran] : ["Kunci posisi","Kunci arah","Lempar!"][V.tahap], "utama", kunciB); b.disabled = !bisa; const m = tombol("Ulang", "kedua", mundurB); m.disabled = !bisa || !V.tahap; t.append(m, b); e.append(pt, bl, t);
    const p = V.el.querySelector(".tipB"); if (p) p.textContent = bisa ? [V.solo ? state.nama[d.giliran]+", geser bolanya." : "Geser bolanya, lalu kunci.","Kunci pas titik-titiknya ngarah ke pin.","Paling pas di garis hijau. Kalau merah, bolanya liar."][V.tahap]+(sentuh ? "" : " Klik atau Spasi.") : "";
  }
  const TERANG = ["Lantai biasa, 6 babak","Ada pintu, lubang, pegas","Portal dan jebakan dobel","Pinball, tiga pintu, angin"];
  function pilihanB(kirim) { const w = elemen("div", "", "paketB"); [["Campur","8 lantai acak dari semuanya",-1], ...PAKET.map(([n], i) => [n, TERANG[i], i])].forEach(([n, k, p]) => { const b = tombol("", p < 0 ? "campurB" : "", () => { w.querySelectorAll("button").forEach(x => x.disabled = true); siapkanSuara(); kirim({ tipe:"paket", p }); }); b.append(elemen("b", n), elemen("small", k)); w.append(b); }); return w; }
  function rangka(el) {
    el.innerHTML = `<div class="gulirB"><table class="nilaiB"></table></div><div class="lapB"><div class="meterB" aria-hidden="true"><i></i></div><p class="tipB"></p><strong class="umumB" role="status"></strong></div><div class="aturB"></div>`; const lap = el.querySelector(".lapB"); let tarik = null;
    const ke = e => { const r = lap.getBoundingClientRect(); return (e.clientX-r.left)/r.width; }, taruhX = f => { V.x = Math.max(1.8, Math.min(L-1.8, L/2+(f-.5)*(lap.clientWidth/lap.clientHeight)*19)); };
    lap.onpointermove = e => { if (!giliranku() || V.tahap) return; if (e.pointerType === "touch") { if (tarik) V.x = Math.max(1.8, Math.min(L-1.8, tarik[1]+(ke(e)-tarik[0])*22)); } else taruhX(ke(e)); };
    lap.onpointerdown = e => { if (!giliranku() || e.button) return; if (e.pointerType === "touch" && !V.tahap) { tarik = [ke(e), V.x]; lap.setPointerCapture(e.pointerId); return; } e.preventDefault(); kunciB(); }; lap.onpointerup = lap.onpointercancel = () => tarik = null;
  }
  function tampil(el, d, i, solo, kirim, segar) {  // true: animasi masih jalan
    const lama = V.el === el ? V.n : null; Object.assign(V, { el, d, i, solo, kirim, segar }); if (V.sibuk) return true;
    if (!el.querySelector(".lapB")) { rangka(el); V.n = null; V.tahap = 0; V.terkirim = false; V.x = L/2; V.p = V.j = 0; V.lompatK = true; }
    if (V.n !== null && lama !== null && d.n === V.n+1 && d.akhir) { V.n = d.n; mainkan(d); return true; }
    if (V.n !== d.n) { V.n = d.n; V.terkirim = false; V.tahap = 0; } V.pin = d.usai ? [] : [...d.pin]; papanNilai(); aturan(); return false;
  }
  addEventListener("keydown", e => { if (!state || state.game !== "boling" || !V.d || V.d.fase !== "main" || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]") || S.w && S.w.dataset.mode !== "main") return; const k = { ArrowLeft:"kiri", KeyA:"kiri", ArrowRight:"kanan", KeyD:"kanan" }[e.code]; if (k) { V.tekan[k] = true; e.preventDefault(); } else if (e.code === "Space") { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); if (!e.repeat) kunciB(); } else if (e.code === "Backspace") mundurB(); });
  addEventListener("keyup", e => { delete V.tekan[{ ArrowLeft:"kiri", KeyA:"kiri", ArrowRight:"kanan", KeyD:"kanan" }[e.code]]; }); addEventListener("blur", () => V.tekan = {});

  /* ----- di dalam room ----- */
  PANGGUNG.boling = {
    aktif:(d, i) => d.fase === "main" && d.giliran === i, kecil:(d, i) => d.fase === "main" && d.giliran === i ? "Lemparan ke-"+(d.lempar+1) : "Menang: "+(state.skorGame || [0,0])[i], nilai:(d, i) => [total(d.skor[i]), "poin"],
    kabar(d) { if (d.usai) return kabarUsai(d); if (d.fase === "pilih") return ["Mau lantai yang mana?", "Siapa pun boleh pilih."]; const a = d.akhir, x = a ? namaku(a.pemain)+(a.hasil === "strike" ? " strike!" : a.hasil === "spare" ? " spare!" : a.jatuh ? " jatuhin "+a.jatuh+" pin." : a.hasil === "got" ? " masuk got." : " nggak kena apa-apa.") : LANTAI[d.lantai[d.ke]].n+"."; return kabarGiliran(d, x); },
    gambar(el, d) {
      if (d.fase === "pilih") { V.d = d; V.main = null; V.sibuk = false; clearInterval(V.jaga); if (berubah(el, "pilih"+d.n)) { el.innerHTML = ""; el.append(elemen("h2", "Pilih lantainya"), elemen("p", "Tiap babak lantainya ganti. Dua lemparan per babak."), pilihanB(kirimAksi)); } V.n = null; return; }
      if (V.kode !== window.kodeRoom) { V.kode = window.kodeRoom; V.main = null; V.sibuk = false; V.n = null; clearInterval(V.jaga); } el.dataset.kunci = "main"; V.n0 = ""; if (V.sibuk && !el.querySelector(".lapB")) { V.sibuk = false; V.main = null; V.n = null; } return tampil(el, d, saya, false, kirimAksi, () => gambar());
    }
  };

  /* ----- satu laptop: /?satu=boling ----- */
  const S = { d:null, w:null, el:null };
  function kartuB(j) {
    const k = S.kartu, d = S.d; k.className = "kartuO k-"+j; k.innerHTML = ""; S.w.dataset.mode = j; const tmb = (t, w, f) => { const b = tombol(t, w, f); k.append(b); return b; };
    if (j === "menu") { state = null; k.append(elemen("h1", "Boling Berdua"), elemen("p", "Gantian lempar. Tiap babak lantainya ganti, dua lemparan per orang.", "ketO")); isiNamaL(k, () => ""); k.append(pilihanB(a => mulaiS(a.p))); const t = totalL("boling"); if (t) k.append(t); const f = elemen("div", "", "kakiK duaB"); f.append(tombol("Cara main", "kedua", () => bukaPanduan("boling")), tombol("Ke game lain", "kedua", keluarO)); k.append(f); return; }
    if (j === "jeda") { k.append(elemen("h2", "Istirahat dulu")); tmb("Lanjut", "utama", () => { S.w.dataset.mode = "main"; k.className = "sembunyi"; }); tmb("Cara main", "kedua", () => bukaPanduan("boling")); tmb("Ke menu", "kedua", () => kartuB("menu")); }
    if (j === "usai") { const m = d.menang, a = total(d.skor[0]), b = total(d.skor[1]); konfeti(); BUNYI.menang(); if (m !== null) rekorL("boling", m); k.append(elemen("h2", m === null ? "Seri!" : namaL[m]+" menang!"), elemen("strong", a+" : "+b, "skorL"), elemen("p", m === null ? "Tanding ulang dong." : HUKUM[Math.random()*HUKUM.length|0], "hukumL")); const t = totalL("boling"); if (t) k.append(t); tmb("Main lagi", "utama", () => mulaiS(d.paket)); tmb("Ke menu", "kedua", () => kartuB("menu")); }
    const u = k.querySelector(".utama"); if (u) u.focus({ preventScroll:true });
  }
  function mulaiS(p) { S.d = BOLING.baru(S.d); BOLING.aksi(S.d, { tipe:"paket", p }, 0); V.el = null; V.main = null; V.sibuk = false; V.n0 = S.d.n; clearInterval(V.jaga); S.el.innerHTML = ""; S.kartu.className = "sembunyi"; S.w.dataset.mode = "main"; BUNYI.tangga(); segarS(); }
  function segarS() { const d = BOLING.lihat(S.d); state = { game:"boling", nama:[...namaL], d, chat:[] }; if (tampil(S.el, structuredClone(d), 0, true, a => { if (BOLING.aksi(S.d, a, S.d.giliran)) segarS(); else { V.terkirim = false; V.tahap = 0; aturan(); } }, segarS)) return; if (d.usai && S.w.dataset.mode === "main") kartuB("usai"); }

  const o = G$, jl = `<path d="M46 96L68 14H92L114 96Z" fill="#e5b877" stroke="${GL}" stroke-width="1.400"/>`, pn = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0Q-5-7-2-12Q-3.500-18 0-18T2-12Q5-7 3 0Z" fill="#fffaf0" stroke="${GL}" stroke-width="1.200"/><path d="M-2-11H2" stroke="#dd4b39" stroke-width="1.600"/></g>`, pin3s = pn(73, 22, .7)+pn(80, 24, .8)+pn(87, 22, .7);
  PANDUAN.boling = ["Jatuhin pin paling banyak dalam beberapa babak.", [
    [jl+pin3s+o.geser(o.b(64, 80, 8, BR), 32, 0, 2.6), () => sentuh ? "Geser bolanya dengan jari, lalu pencet Kunci posisi." : "Gerakkan mouse atau pencet panah buat geser bola. Klik atau Spasi buat ngunci."],
    [jl+pin3s+o.b(80, 82, 8, BR)+o.ayun(o.g("M80 72V34", KR, 3, 'stroke-dasharray="1 7"'), 80, 82, 11, 2)+o.k(132, 16, 12, 66, KR, 5)+o.k(134, 26, 8, 18, HJ, 2)+o.k(134, 18, 8, 7, MR, 2), "Arahnya goyang sendiri, kunci pas lurus ke pin. Terus kunci tenaganya di garis hijau."],
    [o.b(30, 40, 11, GL)+o.g("M36 30L42 22", TNH, 3)+o.b(80, 38, 17, BR)+o.b(122, 32, 7, BR)+o.b(136, 32, 7, BR)+o.b(129, 45, 7, BR)+o.t(30, 78, "Bom", 9)+o.t(80, 78, "Raksasa", 9)+o.t(129, 78, "Belah tiga", 9), "Tiga bola spesial, masing-masing cuma sekali per pertandingan. Simpan buat lantai yang susah."],
    [pn(26, 58, 1.500)+o.t(26, 78, "1 poin", 9)+o.t(80, 48, "X", 30, MR)+o.t(80, 78, "strike +10", 9)+o.t(132, 48, "/", 30, BR)+o.t(132, 78, "spare +5", 9), "Satu pin satu poin. Habis sekali lempar itu strike, tambah 10. Habis di lemparan kedua itu spare, tambah 5."]
  ], ["Bidik sedikit di samping pin paling depan, jangan pas di tengahnya.","Pakai Putaran kalau jalannya ketutup.","Ada pintu geser? Tunggu dulu, nggak ada batas waktu."]];
  addEventListener("DOMContentLoaded", () => {
    requestAnimationFrame(putaran); if (satuL !== "boling") return; S.w = rangkaL("Boling Berdua", "bolingL", "#1f4a4c"); S.el = elemen("div", "", "isiB p-boling"); S.kartu = elemen("div", "", "kartuO"); S.w.append(S.el, tombol("Jeda", "jedaO", () => { if (!V.sibuk) kartuB("jeda"); }), S.kartu); kartuB("menu");
    addEventListener("keydown", e => { if (e.code !== "Escape" || $("panduan").open) return; if (S.w.dataset.mode === "main" && !V.sibuk) kartuB("jeda"); else if (S.w.dataset.mode === "jeda") { S.w.dataset.mode = "main"; S.kartu.className = "sembunyi"; } });
  });
  window.BOLING3 = { V, S, kunciB };
})();
