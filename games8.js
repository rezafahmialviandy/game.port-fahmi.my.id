// Game 3D bertingkat: rebutan warna dan rebut mahkota (lawan-lawanan), satu tali (satu tim). Bentuknya sama dengan games7.js.
const { DUNIA, WARNA, RAJA, TALI } = require("./public/arena3.js"), { acak, b1, b2, kocokDaftar, selesai, jepit, selisih, kabari, siapDulu } = require("./games5.js").alat, { terima, pencet } = require("./games7.js").alat7, R = Math.random;
const jr = (a, b) => Math.hypot(a.x-b.x, a.y-b.y), badan = ([x, y], P, a = -Math.PI/2) => ({ x, y, z:Math.max(0, DUNIA.tinggi(P, x, y)), vx:0, vy:0, vz:0, a, ds:0, st:0, cd:0, tanah:true, mati:0, ct:0 });
const pilihPeta = d => { if (!d.tasP || !d.tasP.length) { d.tasP = kocokDaftar(DUNIA.ARENA.map((_, n) => n)); if (d.tasP[0] === d.peta) d.tasP.push(d.tasP.shift()); } d.peta = d.tasP.shift(); return DUNIA.ARENA[d.peta]; };
const lompat = (w, b, m, v = DUNIA.LOMPAT, bisa = true) => { b.ct = b.tanah ? .1 : (b.ct || 0)-.04; if (pencet(b, m, "n") && bisa && b.st <= 0) { if (b.ct > 0) { b.vz = v; b.z += .05; b.tanah = false; b.ct = 0; kabari(w, 0, b.x, b.y); return 1; } return 2; } return 0; };
// arah seruduk sedikit dibantu ke lawan kalau memang sudah mengarah ke sana
const seruduk = (b, l, m, v, bantu) => { const h = m.x || m.y ? Math.atan2(m.y, m.x) : b.a, s = selisih(Math.atan2(l.y-b.y, l.x-b.x), h), q = Math.abs(s) < .55 && jr(b, l) < 26 ? h+s*bantu : h; b.a = q; b.vx = Math.cos(q)*v; b.vy = Math.sin(q)*v; b.ds = .25; };
const mental = (b, h, k, z, t) => { b.vx = Math.cos(h)*k; b.vy = Math.sin(h)*k; b.vz = z; b.z += .05; b.tanah = false; b.st = t; b.ds = 0; b.hm = 0; };
const dorong = (A, B) => { const j = jr(A, B); if (A.mati || B.mati || j >= 4.6 || j < .01 || Math.abs(A.z-B.z) > 4) return j < 5.6 && !A.mati && !B.mati && Math.abs(A.z-B.z) < 4.5; const s = (4.6-j)/2/j, P = dorong.P; for (const [b, k] of [[A,1],[B,-1]]) { const x = b.x+(A.x-B.x)*s*k, y = b.y+(A.y-B.y)*s*k; if (DUNIA.tinggi(P, x, y) <= b.z+.75) { b.x = x; b.y = y; } } return true; };
const hidupLagi = (d, w, b, i, P) => { const l = w.b[1-i]; let m = P.mulai[i], j = -1; for (const p of P.mulai) { const q = Math.hypot(p[0]-l.x, p[1]-l.y); if (q > j) { j = q; m = p; } } Object.assign(b, badan(m, P), { _n:b._n, _o:b._o, kb:b.kb, id:b.id, z:Math.max(0, DUNIA.tinggi(P, ...m))+14, vz:-1, tanah:false }); };
const dasar = b => [b1(b.x), b1(b.y), b2(b.a), b1(b.z), b1(b.vx), b1(b.vy), b1(b.vz), b2(b.ds), b2(b.st), b1(b.cd), b.mati > 0 ? 1 : 0];

