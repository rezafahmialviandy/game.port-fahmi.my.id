// Game 3D: balap mobil, sepak bola, pulau runtuh (lawan-lawanan) dan dapur rusuh (satu tim). Bentuknya sama dengan games5.js.
const { ARENA } = require("./public/arena.js"), { BALAP, BOLA, PULAU, DAPUR } = require("./public/arena2.js"), { acak, b1, b2, kocokDaftar, selesai, jepit, selisih, kabari, siapDulu } = require("./games5.js").alat, R = Math.random;
const jr = (a, b) => Math.hypot(a.x-b.x, a.y-b.y), angka = v => Number.isFinite(+v) ? +v : 0;
// f dan g tombol ditahan, n dan o waktu tombol terakhir dipencet (selalu naik, jadi pencetan singkat tidak hilang)
const terima = m => { let x = jepit(angka(m.x), -1, 1), y = jepit(angka(m.y), -1, 1); const j = Math.hypot(x, y); if (j > 1) { x /= j; y /= j; } return { x, y, a:null, f:!!m.f, g:!!m.g, n:angka(m.n), o:angka(m.o) }; };
const pencet = (b, m, k) => { const v = m[k] || 0, l = b["_"+k]; if (l === undefined || v < l-6e4) { b["_"+k] = v; return false; } if (v <= l) return false; b["_"+k] = v; return true; };

/* ===== BALAP MOBIL: 3 lintasan, 3 putaran, 4 mobil pengganggu. Yang dihitung cuma siapa di antara kalian yang duluan ===== */
const TURBO = 1, OLI = 2, ROKET = 3, TAMENG = 4;
const balap = {
  baru(lama) { return { skor:[0,0], ronde:0, awal:lama ? ((lama.awal || 0)+(lama.ronde || 1))%BALAP.JALUR.length : acak(BALAP.JALUR.length), siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) {
    d.ronde++; d.peta = (d.awal+d.ronde-1)%BALAP.JALUR.length; const J = BALAP.JALUR[d.peta], urut = [2,3,4,5,...(d.ronde%2 ? [0,1] : [1,0])];
    d.w = { c:[], k:J.kt.map(() => 0), oli:[], rk:[], e:[], hitung:3.9, jeda:0, t:0, tamat:[], batas:0, id:0 };
    urut.forEach((i, n) => { const s = -4-(n>>1)*5-(n%2)*1.5, t = BALAP.titik(J, s, n%2 ? 4 : -4); d.w.c[i] = { x:t.x, y:t.y, a:t.a, g:t.a, v:0, i:((Math.round(s)%J.N)+J.N)%J.N, p:s, l:0, z:0, vz:0, tb:0, dr:0, ps:0, br:0, tm:0, jl:R()*8-4, mahir:.9+n*.018, beres:0 }; }); d.hasil = null; d.n++;
  },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; balap.pasang(d); } return s > 0; },
  terima,
  urutan:w => w.c.map((c, i) => i).sort((a, b) => (w.c[a].beres && w.c[b].beres ? w.c[a].beres-w.c[b].beres : w.c[b].beres ? 1 : w.c[a].beres ? -1 : w.c[b].p-w.c[a].p)),
  tik(d, dt, m, hoki) {
    const w = d.w, J = BALAP.JALUR[d.peta], N = J.N, jauh = N*BALAP.PUTARAN; if (w.hitung > 0) { w.hitung -= dt; w.c.slice(0, 2).forEach((c, i) => pencet(c, m[i], "n")); return; }
    if (w.jeda > 0) { w.jeda -= dt; if (w.jeda > 0) return; balap.pasang(d); return true; } w.t += dt;
    const depan = Math.max(w.c[0].p, w.c[1].p), blk = Math.min(w.c[0].p, w.c[1].p), U = balap.urutan(w);
    w.c.forEach((c, i) => {
      let g, k = 1; const orang = i < 2 && !c.beres, dulu = c.p;
      if (orang) { const l = w.c[1-i], u = (l.p-c.p)/N; g = { x:m[i].x, d:m[i].g || m[i].y > .5 }; k = 1+jepit(u*.22, -.02, .06)+(u > -.12 ? .011*hoki[i] : 0); if (pencet(c, m[i], "n") && c.br && c.ps <= 0) balap.pakai(d, c, i, U); }
      else { const t = BALAP.titik(J, c.i+7+c.v*.12, c.jl), h = selisih(Math.atan2(t.y-c.y, t.x-c.x), c.a), mid = (depan+blk)/2; g = { x:jepit(h*3, -1, 1), d:false }; k = c.mahir*jepit(1-(c.p-mid)/N*.5, .84, 1.1); if (R() < dt*.3) c.jl = R()*13-6.5; if (c.beres) k = .7; }
      BALAP.maju(c, g, dt, J, k); c.tm = Math.max(0, c.tm-dt); if (c.bentur) { c.bentur = 0; if (i < 2) kabari(w, 5, c.x, c.y); } if (c.turun) { c.turun = 0; if (i < 2) kabari(w, 6, c.x, c.y); }
      if (c.z <= .4) {
        J.kt.forEach(([q, l], n) => { if (i < 2 && !c.br && !w.k[n] && balap.dekat(N, c.i, q) < 2 && Math.abs(c.l-l) < 2.9) { w.k[n] = 5; const s = U.indexOf(i), p = R(); c.br = s > 2 ? p < .4 ? ROKET : p < .75 ? TURBO : p < .9 ? TAMENG : OLI : p < .4 ? OLI : p < .65 ? TAMENG : p < .88 ? TURBO : ROKET; if (hoki[i] > 0 && c.p < w.c[1-i].p && R() < hoki[i]*.3) c.br = R() < .5 ? ROKET : TURBO; kabari(w, 1, c.x, c.y); } });
        J.pn.forEach(([q, l]) => { if (balap.dekat(N, c.i, q) < 3 && Math.abs(c.l-l) < 3.4 && c.tb < .8) { c.tb = 1.1; if (i < 2) kabari(w, 2, c.x, c.y); } }); for (const q of J.lp) if (balap.dekat(N, c.i, q) < 2 && Math.abs(c.l) < 6.5 && c.vz <= 0 && c.v > 20) { c.vz = 17; c.z = .1; if (i < 2) kabari(w, 7, c.x, c.y); }
        w.oli = w.oli.filter(o => { if (o.t < .5 && o.o === i || balap.dekat(N, c.i, o.i) > 3 || jr(o, c) > 3.6) return true; balap.licin(w, c, 1.1); return false; });
      }
      if (!c.beres && c.p >= jauh) { c.beres = w.t+(jauh-dulu)/Math.max(1, c.p-dulu)*dt; if (i < 2) { w.tamat.push(i); w.batas = w.batas || 14; kabari(w, 8, c.x, c.y); d.n++; } }
    });
    for (let i = 0; i < 6; i++) for (let q = 0; q < i; q++) { const a = w.c[i], b = w.c[q]; if (balap.dekat(N, a.i, b.i) > 8 || Math.abs(a.z-b.z) > 2.6) continue; const j = jr(a, b); if (j >= 5 || j === 0) continue; const s = (5-j)/2/j, x = (a.x-b.x)*s, y = (a.y-b.y)*s; a.x += x; a.y += y; b.x -= x; b.y -= y; if (Math.abs(a.v-b.v) > 9 && (i < 2 || q < 2)) kabari(w, 5, (a.x+b.x)/2, (a.y+b.y)/2); const v = (a.v+b.v)/2; a.v += (v-a.v)*.12; b.v += (v-b.v)*.12; }
    w.k = w.k.map(t => Math.max(0, t-dt)); w.oli = w.oli.filter(o => (o.t += dt) < 28);
    w.rk = w.rk.filter(r => { const T = w.c[r.s]; r.i = (r.i+88*dt/2)%N; r.t += dt; const j = T ? ((T.i-r.i)%N+N)%N : 99; r.l += jepit((T && j < 45 ? T.l : 0)-r.l, -16*dt, 16*dt); for (let i = 0; i < 6; i++) { const c = w.c[i]; if (i === r.o && r.t < 1 || balap.dekat(N, c.i, r.i) > 2.4 || Math.abs(c.l-r.l) > 3.4 || c.z > 3) continue; const t = BALAP.titik(J, r.i, r.l); kabari(w, 4, t.x, t.y); balap.licin(w, c, 1.35, 1); return false; } return r.t < 7; });
    if (w.batas && ((w.batas -= dt) <= 0 || w.tamat.length === 2)) {
      const s = w.tamat[0]; d.skor[s]++; d.juara = s; const V = balap.urutan(w); d.hasil = { tempat:[V.indexOf(0)+1, V.indexOf(1)+1], waktu:w.c.slice(0, 2).map(c => c.beres ? b2(c.beres) : null) }; d.n++; if (d.skor[s] === 2) selesai(d, s); else w.jeda = 5; return true;
    }
  },
  dekat:(N, a, b) => { const j = Math.abs(a-b)%N; return Math.min(j, N-j); },
  licin(w, c, t, r) { if (c.tm > 0) { c.tm = 0; kabari(w, 9, c.x, c.y); return; } if (c.ps > 0) return; c.ps = t; c.dr = 0; c.tb = 0; if (r) { c.vz = 13; c.z = Math.max(c.z, .1); } kabari(w, 3, c.x, c.y); },
  pakai(d, c, i, U) { const w = d.w, J = BALAP.JALUR[d.peta], j = c.br; c.br = 0; if (j === TURBO) { c.tb = 2.1; kabari(w, 2, c.x, c.y); } if (j === TAMENG) { c.tm = 9; kabari(w, 9, c.x, c.y); } if (j === OLI) { const t = BALAP.titik(J, c.i-3, c.l); w.oli.push({ id:++w.id, x:t.x, y:t.y, i:(c.i-3+J.N)%J.N, t:0, o:i }); kabari(w, 10, c.x, c.y); } if (j === ROKET) { const s = U.indexOf(i); w.rk.push({ id:++w.id, i:(c.i+3)%J.N, l:c.l, o:i, s:s > 0 ? U[s-1] : -1, t:0 }); kabari(w, 11, c.x, c.y); } },
  bingkai(d) { const w = d.w, U = balap.urutan(w); return { b:w.c.map((c, i) => [b1(c.x), b1(c.y), b2(c.a), b2(c.g), b1(c.v), b1(c.z), c.i, b1(c.l), Math.round(c.p), b1(c.tb), b1(c.ps), b2(c.dr), c.tm > 0 ? 1 : 0, U.indexOf(i)+1, i < 2 ? c.br : 0, c.beres ? 1 : 0]), k:w.k.map(t => t > 0 ? 0 : 1).join(""), o:w.oli.map(o => [o.id, b1(o.x), b1(o.y), o.i]), r:w.rk.map(r => [r.id, b1(r.i), b1(r.l)]), l:d.peta, tk:w.batas ? Math.ceil(w.batas) : 0, h:w.jeda > 0 ? 0 : Math.max(0, Math.ceil(w.hitung-.4)), e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:d.menang, n:d.n, skor:d.skor, ronde:d.ronde, peta:d.peta ?? d.awal, siap:d.siap, juara:d.juara, hasil:d.hasil, jeda:!!(d.w && d.w.jeda > 0), tamat:d.w ? d.w.tamat : [] })
};