/* ===== REBUTAN WARNA: lantai yang kamu injak jadi warnamu. 50 detik per ronde, duluan 3 ronde ===== */
const cat = {
  baru() { return { skor:[0,0], ronde:0, tasP:[], siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { d.ronde++; const P = pilihPeta(d); d.w = { b:P.mulai.map((m, i) => badan(m, P, i ? Math.PI/2 : -Math.PI/2)), c:new Array(P.h.length).fill(0), u:[], tu:4, t:WARNA.LAMA, e:[], hitung:3, jeda:0, id:0 }; d.w.b.forEach((b, i) => cat.semprot(d.w, P, b.x, b.y, b.z, 6, i)); d.hasil = null; d.n++; },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; cat.pasang(d); } return s > 0; },
  terima,
  semprot(w, P, x, y, z, r, i, beda = 3) { let n = 0; const L = P.L; for (let b = Math.max(0, Math.floor((y-r)/5)); b <= Math.min(P.T-1, Math.floor((y+r)/5)); b++) for (let a = Math.max(0, Math.floor((x-r)/5)); a <= Math.min(L-1, Math.floor((x+r)/5)); a++) { const k = b*L+a; if (P.h[k] < 0 || Math.abs(P.h[k]-z) > beda) continue; const dx = Math.max(a*5-x, 0, x-a*5-5), dy = Math.max(b*5-y, 0, y-b*5-5); if (Math.hypot(a*5+2.5-x, b*5+2.5-y) > r && (dx || dy)) continue; if (w.c[k] !== i+1) { w.c[k] = i+1; n++; } } return n; },
  hitung:(P, c) => { const n = P.h.filter(h => h >= 0).length; return [1,2].map(i => Math.round(c.filter(v => v === i).length/n*1000)/10); },
  tik(d, dt, m, hoki) {
    const w = d.w, P = DUNIA.ARENA[d.peta]; dorong.P = P; if (w.hitung > 0) { w.hitung -= dt; w.b.forEach((b, i) => { pencet(b, m[i], "n"); pencet(b, m[i], "o"); }); return; } if (w.jeda > 0) { w.jeda -= dt; if (w.jeda > 0) return; cat.pasang(d); return true; } w.t -= dt;
    w.b.forEach((b, i) => {
      const l = w.b[1-i], g = m[i]; if (b.mati > 0) { b.vz -= 62*dt; b.z = Math.max(-60, b.z+b.vz*dt); if ((b.mati -= dt) <= 0) { hidupLagi(d, w, b, i, P); kabari(w, 9, b.x, b.y); } pencet(b, g, "n"); pencet(b, g, "o"); return; } b.cd = Math.max(0, b.cd-dt); b.kb = Math.max(0, (b.kb || 0)-dt);
      const q = lompat(w, b, g); if (q === 2 && !b.hm && b.z > -1 && b.vz < 19) { b.hm = 1; b.vx *= .2; b.vy *= .2; b.vz = Math.min(b.vz, -14); kabari(w, 1, b.x, b.y); }
      if (pencet(b, g, "o") && b.cd <= 0 && b.st <= 0 && !b.hm) { seruduk(b, l, g, 58, .4+.25*hoki[i]); b.cd = 1.5; kabari(w, 2, b.x, b.y); }
      const k = DUNIA.petak(P, b.x, b.y), v = k < 0 || !b.tanah ? 1 : w.c[k] === i+1 ? 1.06 : w.c[k] ? .87 : 1; DUNIA.maju(b, g, dt, P, { v:DUNIA.LAJU*v*(b.kb > 0 ? 1.22 : 1) }); if (b.pantul) { b.pantul = 0; kabari(w, 10, b.x, b.y); }
      if (b.turun) { b.turun = 0; if (b.hm) { b.hm = 0; b.st = .22; cat.semprot(w, P, b.x, b.y, b.z, 9.4+hoki[i]*.6, i, 5); kabari(w, 3, b.x, b.y); if (!l.mati && l.st <= 0 && jr(b, l) < 9.5 && Math.abs(l.z-b.z) < 5) mental(l, Math.atan2(l.y-b.y, l.x-b.x), 26, 14, .75); } else kabari(w, 5, b.x, b.y); }
      if (b.tanah) cat.semprot(w, P, b.x, b.y, b.z, (b.kb > 0 ? 6.4 : b.ds > 0 ? 4.4 : 2.7+hoki[i]*.45), i);
      if (b.z < -4) { b.mati = 1.5; b.kb = 0; kabari(w, 4, b.x, b.y); d.n++; }
      w.u = w.u.filter(u => { if (Math.hypot(u.x-b.x, u.y-b.y) > 4.4 || Math.abs(u.z-b.z) > 4) return true; if (u.j) { b.kb = 6; kabari(w, 8, u.x, u.y); } else { cat.semprot(w, P, u.x, u.y, u.z, 16.5, i, 9); kabari(w, 7, u.x, u.y); if (!l.mati && jr(u, l) < 14) mental(l, Math.atan2(l.y-u.y, l.x-u.x), 30, 14, .6); } return false; });
    });
    const [A, B] = w.b; if (dorong(A, B)) { const D = w.b.map(b => b.ds > 0), Z = w.b.map(b => b.st <= 0); w.b.forEach((p, i) => { const q = w.b[1-i]; if (!D[i] || !Z[1-i]) return; mental(q, Math.atan2(q.y-p.y, q.x-p.x), D[1-i] ? 26 : 38, 13, .8); if (!D[1-i]) { p.vx *= .2; p.vy *= .2; } p.ds = 0; cat.semprot(w, P, q.x, q.y, Math.max(0, q.z), 8, i, 6); kabari(w, 6, (p.x+q.x)/2, (p.y+q.y)/2); }); }
    if ((w.tu -= dt) <= 0) { w.tu = 5.5; if (w.u.length < 3) for (let k = 0; k < 30; k++) { const n = acak(P.h.length), x = n%P.L*5+2.5, y = (n/P.L|0)*5+2.5, s = w.b.map(b => Math.hypot(b.x-x, b.y-y)); if (P.h[n] < 0 || P.j[n] || Math.min(...s) < 13) continue; const c = hoki[0]-hoki[1]; if (c && R() < .25*Math.abs(c) && (s[0]-s[1])*c > 0) continue; w.u.push({ id:++w.id, x, y, z:P.h[n], j:R() < .42 ? 1 : 0 }); break; } }
    if (w.t <= 0) { const H = cat.hitung(P, w.c), s = H[0] === H[1] ? null : H[0] > H[1] ? 0 : 1; d.hasil = H; d.juara = s; w.t = 0; w.jeda = 5.5; kabari(w, 11, 50, 55); d.n++; if (s !== null && ++d.skor[s] === WARNA.MENANG) selesai(d, s); return true; }
  },
  bingkai(d) { const w = d.w, P = DUNIA.ARENA[d.peta]; return { b:w.b.map(b => [...dasar(b), b.kb > 0 ? 1 : 0, b.hm ? 1 : 0, b.tanah ? 1 : 0]), c:WARNA.kemas(w.c), u:w.u.map(u => [u.id, u.x, u.y, u.z, u.j]), tm:Math.ceil(w.t), v:cat.hitung(P, w.c).map(Math.round), mt:d.peta, r:d.ronde, h:w.jeda > 0 ? 0 : Math.max(0, Math.ceil(w.hitung)), g:w.jeda > 0 ? 1 : 0, e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:d.menang, n:d.n, skor:d.skor, ronde:d.ronde, peta:d.peta || 0, siap:d.siap, juara:d.juara, hasil:d.hasil, jeda:!!(d.w && d.w.jeda > 0) })
};