/* ===== SEPAK BOLA: tiap tim satu orang, satu teman, satu kiper. Habis gol aturannya berubah. Duluan 7 gol ===== */
const bola = {
  baru() { return { skor:[0,0], ronde:0, mod:0, siap:[false,false], fase:"siap", n:0, usai:false, menang:null, lama:0 }; },
  pasang(d) {
    d.ronde++; const M = kocokDaftar([1,2,3,4,5,6,7].filter(x => x !== d.mod)); d.mod = d.ronde === 1 ? 0 : M[0]; const s = d.kebobolan === undefined ? -1 : d.kebobolan, T = i => i ? -1 : 1;
    d.w = { p:[0,1].flatMap(i => [[50+(s === i ? 0 : 0), 55+T(i)*(s === i ? 7 : 20)],[30+i*40, 55+T(i)*22],[50, 55+T(i)*45]].map(([x, y], j) => ({ x, y, vx:0, vy:0, a:-T(i)*Math.PI/2, t:i, j, st:0, ds:0, cd:0, k:0, kf:false, pg:0 }))), q:Array.from({length:d.mod === 3 ? 2 : 1}, (_, n) => ({ x:50+(d.mod === 3 ? n*30-15 : 0), y:55, z:0, vx:0, vy:0, vz:0, p:-1, tp:0, api:0 })), mod:d.mod, ang:R()*6.283, api:d.api || [0,0], e:[], hitung:d.ronde === 1 ? 3 : 2.2, jeda:0 }; d.n++;
  },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; bola.pasang(d); } return s > 0; },
  terima,
  tendang(d, p, q, kuat, arah, tinggi, o) { const w = d.w, v = 34+kuat*46; q.vx = Math.cos(arah)*v; q.vy = Math.sin(arah)*v; q.vz = tinggi; q.z = Math.max(q.z, .3); q.p = -1; q.tp = .28; q.o = p.t; q.api = o ? 1 : 0; p.pg = .35; p.k = 0; kabari(w, o ? 9 : 0, q.x, q.y); },
  bidik(d, p, arah, hoki) { const G = BOLA.gw(d.mod), y = p.t ? BOLA.BAWAH : BOLA.ATAS, jy = Math.abs(y-p.y); if (jy > 62) return arah; const kp = d.w.p[(1-p.t)*3+2], pojok = kp.x > 50 ? -1 : 1, x = 50+pojok*G*(.55+.25*R()), h = Math.atan2(y-p.y, x-p.x), s = selisih(h, arah); if (Math.abs(s) > .75) return arah; return arah+s*(.42+.45*hoki)+(R()-.5)*.24*(1-.75*hoki); },
  tik(d, dt, m, hoki) {
    const w = d.w, G = BOLA.gw(d.mod), rb = d.mod === 1 ? 4 : 2.1, bulan = d.mod === 5, es = d.mod === 2; if (w.hitung > 0) { w.hitung -= dt; w.p.forEach(p => { if (!p.j) pencet(p, m[p.t], "o"); }); return; }
    if (w.jeda > 0) { w.jeda -= dt; bola.lari(w, dt, G, rb, bulan); if (w.jeda > 0) return; bola.pasang(d); return true; } d.lama += dt;
    const gawangKu = t => t ? BOLA.ATAS : BOLA.BAWAH, dep = t => t ? 1 : -1, punya = q => q.p >= 0 ? w.p[q.p] : null, dekatku = p => w.q.reduce((a, q) => jr(p, q) < jr(p, a) ? q : a);
    w.p.forEach((p, n) => {
      const T = p.t, q = dekatku(p), H = w.p[T*3], ada = w.q.find(q => q.p === n), pq = punya(q); p.st = Math.max(0, p.st-dt); p.ds = Math.max(0, p.ds-dt); p.cd = Math.max(0, p.cd-dt); p.pg = Math.max(0, p.pg-dt); let x = 0, y = 0, laju = BOLA.LAJU;
      if (p.j === 0) {
        const g = m[T]; x = g.x; y = g.y; if (pencet(p, g, "o") && p.cd <= 0 && p.st <= 0) { p.ds = .26; p.cd = 1.5; const h = x || y ? Math.atan2(y, x) : p.a; p.vx = Math.cos(h)*62; p.vy = Math.sin(h)*62; p.a = h; kabari(w, 5, p.x, p.y); }
        if (g.f) { p.k = Math.min(1, p.k+dt/.8); p.kf = true; if (ada) laju *= .8; } else if (p.kf) { p.kf = false; const b = ada || (jr(p, q) < 6.8 && q.z < 6 && pq !== p ? q : null); if (b && p.st <= 0) { const api = w.api[T] >= 1 && p.k > .45; if (api) w.api[T] = 0; bola.tendang(d, p, b, api ? 1.15 : p.k, bola.bidik(d, p, p.a, hoki[T]), bulan ? 9+p.k*10 : p.k > .5 ? 5+p.k*9 : 2, api); } p.k = 0; }
        if (ada) w.api[T] = Math.min(1, w.api[T]+dt*.075);
      } else if (p.j === 1) {
        laju *= .84; let tx, ty; const kita = pq && pq.t === T;
        if (ada) { tx = 50+(p.x-50)*.5; ty = gawangKu(1-T); p.mikir = (p.mikir || .4+R()*.7)-dt; const jg = Math.abs(ty-p.y); if (p.mikir <= 0) { p.mikir = 0; if (jg < 40 && R() < .7) bola.tendang(d, p, ada, .45+R()*.3, Math.atan2(ty-p.y, 50+(R()-.5)*G*1.5-p.x), 3+R()*5); else { const h = Math.atan2(H.y+dep(T)*5-p.y, H.x-p.x); bola.tendang(d, p, ada, jepit(jr(p, H)/95, .05, .5), h, 2); kabari(w, 1, p.x, p.y); } } }
        else if (!kita && jr(p, q) < jr(H, q)+3) { tx = q.x+q.vx*.2; ty = q.y+q.vy*.2; if (pq && jr(p, q) < 8 && p.cd <= 0 && R() < dt*1.1) { p.cd = 3; p.ds = .22; const h = Math.atan2(ty-p.y, tx-p.x); p.vx = Math.cos(h)*48; p.vy = Math.sin(h)*48; } } else if (kita) { tx = H.x > 50 ? 26 : 74; ty = jepit(H.y+dep(T)*20, 18, 92); } else { tx = 50+(q.x-50)*.5; ty = (q.y+gawangKu(T))/2; }
        const j = Math.hypot(tx-p.x, ty-p.y); if (j > 1.5) { x = (tx-p.x)/j; y = (ty-p.y)/j; }
      } else {
        const gy = gawangKu(T)+dep(T)*3.5, d1 = Math.abs(q.y-gy), lagi = q.vy*-dep(T) > 14 ? q.x+q.vx*jepit(d1/Math.abs(q.vy), 0, 1) : q.x, tx = jepit(lagi, 50-G+1.5, 50+G-1.5), lj = (d.mod === 4 ? 27 : 22)*(1-.3*hoki[1-T]); laju = lj; const s = tx-p.x; x = jepit(s/2, -1, 1); y = jepit((gy-p.y)/2, -1, 1);
        if (ada) { p.tahan = (p.tahan || 0)+dt; x = 0; if (p.tahan > .75) { p.tahan = 0; const K = w.p.slice(T*3, T*3+2).sort((a, b) => Math.min(...w.p.slice((1-T)*3, (1-T)*3+2).map(l => jr(l, b)))-Math.min(...w.p.slice((1-T)*3, (1-T)*3+2).map(l => jr(l, a))))[0]; bola.tendang(d, p, ada, jepit(jr(p, K)/80, .3, .9), Math.atan2(K.y-p.y, K.x-p.x), 9); } } else p.tahan = 0; p.a = ada ? dep(T)*Math.PI/2 : Math.atan2(q.y-p.y, q.x-p.x);
      }
      if (p.st > 0) x = y = 0; const k = p.st > 0 ? 2.2 : p.ds > 0 ? 1.2 : es ? 1.7 : p.j ? 7 : 12; p.vx += (x*laju-p.vx)*Math.min(1, dt*k); p.vy += (y*laju-p.vy)*Math.min(1, dt*k); p.x = jepit(p.x+p.vx*dt, 3, 97); p.y = jepit(p.y+p.vy*dt, p.j < 2 ? 5 : 4, p.j < 2 ? 105 : 106); if (p.j < 2 && (x || y) && p.ds <= 0) p.a = Math.atan2(y, x);
    });
    for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) { const a = w.p[i], b = w.p[j], l = jr(a, b); if (l >= 5 || l === 0) continue; const s = (5-l)/2/l, x = (a.x-b.x)*s, y = (a.y-b.y)*s; a.x += x; a.y += y; b.x -= x; b.y -= y; for (const [p, q, n] of [[a, b, j],[b, a, i]]) if (p.ds > 0 && p.t !== q.t && q.st <= 0 && q.j < 2) { q.st = .85; q.vx = p.vx*.7; q.vy = p.vy*.7; q.k = 0; q.kf = false; kabari(w, 6, q.x, q.y); const bl = w.q.find(o => o.p === n); if (bl) { bl.p = -1; bl.tp = .12; bl.vx = p.vx*.35; bl.vy = p.vy*.35; bl.vz = 8; w.api[p.t] = Math.min(1, w.api[p.t]+.25); } } }
    for (const q of w.q) {
      q.tp -= dt; const o = punya(q); if (o) { if (o.st > 0) { q.p = -1; q.tp = .2; continue; } const j = o.j === 2 ? 2.6 : rb+1.9, k = Math.min(1, dt*16); q.x += (o.x+Math.cos(o.a)*j-q.x)*k; q.y += (o.y+Math.sin(o.a)*j-q.y)*k; q.z += ((o.j === 2 ? 2 : 0)-q.z)*k; q.vx = o.vx; q.vy = o.vy; q.vz = 0; q.x = jepit(q.x, 50-46, 96); }
      if (q.tp <= 0) { let b = -1, jb = rb+3.2; w.p.forEach((p, n) => { if (p.st > 0 || p.pg > 0 || w.q.some(x => x !== q && x.p === n)) return; const v = Math.hypot(q.vx-p.vx, q.vy-p.vy); if (q.z > (p.j === 2 ? 8 : 4.6)) return; if (p.j === 2) { const lw = punya(q), bs = q.o === undefined ? 0 : hoki[q.o]; if (jr(p, q) > rb+2.6+(lw ? .8 : 0) || lw && (lw.t === p.t || lw.ds > 0)) return; if (!lw && q.o !== p.t && (q.api || v > 76-9*bs || v > 62-8*bs && R() < .22+.2*bs)) { if (!q.lw) { q.lw = 1; q.vx *= .8; q.vy *= .8; p.st = .7; p.vy = q.vy*.4; kabari(w, 6, p.x, p.y); } return; } } else if (q.p < 0 && v > 62 && q.o !== undefined && q.o !== p.t) { if (jr(p, q) < rb+2.2) { q.vx *= -.25; q.vy *= -.25; q.tp = .15; } return; } let j = jr(p, q); if (n === q.p) j -= 1.3; if (j < jb) { jb = j; b = n; } });
        if (b >= 0 && b !== q.p) { if (w.p[b].j === 2 && q.p >= 0) { w.p[q.p].pg = .8; w.p[q.p].k = 0; } if (w.p[b].j === 2) kabari(w, 7, q.x, q.y); else if (q.p >= 0 && w.p[b].t !== w.p[q.p].t) kabari(w, 2, q.x, q.y); q.p = b; q.tp = .22; q.api = 0; q.lw = 0; q.o = w.p[b].t; } }
    }
    const gol = bola.lari(w, dt, G, rb, bulan); if (gol >= 0) { d.skor[gol]++; d.juara = gol; d.kebobolan = 1-gol; d.api = w.api; d.n++; const s = d.skor[gol]; if (s >= 7 || d.lama > 270 && s > d.skor[1-gol]) selesai(d, gol); else w.jeda = 2.9; return true; }
  },
  lari(w, dt, G, rb, bulan) {
    if (w.mod === 7 && (w.ta = (w.ta ?? 0)-dt) <= 0) { w.ta = 4.5; w.ang = R()*6.283; }
    if (w.mod === 6) for (const [x, y] of BOLA.BEMPER) { for (const p of w.p) { const l = Math.hypot(p.x-x, p.y-y); if (l < 6.4 && l > 0) { p.x = x+(p.x-x)/l*6.4; p.y = y+(p.y-y)/l*6.4; } } for (const q of w.q) { const l = Math.hypot(q.x-x, q.y-y); if (q.p < 0 && q.z < 7 && l < 4+rb && l > 0) { const a = (q.x-x)/l, b = (q.y-y)/l, v = q.vx*a+q.vy*b; q.x = x+a*(4+rb); q.y = y+b*(4+rb); if (v < 0) { q.vx -= 2*v*a; q.vy -= 2*v*b; } const n = Math.hypot(q.vx, q.vy) || 1, k = Math.max(38, Math.min(70, n*1.12))/n; q.vx = n > 1 ? q.vx*k : a*38; q.vy = n > 1 ? q.vy*k : b*38; q.vz = 6; kabari(w, 10, x, y); } } }
    let gol = -1; for (const q of w.q) { if (w.mod === 7 && q.p < 0) { q.vx += Math.cos(w.ang)*30*dt; q.vy += Math.sin(w.ang)*30*dt; }
      if (q.p < 0) { const z = q.z > .05; q.x += q.vx*dt; q.y += q.vy*dt; q.vz -= (bulan ? 15 : 44)*dt; q.z += q.vz*dt; if (q.z <= 0) { q.z = 0; if (q.vz < -5) { q.vz *= bulan ? -.8 : -.52; kabari(w, 4, q.x, q.y); } else q.vz = 0; } const f = Math.exp(-dt*(z ? .25 : q.api ? .3 : .95)); q.vx *= f; q.vy *= f; }
      if (q.x < BOLA.KIRI+rb-3 || q.x > BOLA.KANAN-rb+3) { q.x = jepit(q.x, BOLA.KIRI+rb-3, BOLA.KANAN-rb+3); if (Math.abs(q.vx) > 8) kabari(w, 4, q.x, q.y); q.vx *= -.72; }
      for (const t of [0,1]) { const y = t ? BOLA.BAWAH : BOLA.ATAS, s = t ? 1 : -1, lewat = (q.y-y)*s; if (lewat <= -rb*.5) continue; if (Math.abs(q.x-50) < G-.6 && q.z < 9.5 || q.msk) { q.msk = 1; q.x = jepit(q.x, 50-G+rb*.6, 50+G-rb*.6); if (lewat > rb*.7 && w.jeda <= 0 && gol < 0) { gol = t ? 1 : 0; q.p = -1; kabari(w, 3, q.x, q.y); } if (lewat > 5) { q.y = y+s*5; q.vy *= -.15; q.vx *= .5; } } else { q.y = y-s*rb*.5; if (q.vy*s > 8) kabari(w, 8, q.x, q.y); q.vy *= -.68; if (q.p >= 0) q.vy = 0; } }
      if (w.jeda <= 0 && Math.abs(q.y-55) < 46) q.msk = 0;
    } return gol;
  },
  bingkai(d) { const w = d.w; return { b:[0,3,1,4,2,5].map(n => w.p[n]).map(p => { const v = [b1(p.x), b1(p.y), b2(p.a), p.t, p.j, p.st > 0 ? 1 : 0, p.ds > 0 ? 1 : 0, b2(p.k), b1(p.cd)]; return v; }), q:w.q.map((q, n) => [n, b1(q.x), b1(q.y), b1(q.z), q.api, q.p < 0 ? -1 : [0,2,4,1,3,5][q.p]]), a:w.api.map(b2), an:b2(w.ang || 0), mod:d.mod, r:d.ronde, h:w.jeda > 0 ? 0 : Math.max(0, Math.ceil(w.hitung)), g:w.jeda > 0 ? 1 : 0, e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:d.menang, n:d.n, skor:d.skor, ronde:d.ronde, mod:d.mod, siap:d.siap, juara:d.juara, jeda:!!(d.w && d.w.jeda > 0), akhir:d.lama > 270, lama:Math.round(d.lama) })
};

/* ===== PULAU RUNTUH: jatuhkan lawan, lantainya makin habis. Tiap ronde bahayanya ganti. Duluan 5 poin ===== */
const pulau = {
  baru() { return { skor:[0,0], ronde:0, tas:[], tasP:[], siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { d.ronde++; if (!d.tas.length) { d.tas = kocokDaftar([0,1,2,3,4,5]); if (d.tas[0] === d.mod) d.tas.push(d.tas.shift()); } d.mod = d.tas.shift(); if (!d.tasP || !d.tasP.length) { d.tasP = kocokDaftar(PULAU.PETA.map((_, n) => n)); if (d.tasP[0] === d.peta) d.tasP.push(d.tasP.shift()); } d.peta = d.tasP.shift(); const P = PULAU.PETA[d.peta], s = d.ronde%2 ? 1 : -1; d.w = { b:[-1,1].map(k => ({ x:P.mulai[k*s > 0 ? 1 : 0][0], y:P.mulai[k*s > 0 ? 1 : 0][1], z:0, vx:0, vy:0, vz:0, a:k*s > 0 ? Math.PI : 0, ds:0, st:0, cd:0, mati:0 })), p:P.a.map(a => a ? 0 : -1), om:[], to:3, bg:[], tb:1.2, t:0, susut:13, m:[], palu:R()*6, pv:1.25, ang:R()*6.28, ta:3, tm:1.4, e:[], hitung:3, jeda:0, id:0 }; d.n++; },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; pulau.pasang(d); } return s > 0; },
  terima,
  retak(w, n, t) { if (n >= 0 && w.p[n] === 0) { w.p[n] = t; kabari(w, 4, PULAU.PETAK[n].x, PULAU.PETAK[n].y); } },
  tik(d, dt, m, hoki) {
    const w = d.w; if (w.hitung > 0) { w.hitung -= dt; w.b.forEach((b, i) => { pencet(b, m[i], "n"); pencet(b, m[i], "o"); }); return; } if (w.jeda > 0) { w.jeda -= dt; w.b.forEach(b => { if (b.mati) { b.vz -= 62*dt; b.z = Math.max(-60, b.z+b.vz*dt); } }); if (w.jeda > 0) return; pulau.pasang(d); return true; } w.t += dt;
    const ada = n => w.p[n] >= 0, W = Math.max(0, 1-Math.max(0, w.t-40)/20); let ax = 0, ay = 0; if (d.mod === 3) { if ((w.ta -= dt) <= 0) { w.ta = 4.2; w.ang += 1.6+R()*3; kabari(w, 9, 50, 55); } const k = 11+Math.min(9, w.t*.25); ax = Math.cos(w.ang)*k; ay = Math.sin(w.ang)*k; }
    w.b.forEach((b, i) => {
      if (b.mati) { b.vz -= 62*dt; b.z = Math.max(-60, b.z+b.vz*dt); return; } const g = m[i], l = w.b[1-i]; b.cd = Math.max(0, b.cd-dt); if (b.tanah !== false) b.ct = .1; else b.ct = (b.ct || 0)-dt;
      if (pencet(b, g, "n") && b.st <= 0 && b.ct > 0 && b.z > -.5) { b.vz = 23; b.z = Math.max(.05, b.z); b.ct = 0; kabari(w, 0, b.x, b.y); } if (pencet(b, g, "o") && b.cd <= 0 && b.st <= 0 && b.z > -1) { const h = g.x || g.y ? Math.atan2(g.y, g.x) : b.a, s = selisih(Math.atan2(l.y-b.y, l.x-b.x), h), q = Math.abs(s) < .5 ? h+s*(.35+.3*hoki[i]) : h; b.a = q; b.vx = Math.cos(q)*56; b.vy = Math.sin(q)*56; b.ds = .24; b.cd = 1.35; kabari(w, 1, b.x, b.y); }
      PULAU.maju(b, g, dt, ada, d.mod === 3, ax*(b.z > 0 ? 1.3 : 1), ay*(b.z > 0 ? 1.3 : 1), PULAU.PETA[d.peta]); if (b.pantul) { b.pantul = 0; kabari(w, 10, b.x, b.y); } if (b.turun) { b.turun = 0; kabari(w, 5, b.x, b.y); }
      const n = PULAU.di(b.x, b.y); if (b.tanah && d.mod === 0) if (w.t > 1.5) pulau.retak(w, n, 1.25*(1-.14*hoki[1-i])); if (b.z < -3.5) { b.mati = w.t; b.vz = Math.min(b.vz, -12); d.n++; kabari(w, 3, b.x, b.y); }
    });
    const [A, B] = w.b, j = jr(A, B); if (!A.mati && !B.mati && j < 5.4 && j > 0 && Math.abs(A.z-B.z) < 4) { const s = (5.4-j)/2/j, x = (A.x-B.x)*s, y = (A.y-B.y)*s; A.x += x; A.y += y; B.x -= x; B.y -= y; const D = w.b.map(b => b.ds > 0), Z = w.b.map(b => b.st <= 0); w.b.forEach((p, i) => { const q = w.b[1-i]; if (D[i] && Z[1-i]) { const h = Math.atan2(q.y-p.y, q.x-p.x), k = (D[1-i] ? 34 : 47)*(1+Math.min(.5, w.t*.012))*(1+.14*hoki[i]-.12*hoki[1-i]); q.vx = Math.cos(h)*k; q.vy = Math.sin(h)*k; q.vz = 11; q.z = Math.max(.05, q.z); q.st = .42; if (!D[1-i]) { p.vx *= .25; p.vy *= .25; } p.ds = 0; kabari(w, 2, (p.x+q.x)/2, (p.y+q.y)/2); } }); }
    const pental = (b, h, k, z) => { b.vx = Math.cos(h)*k; b.vy = Math.sin(h)*k; b.vz = z; b.z = Math.max(.05, b.z); b.st = .45; };
    if (d.mod === 1) { w.pv = Math.min(2.5, 1.25+w.t*.035); w.palu += w.pv*dt; for (const b of w.b) { const r = Math.hypot(b.x-50, b.y-55); if (r < 5.4 && !b.mati) { b.x = 50+(b.x-50)/(r || 1)*5.4; b.y = 55+(b.y-55)/(r || 1)*5.4; } if (b.mati || b.z > 2.9 || b.z < -1 || b.st > .1 || r > 45) continue; const h = Math.atan2(b.y-55, b.x-50); for (const q of [0,Math.PI]) { const s = selisih(h, w.palu+q); if (Math.abs(s)*r < 3.4 && s > -.25) { pental(b, h+.95, 44, 13); kabari(w, 6, b.x, b.y); break; } } } }
    if (d.mod === 4) { if ((w.to -= dt) <= 0) { w.to = Math.max(2.6, 4.6-w.t*.04); w.om.push({ id:++w.id, a:acak(6)*Math.PI/3+R()*.5, s:-66, k:[0,0] }); kabari(w, 11, 50, 55); } w.om = w.om.filter(o => { o.s += (30+Math.min(14, w.t*.3))*dt; w.b.forEach((b, i) => { const s = (b.x-50)*Math.cos(o.a)+(b.y-55)*Math.sin(o.a); if (!b.mati && !o.k[i] && Math.abs(s-o.s) < 2.4 && b.z < 2.7 && b.z > -1) { o.k[i] = 1; pental(b, o.a, 42, 9); kabari(w, 6, b.x, b.y); } }); return o.s < 66; }); }
    if (d.mod === 5) { if (w.bg.length < Math.min(3, 1+(w.t > 14)+(w.t > 32)) && (w.tb -= dt) <= 0) { w.tb = 3; const a = R()*6.28; w.bg.push({ id:++w.id, x:50+Math.cos(a)*60, y:55+Math.sin(a)*60, a:a+Math.PI+(R()-.5)*.7 }); } for (const o of w.bg) { const v = 24+Math.min(12, w.t*.3); o.x += Math.cos(o.a)*v*dt; o.y += Math.sin(o.a)*v*dt; o.k = (o.k || 0)-dt; const r = Math.hypot(o.x-50, o.y-55); if (r > 47 && (o.x-50)*Math.cos(o.a)+(o.y-55)*Math.sin(o.a) > 0) o.a = Math.atan2(55-o.y, 50-o.x)+(R()-.5)*1.3; for (const b of w.b) if (!b.mati && o.k <= 0 && b.z < 6 && b.z > -1 && Math.hypot(b.x-o.x, b.y-o.y) < 7.4) { o.k = .5; pental(b, Math.atan2(b.y-o.y, b.x-o.x), 44, 12); kabari(w, 6, b.x, b.y); } } }
    if (d.mod === 2) { if ((w.tm -= dt) <= 0) { w.tm = Math.max(.5, 1.25-w.t*.02); const s = w.b[acak(2)], H = PULAU.PETAK.map((p, n) => n).filter(n => w.p[n] >= 0), dkt = H.filter(n => jr(PULAU.PETAK[n], s) < 15), L = R() < .6 && dkt.length ? dkt : H; if (L.length) { const n = L[acak(L.length)]; w.m.push({ id:++w.id, n, x:b1(PULAU.PETAK[n].x), y:b1(PULAU.PETAK[n].y), t:1.35 }); } } w.m = w.m.filter(o => { if ((o.t -= dt) > 0) return true; kabari(w, 7, o.x, o.y); if (w.p[o.n] >= 0) w.p[o.n] = -1; for (const b of w.b) { const j = jr(b, o); if (!b.mati && j < 9.5 && b.z > -1) pental(b, Math.atan2(b.y-o.y, b.x-o.x), 40-j*1.6, 13); } return false; }); }
    if ((w.susut -= dt) <= 0) { w.susut = Math.max(.32, 1.05-w.t*.011); const H = PULAU.PETAK.map((p, n) => n).filter(n => w.p[n] === 0); if (H.length) { const c = Math.max(...H.map(n => PULAU.PETAK[n].c)), L = H.filter(n => PULAU.PETAK[n].c === c); if (c > 0 || w.t > 50) pulau.retak(w, L[acak(L.length)], 1.15); } }
    w.p = w.p.map((t, n) => { if (t <= 0) return t; t -= dt; if (t > 0) return t; kabari(w, 8, PULAU.PETAK[n].x, PULAU.PETAK[n].y); return -1; });
    if (A.mati || B.mati) { if (A.mati && B.mati && Math.abs(A.mati-B.mati) < .16) d.juara = null; else if (!(A.mati && B.mati) && w.t < (A.mati || B.mati)+.55) return; else { const s = !A.mati ? 0 : !B.mati ? 1 : A.mati > B.mati ? 0 : 1; d.juara = s; d.skor[s]++; if (d.skor[s] === 5) { d.n++; selesai(d, s); return true; } } w.jeda = 2.6; d.n++; return true; }
  },
  bingkai(d) { const w = d.w; return { b:w.b.map(b => [b1(b.x), b1(b.y), b2(b.a), b1(b.z), b1(b.vx), b1(b.vy), b1(b.vz), b2(b.ds), b2(b.st), b1(b.cd), b.mati ? 1 : 0]), p:w.p.map(t => t < 0 ? 0 : t > 0 ? 2 : 1).join(""), m:w.m.map(o => [o.id, o.x, o.y, b2(o.t)]), pl:b2(w.palu), pv:b2(w.pv), an:b2(w.ang), om:w.om.map(o => [o.id, b2(o.a), b1(o.s)]), bg:w.bg.map(o => [o.id, b1(o.x), b1(o.y)]), mt:d.peta || 0, mod:d.mod, r:d.ronde, h:w.jeda > 0 ? 0 : Math.max(0, Math.ceil(w.hitung)), e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:d.menang, n:d.n, skor:d.skor, ronde:d.ronde, mod:d.mod, siap:d.siap, juara:d.juara, jeda:!!(d.w && d.w.jeda > 0) })
};