/* ===== REBUT MAHKOTA: pegang mahkota 25 detik. Duluan 2 ronde, tiap ronde map lain ===== */
const mahkota = {
  baru() { return { skor:[0,0], ronde:0, tasP:[], siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { d.ronde++; const P = pilihPeta(d); d.w = { b:P.mulai.map((m, i) => badan(m, P, i ? Math.PI/2 : -Math.PI/2)), k:mahkota.tengah(P), g:[0,0], e:[], hitung:3, jeda:0, t:0 }; d.n++; },
  tengah:P => ({ x:50, y:55, z:Math.max(0, DUNIA.tinggi(P, 50, 55), DUNIA.tinggi(P, 49, 54))+12, vx:0, vy:0, vz:0, p:-1, tp:0 }),
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; mahkota.pasang(d); } return s > 0; },
  terima,
  lepas(w, h, k = 22) { const K = w.k, b = w.b[K.p]; K.p = -1; K.tp = .55; K.x = b.x; K.y = b.y; K.z = Math.max(0, b.z)+7; K.vx = Math.cos(h)*k; K.vy = Math.sin(h)*k; K.vz = 24; },
  tik(d, dt, m, hoki) {
    const w = d.w, P = DUNIA.ARENA[d.peta], K = w.k; dorong.P = P; if (w.hitung > 0) { w.hitung -= dt; w.b.forEach((b, i) => { pencet(b, m[i], "n"); pencet(b, m[i], "o"); }); } else if (w.jeda > 0) { w.jeda -= dt; if (w.jeda > 0) return; mahkota.pasang(d); return true; } else w.t += dt;
    if (w.hitung <= 0) w.b.forEach((b, i) => {
      const l = w.b[1-i], g = m[i], raja = K.p === i; if (b.mati > 0) { b.vz -= 62*dt; b.z = Math.max(-60, b.z+b.vz*dt); if ((b.mati -= dt) <= 0) { hidupLagi(d, w, b, i, P); kabari(w, 9, b.x, b.y); } pencet(b, g, "n"); pencet(b, g, "o"); return; } b.cd = Math.max(0, b.cd-dt);
      if (lompat(w, b, g) === 2 && !b.dl && b.z > -1) { b.dl = 1; b.vz = 21; kabari(w, 1, b.x, b.y); } if (b.tanah) b.dl = 0;
      if (pencet(b, g, "o") && b.cd <= 0 && b.st <= 0) { seruduk(b, l, g, raja ? 42 : 58, .4+.25*hoki[i]); b.cd = raja ? 2.6 : 1.15; kabari(w, 2, b.x, b.y); }
      const lama = w.g[i]-w.g[1-i]; DUNIA.maju(b, g, dt, P, { v:DUNIA.LAJU*(raja ? .9+hoki[i]*.035-jepit(lama*.002, 0, .03) : 1+hoki[i]*.012) }); if (b.pantul) { b.pantul = 0; b.dl = 0; kabari(w, 10, b.x, b.y); } if (b.turun) { b.turun = 0; kabari(w, 5, b.x, b.y); }
      if (b.z < -4) { b.mati = 1.6; if (raja) { Object.assign(K, mahkota.tengah(P)); } kabari(w, 4, b.x, b.y); d.n++; }
    });
    const [A, B] = w.b; if (dorong(A, B) || w.b.some((p, i) => p.ds > 0 && !p.mati && !w.b[1-i].mati && K.p === 1-i && jr(A, B) < 5.6+hoki[i]*.9 && Math.abs(A.z-B.z) < 4.8)) { const D = w.b.map(b => b.ds > 0), Z = w.b.map(b => b.st <= 0); w.b.forEach((p, i) => { const q = w.b[1-i]; if (!D[i] || !Z[1-i]) return; const h = Math.atan2(q.y-p.y, q.x-p.x); if (K.p === 1-i) { mahkota.lepas(w, h+(R()-.5)*1.6); kabari(w, 7, q.x, q.y); } mental(q, h, D[1-i] ? 22 : 32, 12, .5); if (!D[1-i]) { p.vx *= .25; p.vy *= .25; } p.ds = 0; kabari(w, 6, (p.x+q.x)/2, (p.y+q.y)/2); }); }
    if (K.p < 0) {
      K.tp = Math.max(0, K.tp-dt); const x = K.x+K.vx*dt, y = K.y+K.vy*dt; if (DUNIA.tinggi(P, x, K.y) > K.z+.5) K.vx *= -.5; else K.x = x; if (DUNIA.tinggi(P, K.x, y) > K.z+.5) K.vy *= -.5; else K.y = y; const g = DUNIA.tinggi(P, K.x, K.y); K.vz -= 55*dt; K.z += K.vz*dt; if (g >= 0 && K.z <= g) { K.z = g; if (K.vz < -14) K.vz *= -.4; else K.vz = 0; K.vx *= 1-Math.min(1, dt*5); K.vy *= 1-Math.min(1, dt*5); } if (K.z < -14) { Object.assign(K, mahkota.tengah(P)); kabari(w, 8, 50, 55); }
      if (K.tp <= 0 && w.hitung <= 0) { const L = w.b.map((b, i) => [Math.hypot(b.x-K.x, b.y-K.y)-hoki[i]*.8, i]).filter(([j, i]) => j < 4.4 && !w.b[i].mati && w.b[i].st <= 0 && Math.abs(w.b[i].z+2-K.z) < 6).sort((a, b) => a[0]-b[0]); if (L.length) { K.p = L[0][1]; w.b[K.p].cd = Math.max(w.b[K.p].cd, .6); kabari(w, 3, K.x, K.y); d.n++; } }
    } else { const i = K.p; w.g[i] += dt; if (w.g[i] >= RAJA.LAMA || w.t > 110 && w.g[i] > w.g[1-i]) { w.g[i] = Math.min(RAJA.LAMA, w.g[i]); d.skor[i]++; d.juara = i; w.jeda = 4; kabari(w, 11, w.b[i].x, w.b[i].y); d.n++; if (d.skor[i] === RAJA.MENANG) selesai(d, i); return true; } }
  },
  bingkai(d) { const w = d.w, K = w.k; return { b:w.b.map((b, i) => [...dasar(b), K.p === i ? 1 : 0, 0, b.tanah ? 1 : 0]), k:[b1(K.x), b1(K.y), b1(K.z), K.p], v:w.g.map(b1), mt:d.peta, r:d.ronde, h:w.jeda > 0 ? 0 : Math.max(0, Math.ceil(w.hitung)), g:w.jeda > 0 ? 1 : 0, e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:d.menang, n:d.n, skor:d.skor, ronde:d.ronde, peta:d.peta || 0, siap:d.siap, juara:d.juara, jeda:!!(d.w && d.w.jeda > 0), raja:d.w ? d.w.k.p : -1 })
};