const mulaiDari = (d, a, L) => { if (a.tipe !== "mulai" || d.fase !== "siap" || !Number.isInteger(a.l) || !L[a.l]) return false; d.gel = a.l+1; d.siap = [false,false]; d.n++; return true; };
/* ===== DAPUR RUSUH: 9 hari, satu tim. Barang ditulis pendek: "T1" bahan T sudah dipotong, "P:S1,T1" piring berisi ===== */
const mentah = "TSD", bisaMasak = { T1:"T2", D1:"D2" }, siapSaji = ["R0","S1","T1","T2","D2"];
const dapur = {
  baru() { return { gel:1, koin:0, saji:[0,0], bintang:[], ulang:0, siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { const H = DAPUR.HARI[d.gel-1]; d.dapat = 0; d.w = { b:H.mulai.map(([x, y]) => ({ x, y, vx:0, vy:0, a:-Math.PI/2, h:"", c:0 })), m:{}, k:{}, c:{}, pes:[], tikus:null, tt:14, e:[], id:0, hitung:3, t:H.w+(d.coba || 0)*8, tp:0, kosong:0 }; [...H.g].forEach((h, i) => { if (h === "K") d.w.k[i] = null; }); d.fase = "main"; d.n++; },
  aksi(d, a, i) { const lagi = d.fase === "kalah", b = d.fase === "beres"; if (b) { if (a.tipe !== "siap" || d.siap[i]) return; d.siap[i] = true; d.n++; if (d.siap[1-i]) { d.siap = [false,false]; d.gel++; d.coba = 0; dapur.pasang(d); } return true; } if (mulaiDari(d, a, DAPUR.HARI)) return true; const s = siapDulu(d, a, i); if (s === 2) { d.coba = lagi ? (d.coba || 0)+1 : 0; dapur.pasang(d); } return s > 0; },
  terima,
  tambah(h, x) { if (!siapSaji.includes(x)) return null; const L = h === "P" ? [] : h.slice(2).split(","); if (L.length > 3) return null; return "P:"+[...L, x].sort().join(","); },
  ambil(d, b, i) {                               // ambil, taruh, gabung, sajikan
    const w = d.w, H = DAPUR.HARI[d.gel-1], s = DAPUR.sasar(H, b.x, b.y, b.a); if (s < 0) return; const j = H.g[s], x = s%10*10+5, y = (s/10|0)*10+5, h = b.h, piring = h[0] === "P", ok = v => { b.h = v; kabari(w, 0, x, y); }, gagal = () => kabari(w, 5, x, y);
    if ("TSDR".includes(j)) { if (!h) return ok(j+"0"); if (piring && j === "R") { const t = dapur.tambah(h, "R0"); if (t) return ok(t); } return gagal(); }
    if (j === "P") { if (!h) return ok("P"); const t = piring ? null : dapur.tambah("P", h); return t ? ok(t) : gagal(); } if (j === "B") { if (!h) return; kabari(w, 6, x, y); b.h = piring && h !== "P" ? "P" : ""; return; }
    if (j === "X") { if (!piring || h === "P") return gagal(); const isi = h.slice(2), n = w.pes.findIndex(p => [...DAPUR.RESEP[p.r]].sort().join(",") === isi); if (n < 0) return gagal(); const p = w.pes.splice(n, 1)[0], u = 10+DAPUR.RESEP[p.r].length*6+Math.ceil(p.t/p.m*10); d.dapat += u; d.saji[i]++; w.kosong = 0; w.un = u; b.h = ""; d.n++; kabari(w, 2, x, y); return true; }
    if (j === "K") { const k = w.k[s]; if (k && k.api) return gagal(); if (!k) { if (bisaMasak[h]) { w.k[s] = { j:bisaMasak[h], t:0, api:0 }; b.h = ""; kabari(w, 7, x, y); } else if (h) gagal(); return; } if (k.t < DAPUR.MASAK) return gagal(); if (!h) { w.k[s] = null; return ok(k.j); } const t = piring && dapur.tambah(h, k.j); if (!t) return gagal(); w.k[s] = null; return ok(t); }
    const q = w.m[s]; if (!q) { if (!h) return; w.m[s] = h; b.h = ""; kabari(w, 1, x, y); return; } if (!h) { delete w.m[s]; delete w.c[s]; return ok(q); }
    if (q[0] === "P" && !piring) { const t = dapur.tambah(q, h); if (!t) return gagal(); w.m[s] = t; b.h = ""; kabari(w, 1, x, y); return; } if (piring && q[0] !== "P") { const t = dapur.tambah(h, q); if (!t) return gagal(); delete w.m[s]; delete w.c[s]; return ok(t); } gagal();
  },
  tik(d, dt, m) {
    const w = d.w, H = DAPUR.HARI[d.gel-1]; if (w.hitung > 0) { w.hitung -= dt; w.b.forEach((b, i) => pencet(b, m[i], "n")); return; } let ubah = false; w.t -= dt;
    w.b.forEach((b, i) => {
      const g = m[i], k = Math.min(1, dt*(H.licin ? 2.1 : 14)); b.vx += (g.x*DAPUR.LAJU-b.vx)*k; b.vy += (g.y*DAPUR.LAJU-b.vy)*k; const x = b.x, y = b.y; ARENA.geser(b, b.vx, b.vy, dt, 2.7, H.k); if (H.licin) { b.vx = (b.x-x)/dt; b.vy = (b.y-y)/dt; } if (g.x || g.y) b.a = Math.atan2(g.y, g.x);
      if (pencet(b, g, "n") && dapur.ambil(d, b, i)) ubah = true; b.c = 0; if (g.g || g.f && false) { const s = DAPUR.sasar(H, b.x, b.y, b.a), q = s >= 0 && w.m[s]; if (s >= 0 && H.g[s] === "C" && q && q.length === 2 && q[1] === "0" && mentah.includes(q[0])) { b.c = 1; const l = w.c[s] || 0, n = w.c[s] = l+dt/DAPUR.POTONG; if (Math.floor(n*5) > Math.floor(l*5)) kabari(w, 3, s%10*10+5, (s/10|0)*10+5); if (n >= 1) { delete w.c[s]; w.m[s] = q[0]+"1"; kabari(w, 4, s%10*10+5, (s/10|0)*10+5); } } const kk = s >= 0 && w.k[s]; if (kk && kk.api) { b.c = 2; kk.api -= dt/1.5; if (kk.api <= 0) { w.k[s] = null; kabari(w, 9, s%10*10+5, (s/10|0)*10+5); } } }
    });
    const [A, B] = w.b, j = jr(A, B); if (j < 5.2 && j > 0) { const s = (5.2-j)/2/j/dt, x = (A.x-B.x)*s, y = (A.y-B.y)*s; ARENA.geser(A, x, y, dt, 2.7, H.k); ARENA.geser(B, -x, -y, dt, 2.7, H.k); }
    for (const s in w.k) { const k = w.k[s], x = s%10*10+5, y = (s/10|0)*10+5; if (!k) continue; const l = k.t; k.t += dt; if (k.api) { k.api = Math.min(1, k.api+dt*.12); continue; } if (l < DAPUR.MASAK && k.t >= DAPUR.MASAK) kabari(w, 8, x, y); const G = DAPUR.MASAK+DAPUR.GOSONG; for (const q of [3.2,1.6]) if (l < G-q && k.t >= G-q) kabari(w, 10, x, y); if (k.t >= G) { k.api = 1; kabari(w, 11, x, y); } }
    w.pes = w.pes.filter(p => { if ((p.t -= dt) > 0) return true; kabari(w, 12, 50, 5); d.dapat = Math.max(0, d.dapat-6); return false; }); w.kosong += dt; if ((w.tp -= dt) <= 0 && w.pes.length < 4 && w.t > 14 || !w.pes.length && w.t > 14) { const r = H.menu[acak(H.menu.length)], n = 52+DAPUR.RESEP[r].length*5+(d.coba || 0)*8; w.pes.push({ id:++w.id, r, t:n, m:n }); w.tp = 13+R()*5; if (w.id > 1) kabari(w, 13, 50, 5); }
    if (H.tikus) { if (!w.tikus && (w.tt -= dt) <= 0) { const L = Object.keys(w.m).filter(s => w.m[s] !== "P"); if (L.length) { const s = +L[acak(L.length)], k = R() < .5; w.tikus = { x:k ? -6 : 106, y:(s/10|0)*10+5, s, bw:"", l:k }; kabari(w, 14, w.tikus.x, w.tikus.y); } w.tt = 13+R()*8; } const T = w.tikus; if (T) { const tx = T.pg ? T.l ? -8 : 108 : T.s%10*10+5, ty = T.pg ? T.y : (T.s/10|0)*10+5, l = Math.hypot(tx-T.x, ty-T.y), v = (T.pg ? 26 : 15)*dt; for (const b of w.b) if (Math.hypot(b.x-T.x, b.y-T.y) < 13 && !T.kaget) { T.kaget = 1; if (T.bw) { const bebas = w.m[T.s] ? null : T.s; if (bebas !== null) w.m[bebas] = T.bw; T.bw = ""; } T.pg = 1; kabari(w, 15, T.x, T.y); } if (l <= v+.5) { if (T.pg) w.tikus = null; else { T.pg = 1; if (w.m[T.s]) { T.bw = w.m[T.s]; delete w.m[T.s]; delete w.c[T.s]; kabari(w, 16, T.x, T.y); } } } else { T.x += (tx-T.x)/l*v; T.y += (ty-T.y)/l*v; } } }
    if (w.t <= 0) { d.n++; if (d.dapat < H.target) { d.fase = "kalah"; d.ulang++; return true; } d.koin += d.dapat; d.bintang.push(d.dapat >= H.target*1.9 ? 3 : d.dapat >= H.target*1.4 ? 2 : 1); if (d.gel === DAPUR.HARI.length) { d.gagal = false; selesai(d, null); } else d.fase = "beres"; return true; }
    return ubah;
  },
  bingkai(d) { const w = d.w, T = w.tikus; return { b:w.b.map(b => [b1(b.x), b1(b.y), b2(b.a), b.h, b.c]), m:w.m, k:Object.keys(w.k).map(s => { const k = w.k[s]; return k ? [+s, k.j, b1(k.t), b2(k.api)] : [+s]; }), c:Object.entries(w.c).map(([s, v]) => [+s, b2(v)]), o:w.pes.map(p => [p.id, p.r, b2(p.t/p.m)]), t:T ? [b1(T.x), b1(T.y), T.pg ? 1 : 0, T.bw, T.l ? 1 : 0] : null, tm:Math.ceil(w.t), u:d.dapat, un:w.un || 0, l:d.gel-1, h:Math.max(0, Math.ceil(w.hitung)), e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:null, n:d.n, gel:d.gel, maks:DAPUR.HARI.length, koin:d.koin, dapat:d.dapat || 0, saji:d.saji, bintang:d.bintang, ulang:d.ulang, siap:d.siap })
};
module.exports = { balap, bola, pulau, dapur, alat7:{ terima, pencet } };