const mulaiDari = (d, a, L) => { if (a.tipe !== "mulai" || d.fase !== "siap" || !Number.isInteger(a.l) || !L[a.l]) return false; d.gel = a.l+1; d.siap = [false,false]; d.n++; return true; };
/* ===== SATU TALI: 12 level, badan kalian diikat. Satu jatuh, yang lain narik ===== */
const tali = {
  baru() { return { gel:1, jatuh:0, bintang:[], waktu:0, siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { const P = TALI.LEVEL[d.gel-1]; d.w = { b:[], cp:0, bt:0, tb:[0,0], bit:0, t:0, e:[], hitung:3, F:TALI.papan(P, 0) }; tali.taruh(d, P); d.fase = "main"; d.n++; },
  taruh(d, P) { const w = d.w, y = P.cp[w.cp]; w.b = [25,35].map((x, i) => Object.assign(badan([x, y], P), w.b[i] ? { _n:w.b[i]._n, _o:w.b[i]._o } : {}, { z:4, tanah:false, gt:0, tr:0, lp:0 })); },
  aksi(d, a, i) { if (d.fase === "beres") { if (a.tipe !== "siap" || d.siap[i]) return; d.siap[i] = true; d.n++; if (d.siap[1-i]) { d.siap = [false,false]; d.gel++; tali.pasang(d); } return true; } if (mulaiDari(d, a, TALI.LEVEL)) return true; const s = siapDulu(d, a, i); if (s === 2) tali.pasang(d); return s > 0; },
  terima,
  gagal(d, P) { d.jatuh++; const w = d.w; tali.taruh(d, P); w.b.forEach(b => b.z = 12); kabari(w, 9, 30, P.cp[w.cp]); d.n++; },
  tik(d, dt, m) {
    const w = d.w, P = TALI.LEVEL[d.gel-1]; if (w.hitung > 0) { w.hitung -= dt; w.b.forEach((b, i) => { pencet(b, m[i], "n"); pencet(b, m[i], "o"); }); return; } w.t += dt; d.waktu += dt;
    if (w.jt > 0) { w.b.forEach(b => { if (b.z < 2 || b.gt) { b.gt = 0; b.vz -= 62*dt; b.z = Math.max(-60, b.z+b.vz*dt); } }); if ((w.jt -= dt) <= 0) tali.gagal(d, P); return; }
    const F = w.F = TALI.papan(P, w.t), bit0 = w.bit; [["x",0],["y",1]].forEach(([h, k]) => { const kena = P.tb[h].some(n => w.b.some(b => b.tanah && !b.gt && Math.abs(n%P.L*5+2.5-b.x) < 3.6 && Math.abs((n/P.L|0)*5+2.5-b.y) < 3.6)); w.tb[k] = kena ? (P.tahan || 1) : Math.max(0, w.tb[k]-dt); }); w.bit = (w.tb[0] > 0 ? 1 : 0)|(w.tb[1] > 0 ? 2 : 0); if (w.bit&~bit0) kabari(w, 12, 30, w.b[0].y); if (bit0&~w.bit) kabari(w, 13, 30, w.b[0].y);
    w.b.forEach((b, i) => {
      const l = w.b[1-i], g = m[i]; b.cd = Math.max(0, b.cd-dt);
      if (b.gt) {                                   // menggantung: ditarik teman, atau bantu sendiri sambil berayun
        b.gt += dt; if (pencet(b, g, "n")) { b.tr += .045; kabari(w, 5, b.x, b.y); } pencet(b, g, "o"); if (m[1-i].g && l.tanah) b.tr += dt/1.25; const h = Math.atan2(b.gy-l.y, b.gx-l.x), j = Math.min(11, Math.hypot(b.gx-l.x, b.gy-l.y)); b.gx = l.x+Math.cos(h)*j; b.gy = l.y+Math.sin(h)*j; const q = Math.min(1, dt*7); b.x += (b.gx+Math.sin(b.gt*3)*1.6*Math.abs(Math.sin(h))-b.x)*q; b.y += (b.gy-b.y)*q; b.z += (l.z-11+b.tr*6-b.z)*q; b.vx = b.vy = b.vz = 0;
        if (b.tr >= 1) { const k = Math.atan2(b.y-l.y, b.x-l.x); b.gt = 0; b.x = l.x+Math.cos(k)*1.5; b.y = l.y+Math.sin(k)*1.5; b.z = l.z+TALI.PUNDAK+2; b.vx = -Math.cos(k)*13; b.vy = -Math.sin(k)*13; b.vz = 17; b.lp = .3; b.tanah = false; kabari(w, 3, b.x, b.y); } else if (b.gt > TALI.SABAR || l.z < -3) { b.gt = 0; w.jt = 1.1; kabari(w, 4, b.x, b.y); d.n++; } return;
      }
      const bantu = !!l.gt, H = { v:TALI.LAJU*(bantu ? .3 : 1), tambah:TALI.tambah(P, F, w.bit, l.gt ? null : l) }; lompat(w, b, g, TALI.LOMPAT, !bantu);
      if (pencet(b, g, "o") && !bantu && b.cd <= 0 && b.tanah) { const j = jr(b, l), dz = b.z-l.z; if (j > 8 || dz > 2.5) { b.cd = 1; const vz = dz > 2 ? Math.sqrt(2*DUNIA.G*(dz+3.4)) : 21, T = (vz+Math.sqrt(Math.max(0, vz*vz-2*DUNIA.G*dz)))/DUNIA.G, h = Math.atan2(b.y-l.y, b.x-l.x), v = Math.max(0, j-3.4)/T; l.vx = Math.cos(h)*v; l.vy = Math.sin(h)*v; l.vz = vz; l.z += .05; l.tanah = false; l.lp = T; kabari(w, 2, l.x, l.y); } }
      DUNIA.maju(b, g, dt, P, H); if (b.tanah) { b.lp = 0; for (const p of F) if (Math.abs(b.x-p.x) < p.l+1 && Math.abs(b.y-p.y) < p.s+1 && Math.abs(b.z-p.z) < .2) { b.x += p.vx*dt; b.y += p.vy*dt; break; } if (Math.abs(b.z-l.z-TALI.PUNDAK) < .2 && jr(b, l) < 3.8 && !l.gt) { b.x += l.vx*dt; b.y += l.vy*dt; } }
      if (b.pantul) { b.pantul = 0; kabari(w, 10, b.x, b.y); } if (b.turun) { b.turun = 0; kabari(w, 5, b.x, b.y); }
      if (b.st <= 0 && b.z > -1) { for (const p of TALI.palu(P, w.t)) if (Math.hypot(b.x-p.x, (b.y-p.y)*.8) < 4.7 && b.z < 6) { mental(b, p.v > 0 ? 0 : Math.PI, 40, 13, .6); kabari(w, 6, b.x, b.y); break; } for (const p of TALI.putar(P, w.t)) { const r = Math.hypot(b.x-p.x, b.y-p.y), h = Math.atan2(b.y-p.y, b.x-p.x); if (r < 3.4) { b.x = p.x+Math.cos(h)*3.4; b.y = p.y+Math.sin(h)*3.4; } if (r > p.r || b.z > 2.7) continue; for (const q of [0,Math.PI]) if (Math.abs(selisih(h, p.a+q))*r < 3) { mental(b, h+(p.v > 0 ? .9 : -.9), 32, 12, .5); kabari(w, 6, b.x, b.y); break; } } }
      P.bt.forEach(([x, y, z], k) => { if (!(w.bt&1<<k) && Math.hypot(b.x-x, b.y-y) < 4.2 && Math.abs(b.z-z) < 5) { w.bt |= 1<<k; kabari(w, 8, x, y); d.n++; } });
      if (b.z < -7) { if (!l.gt && l.z > -3 && l.st <= 0) { const h = Math.atan2(b.y-l.y, b.x-l.x), j = Math.min(10, jr(b, l)); b.gt = .01; b.tr = 0; b.gx = l.x+Math.cos(h)*j; b.gy = l.y+Math.sin(h)*j; b.tanah = false; b.st = b.ds = b.lp = 0; kabari(w, 7, b.x, b.y); d.n++; } else { w.jt = .9; kabari(w, 4, b.x, b.y); d.n++; } }
    }); if (w.jt > 0) return true;
    const [A, B] = w.b; if (!A.gt && !B.gt) { const dx = B.x-A.x, dy = B.y-A.y, j = Math.hypot(dx, dy); if (j > TALI.PANJANG) { const lebih = j-TALI.PANJANG, ux = dx/j, uy = dy/j; for (const [b, s] of [[A,1],[B,-1]]) { const v = (b.vx*ux+b.vy*uy)*s; if (v < 0 && b.lp <= 0) { b.vx -= ux*v*s; b.vy -= uy*v*s; } const x = b.x+ux*s*lebih*.5, y = b.y+uy*s*lebih*.5; if (DUNIA.tinggi(P, x, y) <= b.z+.75) { b.x = x; b.y = y; } } } }
    const maju = Math.max(...P.cp.map((y, k) => k > w.cp && w.b.some(b => b.tanah && b.y < y+3) ? k : -1)); if (maju > 0) { w.cp = maju; kabari(w, 14, 30, P.cp[maju]); d.n++; }
    if (w.b.every(b => b.tanah && !b.gt && P.g[DUNIA.petak(P, b.x, b.y)] === "F")) { d.bintang.push([0,1,2].filter(k => w.bt&1<<k).length); d.lama = Math.round(w.t); kabari(w, 11, 30, 5); d.n++; if (d.gel === TALI.LEVEL.length) selesai(d, null); else { d.fase = "beres"; d.siap = [false,false]; } return true; }
  },
  bingkai(d) { const w = d.w; return { b:w.b.map(b => [...dasar(b), b.gt ? b2(b.gt) : 0, b2(b.tr || 0), b.tanah ? 1 : 0, b2(b.lp || 0)]), t:b2(w.t), bit:w.bit, bt:w.bt, cp:w.cp, l:d.gel-1, r:d.gel, h:Math.max(0, Math.ceil(w.hitung)), e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:null, n:d.n, gel:d.gel, maks:TALI.LEVEL.length, jatuh:d.jatuh, waktu:Math.round(d.waktu), lama:d.lama || 0, bintang:d.bintang, siap:d.siap, gantung:d.w && d.w.b.length ? d.w.b.map(b => b.gt ? 1 : 0) : [0,0] })
};
module.exports = { cat, mahkota, tali };
