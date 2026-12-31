// Game aksi langsung. Selain bentuk games.js: tik(d, dt, m, hoki) dipanggil 25x per detik selama fase main (true = keadaan penting berubah),
// bingkai(d, i, awal) = posisi untuk digambar, terima(m) = saringan masukan pemain. meriam bergiliran biasa.
const crypto = require("crypto"), { ARENA, MERIAM } = require("./public/arena.js");
const acak = n => crypto.randomInt(n), bulat = (x, n) => Number.isInteger(x) && x >= 0 && x < n, mujur = h => h > 0 && Math.random() < h, R = Math.random, b1 = v => Math.round(v*10)/10, b2 = v => Math.round(v*100)/100;
const kocokDaftar = a => { for (let i = a.length-1; i > 0; i--) { const j = acak(i+1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const selesai = (d, m) => { d.usai = true; d.fase = "usai"; d.menang = m; };
const jepit = (v, a, b) => Math.max(a, Math.min(b, v)), selisih = (a, b) => Math.atan2(Math.sin(a-b), Math.cos(a-b));
const gerakBebas = m => { let x = +m.x || 0, y = +m.y || 0; const j = Math.hypot(x, y); if (!Number.isFinite(j)) x = y = 0; else if (j > 1) { x /= j; y /= j; } return { x, y, a:m.a === null || !Number.isFinite(m.a) ? null : m.a, f:!!m.f }; };
const kabari = (w, j, x, y) => { w.e.push([w.en = (w.en || 0)+1, j, b1(x), b1(y)]); if (w.e.length > 14) w.e.shift(); };
const siapDulu = (d, a, i) => { if (a.tipe !== "siap" || !["siap","kalah"].includes(d.fase) || d.siap[i]) return 0; d.siap[i] = true; d.n++; if (!d.siap[1-i]) return 1; d.siap = [false,false]; return 2; };

/* ===== DUEL TANK: yang pertama dapat 5 poin ===== */
const BARANG = ["hati","perisai","tiga","kebut"];
const tank = {
  baru() { return { skor:[0,0], ronde:0, peta:acak(ARENA.TANK.length), siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { d.ronde++; d.peta = (d.peta+1+acak(ARENA.TANK.length-1))%ARENA.TANK.length; d.w = { b:[[50,101,-Math.PI/2],[50,9,Math.PI/2]].map(([x, y, a]) => ({ x, y, a, hp:3, isi:0, perisai:0, tiga:0, kebut:0 })), p:[], k:ARENA.TANK[d.peta].k.map(() => 2), u:[], e:[], hitung:3, jeda:0, baru:5, id:0 }; d.n++; },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; tank.pasang(d); } return s > 0; },
  terima:gerakBebas,
  tik(d, dt, m, hoki) {
    const w = d.w, P = ARENA.TANK[d.peta]; if (w.hitung > 0) { w.hitung -= dt; return; }
    if (w.jeda > 0) { w.jeda -= dt; if (w.jeda > 0) return; tank.pasang(d); return true; }
    const kotak = [...P.t, ...P.k.filter((_, q) => w.k[q] > 0).map(([x, y]) => [x, y, 6, 6])];
    w.b.forEach((b, i) => { const g = m[i]; b.isi -= dt; b.perisai -= dt; b.tiga -= dt; b.kebut -= dt; const v = ARENA.LAJU*(b.kebut > 0 ? 1.45 : 1); ARENA.geser(b, g.x*v, g.y*v, dt, ARENA.BADAN, kotak); if (g.a !== null) b.a = g.a; else if (g.x || g.y) b.a = Math.atan2(g.y, g.x);
      if (g.f && b.isi <= 0 && w.p.filter(p => p.o === i).length < 9) { b.isi = .62; for (const s of b.tiga > 0 ? [-.2,0,.2] : [0]) w.p.push({ id:++w.id, o:i, x:b.x+Math.cos(b.a+s)*4.2, y:b.y+Math.sin(b.a+s)*4.2, a:b.a+s, v:0, t:0 }); kabari(w, 0, b.x, b.y); }
      w.u = w.u.filter(u => { if (Math.hypot(u.x-b.x, u.y-b.y) > 5) return true; if (u.j === 0) b.hp = Math.min(4, b.hp+1); if (u.j === 1) b.perisai = 7; if (u.j === 2) b.tiga = 7; if (u.j === 3) b.kebut = 6; kabari(w, 3, b.x, b.y); return false; }); });
    const [A, B] = w.b, jr = Math.hypot(A.x-B.x, A.y-B.y); if (jr < 6.4 && jr > 0) { const q = (6.4-jr)/2/jr, dx = (A.x-B.x)*q, dy = (A.y-B.y)*q; ARENA.geser(A, dx/dt, dy/dt, dt, ARENA.BADAN, kotak); ARENA.geser(B, -dx/dt, -dy/dt, dt, ARENA.BADAN, kotak); }
    w.p = w.p.filter(p => {
      const l = w.b[1-p.o]; if (hoki[p.o] > 0 && p.v === 0) { const arah = Math.atan2(l.y-p.y, l.x-p.x), s = selisih(arah, p.a); if (Math.abs(s) < .4) p.a += jepit(s, -.34*hoki[p.o]*dt, .34*hoki[p.o]*dt); }
      for (let q = 0; q < 4; q++) {
        const h = dt/4, x = p.x+Math.cos(p.a)*56*h, y = p.y+Math.sin(p.a)*56*h, kena = (x, y) => x < .8 || y < .8 || x > ARENA.L-.8 || y > ARENA.T-.8 || kotak.some(([a, b, l, t]) => x > a-.8 && x < a+l+.8 && y > b-.8 && y < b+t+.8);
        if (kena(x, y)) {
          const c = P.k.findIndex(([a, b], n) => w.k[n] > 0 && x > a-1 && x < a+7 && y > b-1 && y < b+7); if (c >= 0) { w.k[c]--; kabari(w, w.k[c] ? 1 : 2, x, y); return false; }
          if (p.v++) { kabari(w, 1, p.x, p.y); return false; } const kx = kena(x, p.y), ky = kena(p.x, y); if (kx || !ky) p.a = Math.PI-p.a; if (ky || !kx) p.a = -p.a; kabari(w, 4, p.x, p.y); continue;
        }
        p.x = x; p.y = y;
        for (const i of [0,1]) { if (i === p.o && !p.v) continue; const b = w.b[i]; if (Math.hypot(b.x-x, b.y-y) < 3.9*(1-.13*hoki[i])) { if (b.perisai > 0) { b.perisai = 0; kabari(w, 1, x, y); } else { b.hp--; kabari(w, b.hp ? 5 : 2, b.x, b.y); } return false; } }
      }
      return (p.t += dt) < 4;
    });
    if ((w.baru -= dt) <= 0 && w.u.length < 2) { w.baru = 6+R()*4; for (let q = 0; q < 30; q++) { const x = 8+R()*84, y = 20+R()*70; if (!kotak.some(([a, b, l, t]) => x > a-4 && x < a+l+4 && y > b-4 && y < b+t+4)) { w.u.push({ x:b1(x), y:b1(y), j:acak(4) }); break; } } }
    const mati = w.b.map(b => b.hp <= 0); if (mati[0] || mati[1]) { if (mati[0] !== mati[1]) { const j = mati[0] ? 1 : 0; d.skor[j]++; d.juara = j; if (d.skor[j] === 5) { d.n++; selesai(d, j); return true; } } else d.juara = null; w.jeda = 2.4; d.n++; return true; }
  },
  bingkai:d => { const w = d.w; return { b:w.b.map(b => [b1(b.x), b1(b.y), b2(b.a), Math.max(0, b.hp), (b.perisai > 0 ? 1 : 0) + (b.tiga > 0 ? 2 : 0) + (b.kebut > 0 ? 4 : 0)]), p:w.p.map(p => [p.id, b1(p.x), b1(p.y), p.o]), k:w.k.join(""), u:w.u.map(u => [u.x, u.y, u.j]), h:Math.max(0, Math.ceil(w.hitung)), e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:d.menang, n:d.n, skor:d.skor, ronde:d.ronde, peta:d.peta, siap:d.siap, juara:d.juara, jeda:!!(d.w && d.w.jeda > 0) })
};

/* ===== SERBUAN ZOMBI: 10 gelombang, kerja sama ===== */
const JENIS = [{ hp:30, v:9.5, r:2.6, d:14 }, { hp:17, v:18, r:2.1, d:9 }, { hp:95, v:6.5, r:4, d:24 }, { hp:750, v:7.5, r:7, d:38 }], GELOMBANG = 10;
const terhalang = (a, b, K) => { for (let q = 1; q < 14; q++) { const x = a.x+(b.x-a.x)*q/14, y = a.y+(b.y-a.y)*q/14; if (K.some(([p, r, l, t]) => x > p && x < p+l && y > r && y < r+t)) return true; } return false; };
const KARTU = {
  tajam:s => s.d *= 1.35, kilat:s => s.j *= .78, dobel:s => { s.n++; s.d *= .82; }, tembus:s => s.t++, sepatu:s => s.v *= 1.14, badan:(s, b) => { s.hp += 35; b.hp = s.hp; }, sedot:s => s.s += 1.5, ledak:s => s.l += 1, bola:s => s.o++, medis:s => s.m *= .5
};
const zombi = {
  baru() { return { gel:1, bunuh:[0,0], ulang:0, stat:[0,1].map(() => ({ d:12, j:.34, n:1, t:0, v:1, hp:100, s:0, l:0, o:0, m:1 })), punya:[[],[]], siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { const g = d.gel, bos = g%5 === 0; d.w = { b:[0,1].map(i => ({ x:i ? 58 : 42, y:62, a:-Math.PI/2, hp:d.stat[i].hp, isi:0, jatuh:false, rb:0, sakit:0 })), z:[], p:[], q:[], u:[], e:[], id:0, sisa:9+g*6+Math.max(0, g-5)*3, tunda:1.2, bos:bos ? 1 : 0, hitung:3, t:0 }; d.awalBunuh = [...d.bunuh]; d.fase = "main"; d.n++; },
  aksi(d, a, i) {
    if (a.tipe === "pilih" && d.fase === "pilih" && d.pilihan[i] && bulat(a.k, 3) && a.gel === d.gel) { const k = d.pilihan[i][a.k]; KARTU[k](d.stat[i], {}); d.punya[i].push(k); d.pilihan[i] = null; d.n++; if (!d.pilihan[1-i]) { d.gel++; zombi.pasang(d); } return true; }
    const s = siapDulu(d, a, i); if (s === 2) zombi.pasang(d); return s > 0;
  },
  terima:gerakBebas,
  lahir(d, j) { const w = d.w, s = acak(4), g = d.gel, x = s === 0 ? 1 : s === 1 ? 99 : R()*100, y = s === 2 ? 1 : s === 3 ? 109 : R()*110, hp = JENIS[j].hp*(1+(g-1)*(j === 3 ? .16 : .15)); w.z.push({ i:++w.id, x, y, j, hp, m:hp, v:JENIS[j].v*(.88+R()*.25), c:2 }); },
  luka(d, z, n, i) { const w = d.w; if (z.hp <= 0) return; z.hp -= n; if (z.hp > 0) return; d.bunuh[i]++; const b = w.b[i], s = d.stat[i]; if (!b.jatuh) b.hp = Math.min(s.hp, b.hp+s.s); kabari(w, z.j === 3 ? 2 : 1, z.x, z.y); if (R() < (z.j === 3 ? 1 : .045)) w.u.push({ x:b1(z.x), y:b1(z.y), t:14 }); },
  tik(d, dt, m) {
    const w = d.w, K = ARENA.zombi(d.gel).k; if (w.hitung > 0) { w.hitung -= dt; return; } w.t += dt;
    if (w.sisa > 0 && (w.tunda -= dt) <= 0 && w.z.length < 34) { const g = d.gel, q = R(); zombi.lahir(d, g >= 3 && q < .06+g*.012 ? 2 : g >= 2 && q < .26+g*.02 ? 1 : 0); w.sisa--; w.tunda = Math.max(.22, 1.05-g*.085)*(.6+R()*.8); if (w.bos && w.sisa < 9+d.gel*3) { w.bos = 0; zombi.lahir(d, 3); kabari(w, 6, 50, 50); } }
    w.b.forEach((b, i) => {
      const g = m[i], s = d.stat[i], l = w.b[1-i]; b.isi -= dt; b.sakit -= dt;
      if (b.jatuh) { if (!l.jatuh && Math.hypot(l.x-b.x, l.y-b.y) < 9) { b.rb += dt/(2.6*d.stat[1-i].m); if (b.rb >= 1) { b.jatuh = false; b.hp = s.hp*.5; b.rb = 0; kabari(w, 3, b.x, b.y); } } else b.rb = Math.max(0, b.rb-dt*.4); return; }
      ARENA.geser(b, g.x*22*s.v, g.y*22*s.v, dt, 2.7, K); let tembak = g.f; if (g.a !== null) b.a = g.a; else { let n = null, j = 48; for (const z of w.z) { const q = Math.hypot(z.x-b.x, z.y-b.y)-JENIS[z.j].r; if (q < j && !terhalang(b, z, K)) { j = q; n = z; } } if (n) { b.a = Math.atan2(n.y-b.y, n.x-b.x); tembak = true; } else { if (g.x || g.y) b.a = Math.atan2(g.y, g.x); tembak = false; } }
      if (tembak && b.isi <= 0) { b.isi = s.j; for (let q = 0; q < s.n; q++) { const a = b.a+(q-(s.n-1)/2)*.13+(R()-.5)*.05; w.p.push({ id:++w.id, o:i, x:b.x+Math.cos(a)*3.5, y:b.y+Math.sin(a)*3.5, a, t:0, s:s.t, k:[] }); } kabari(w, 0, b.x, b.y); }
      for (let q = 0; q < s.o; q++) { const a = w.t*3.1+q/s.o*6.283, x = b.x+Math.cos(a)*9, y = b.y+Math.sin(a)*9; for (const z of w.z) if (Math.hypot(z.x-x, z.y-y) < JENIS[z.j].r+1.8) zombi.luka(d, z, (30+d.gel*7)*dt*2, i); }
      w.u = w.u.filter(u => { if (Math.hypot(u.x-b.x, u.y-b.y) > 5) return true; b.hp = Math.min(s.hp, b.hp+30); kabari(w, 3, b.x, b.y); return false; });
    });
    w.u = w.u.filter(u => (u.t -= dt) > 0);
    w.p = w.p.filter(p => {
      for (let q = 0; q < 3; q++) { p.x += Math.cos(p.a)*70*dt/3; p.y += Math.sin(p.a)*70*dt/3; if (p.x < 0 || p.y < 0 || p.x > 100 || p.y > 110 || K.some(([a, b, l, t]) => p.x > a && p.x < a+l && p.y > b && p.y < b+t)) return false;
        for (const z of w.z) if (z.hp > 0 && !p.k.includes(z.i) && Math.hypot(z.x-p.x, z.y-p.y) < JENIS[z.j].r+.8) { const s = d.stat[p.o]; zombi.luka(d, z, s.d, p.o); if (s.l) { kabari(w, 5, p.x, p.y); for (const y of w.z) if (y !== z && Math.hypot(y.x-p.x, y.y-p.y) < 6+s.l*2) zombi.luka(d, y, s.d*.35*s.l, p.o); } if (p.k.length >= p.s) return false; p.k.push(z.i); } }
      return (p.t += dt) < .85;
    });
    w.z = w.z.filter(z => z.hp > 0); const hidup = w.b.filter(b => !b.jatuh);
    const kena = (b, n) => { b.hp -= n; if (b.sakit <= 0) { b.sakit = .4; kabari(w, 4, b.x, b.y); } if (b.hp <= 0 && !b.jatuh) { b.hp = 0; b.jatuh = true; b.rb = 0; kabari(w, 2, b.x, b.y); } };
    w.z.forEach((z, n) => { if (!hidup.length) return; const J = JENIS[z.j], b = hidup.reduce((a, c) => Math.hypot(c.x-z.x, c.y-z.y) < Math.hypot(a.x-z.x, a.y-z.y) ? c : a), jr = Math.hypot(b.x-z.x, b.y-z.y) || 1; let vx = (b.x-z.x)/jr, vy = (b.y-z.y)/jr;
      for (let q = Math.max(0, n-12); q < n; q++) { const y = w.z[q], dx = z.x-y.x, dy = z.y-y.y, j = Math.hypot(dx, dy), r = J.r+JENIS[y.j].r; if (j < r && j > 0) { vx += dx/j*.9; vy += dy/j*.9; } }
      if (z.s > 0) { z.s -= dt; [vx, vy] = [-vy*z.k+vx*.25, vx*z.k+vy*.25]; }                   // memutari batu
      const x0 = z.x, y0 = z.y; if (jr > J.r+2.4) ARENA.geser(z, vx*z.v, vy*z.v, dt, z.j === 3 ? 3.4 : J.r, K); else if (!b.jatuh) kena(b, J.d*dt);
      if (jr > J.r+4 && !(z.s > 0) && Math.hypot(z.x-x0, z.y-y0) < z.v*dt*.45) { z.s = .5+R()*.9; z.k = R() < .5 ? 1 : -1; }
      if (z.j === 3 && (z.c -= dt) <= 0) { z.c = 2.6; const a0 = R()*6.28; for (let q = 0; q < 10; q++) w.q.push({ x:z.x, y:z.y, a:a0+q*.628, t:0 }); kabari(w, 6, z.x, z.y); } });
    w.q = w.q.filter(q => { q.x += Math.cos(q.a)*21*dt; q.y += Math.sin(q.a)*21*dt; for (const b of w.b) if (!b.jatuh && Math.hypot(b.x-q.x, b.y-q.y) < 3.5) { kena(b, 14); return false; } return (q.t += dt) < 4 && !K.some(([a, b, l, t]) => q.x > a && q.x < a+l && q.y > b && q.y < b+t); });
    if (w.b.every(b => b.jatuh)) { d.fase = "kalah"; d.ulang++; d.bunuh = d.awalBunuh; d.n++; return true; }
    if (!w.sisa && !w.bos && !w.z.length) { d.n++; if (d.gel === GELOMBANG) { d.gagal = false; selesai(d, null); } else { d.fase = "pilih"; d.pilihan = [0,1].map(() => kocokDaftar(Object.keys(KARTU)).slice(0, 3)); } return true; }
  },
  bingkai:d => { const w = d.w; return { b:w.b.map((b, i) => [b1(b.x), b1(b.y), b2(b.a), Math.ceil(b.hp), Math.round(d.stat[i].hp), b.jatuh ? 1 : 0, b2(b.rb), d.stat[i].o]), z:w.z.map(z => [z.i, b1(z.x), b1(z.y), z.j, b2(z.hp/z.m)]), p:w.p.map(p => [p.id, b1(p.x), b1(p.y)]), q:w.q.map(q => [b1(q.x), b1(q.y)]), u:w.u.map(u => [u.x, u.y]), s:w.sisa+w.z.length+w.bos, h:Math.max(0, Math.ceil(w.hitung)), t:b2(w.t), e:w.e }; },
  lihat:(d, i) => ({ fase:d.fase, usai:d.usai, menang:null, n:d.n, gel:d.gel, maks:GELOMBANG, bunuh:d.bunuh, ulang:d.ulang, siap:d.siap, pilihan:d.fase === "pilih" ? d.pilihan[i] : null, sudah:d.fase === "pilih" ? d.pilihan.map(p => !p) : [false,false], punya:d.punya, stat:d.stat.map(s => ({ v:s.v })) })
};

/* ===== BALAP JEJAK: jangan nabrak garis, yang pertama dapat 5 poin ===== */
function umurJejak(w, b, i, x, r) { let { x:p, y:q, a } = b; for (let n = 0; n < 9; n++) { a += x*2.9*.05; p += Math.cos(a)*1.1; q += Math.sin(a)*1.1; if (p < r || q < r || p > 100-r || q > 110-r || (w.kt || []).some(([x, y, l, t]) => p > x-r && p < x+l+r && q > y-r && q < y+t+r)) return n; for (const s of [0,1]) { const J = w.j[s], m = s === i ? J.length-9 : J.length; for (let k = 0; k < m; k++) if (Math.abs(J[k][0]-p) < 1.7 && Math.hypot(J[k][0]-p, J[k][1]-q) < 1.65) return n; } } return 9; }
const jejak = {
  baru() { return { skor:[0,0], ronde:0, siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { d.ronde++; d.peta = d.ronde === 1 ? 0 : d.peta === undefined ? 1 : (d.peta+1+acak(ARENA.JEJAK.length-1))%ARENA.JEJAK.length; const a = R()*6.28; d.w = { kt:ARENA.JEJAK[d.peta], ... { b:[0,1].map(i => { const s = a+i*Math.PI, x = 50+Math.cos(s)*22, y = 55+Math.sin(s)*22; return { x, y, a:s+Math.PI/2, celah:-1.5-R(), kebut:0, hantu:0 }; }), j:[[],[]], u:[], e:[], hitung:3, jeda:0, baru:4, hapus:0 } }; d.n++; },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; jejak.pasang(d); } return s > 0; },
  terima:m => ({ x:m.x > 0 ? 1 : m.x < 0 ? -1 : 0 }),
  tik(d, dt, m, hoki) {
    const w = d.w; if (w.hitung > 0) { w.hitung -= dt; return; } if (w.jeda > 0) { w.jeda -= dt; if (w.jeda > 0) return; jejak.pasang(d); return true; }
    const mati = [false,false];
    w.b.forEach((b, i) => {
      b.kebut -= dt; b.hantu -= dt; b.celah += dt; let belok = m[i].x || 0;
      if (hoki[i] > 0 && b.hantu <= 0) { if ((b.cek = (b.cek || 0)-dt) <= 0) { b.cek = .5; b.awas = mujur(hoki[i]*.7); } const u = b.awas ? umurJejak(w, b, i, belok, 1.1) : 9; if (u < 6) for (const x of [belok, 0, -1, 1]) if (umurJejak(w, b, i, x, 1.1) > u+1) { belok = x; break; } }
       if (b.celah > .3) b.celah = -1.6-R()*1.6; const v = 21*(b.kebut > 0 ? 1.7 : 1), aman = 1-.3*hoki[i];
      for (let q = 0; q < 2 && !mati[i]; q++) {
        b.a += belok*2.9*dt/2; b.x += Math.cos(b.a)*v*dt/2; b.y += Math.sin(b.a)*v*dt/2; if (b.hantu > 0) { b.x = (b.x+100)%100; b.y = (b.y+110)%110; continue; }
        const tepi = .9*aman; if (b.x < tepi || b.y < tepi || b.x > 100-tepi || b.y > 110-tepi || (w.kt || []).some(([x, y, l, t]) => b.x > x-tepi && b.x < x+l+tepi && b.y > y-tepi && b.y < y+t+tepi)) mati[i] = true;
        for (const s of [0,1]) { const J = w.j[s], n = s === i ? J.length-9 : J.length; for (let k = 0; k < n; k++) if (Math.abs(J[k][0]-b.x) < 2 && Math.hypot(J[k][0]-b.x, J[k][1]-b.y) < 1.55*aman) { mati[i] = true; break; } }
      }
      if (b.celah <= 0 && b.hantu <= 0) w.j[i].push([b1(b.x), b1(b.y)]);
      w.u = w.u.filter(u => { if (Math.hypot(u.x-b.x, u.y-b.y) > 4.4) return true; if (u.j === 0) { w.j = [[],[]]; w.hapus++; } if (u.j === 1) b.hantu = 3; if (u.j === 2) w.b[1-i].kebut = 3; kabari(w, 3, b.x, b.y); return false; });
    });
    if ((w.baru -= dt) <= 0 && w.u.length < 3) { w.baru = 3.5+R()*3; w.u.push({ x:b1(10+R()*80), y:b1(10+R()*90), j:acak(3) }); }
    if (mati[0] || mati[1]) { mati.forEach((x, i) => x && kabari(w, 2, w.b[i].x, w.b[i].y)); d.n++; if (mati[0] !== mati[1]) { const j = mati[0] ? 1 : 0; d.skor[j]++; d.juara = j; if (d.skor[j] === 5) { selesai(d, j); return true; } } else d.juara = null; w.jeda = 2; return true; }
  },
  bingkai:(d, i, awal) => { const w = d.w, h = { b:w.b.map(b => [b1(b.x), b1(b.y), b2(b.a), b.celah <= 0 && b.hantu <= 0 ? 1 : 0, (b.kebut > 0 ? 1 : 0) + (b.hantu > 0 ? 2 : 0)]), u:w.u.map(u => [u.x, u.y, u.j]), k:d.ronde+"/"+w.hapus, h:Math.max(0, Math.ceil(w.hitung)), e:w.e }; if (awal) h.j = w.j; return h; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:d.menang, n:d.n, skor:d.skor, ronde:d.ronde, peta:d.peta || 0, siap:d.siap, juara:d.juara, jeda:!!(d.w && d.w.jeda > 0) })
};

/* ===== PERANG MERIAM: bergiliran, tanah bisa berlubang, 2 ronde menang ===== */
const meriam = {
  baru(l) { const d = { ronde:0, skor:[0,0], mulai:l ? 1-l.mulai : 0, n:0, usai:false, menang:null }; meriam.pasang(d); return d; },
  pasang(d) { d.ronde++; const a = [R()*6, R()*6, R()*6], bukit = R()*16; d.tanah = Array.from({length:MERIAM.L+1}, (_, x) => b1(jepit(62+Math.sin(x*.05+a[0])*8+Math.sin(x*.11+a[1])*4+Math.sin(x*.23+a[2])*1.6-bukit*Math.exp(-(((x-60)/15)**2)), 26, 82))); d.x = [12+acak(12), 96+acak(12)]; d.hp = [100,100]; d.isi = [0,1].map(() => MERIAM.SENJATA.map(s => s.isi)); d.giliran = (d.mulai+d.ronde+1)%2; d.fase = "main"; d.akhir = null; d.bensin = 4; d.n++; meriam.angin(d); },
  angin(d) { d.angin = acak(19)-9; },
  y:(d, i) => MERIAM.tanahDi(d.tanah, d.x[i])-1.6,
  aksi(d, a, i, nama, hoki = [0,0]) {
    if (a.n !== d.n) return; if (a.tipe === "lanjut" && d.fase === "buka") { meriam.pasang(d); return true; }
    if (d.fase !== "main" || d.giliran !== i) return;
    if (a.tipe === "geser" && (a.g === 1 || a.g === -1) && d.bensin > 0) { const x = d.x[i]+a.g*3; if (x < 4 || x > MERIAM.L-4 || Math.abs(x-d.x[1-i]) < 14 || MERIAM.tanahDi(d.tanah, d.x[i])-MERIAM.tanahDi(d.tanah, x) > 5) return; d.x[i] = x; d.bensin--; d.n++; d.akhir = null; return true; }
    if (a.tipe !== "tembak" || !Number.isFinite(a.s) || !Number.isFinite(a.k) || a.k < .1 || a.k > 1 || !bulat(a.w, 3) || d.isi[i][a.w] < 1) return;
    const S = MERIAM.SENJATA[a.w], x = d.x[i], y = meriam.y(d, i), L = [d.x[1-i], meriam.y(d, 1-i)], hitung = (s, k) => MERIAM.lintasan(d.tanah, x, y, s, k, d.angin, [L]); let s0 = a.s, k0 = a.k;
    if (mujur(hoki[i]*.42)) { const jarak = h => h.kena ? Math.hypot(h.kena[0]-L[0], h.kena[1]-L[1]) : 99; let m = jarak(hitung(s0, k0)); if (m > 3 && m < 30) for (let q = -5; q <= 5; q++) for (let r = -4; r <= 4; r++) { const k = jepit(a.k+r*.011, .1, 1), j = jarak(hitung(a.s+q*.013, k)); if (j < m) { m = j; s0 = a.s+q*.013; k0 = k; } } }
    const tembakan = S.b.map(b => hitung(s0+b, k0)), hpLama = [...d.hp]; if (S.isi < 99) d.isi[i][a.w]--;
    for (const { kena } of tembakan) if (kena) { for (const q of [0,1]) { const j = Math.hypot(kena[0]-d.x[q], kena[1]-meriam.y(d, q)); if (j < S.r+2.5) d.hp[q] = Math.max(0, d.hp[q]-Math.round(S.d*jepit(1.15-j/(S.r+2.5)*.8, .2, 1))); } for (let c = Math.max(0, Math.floor(kena[0]-S.r)); c <= Math.min(MERIAM.L, kena[0]+S.r); c++) { const t = Math.sqrt(Math.max(0, S.r**2-(c-kena[0])**2)); if (d.tanah[c] < kena[1]+t && t) d.tanah[c] = b1(Math.min(87, Math.max(d.tanah[c], Math.min(kena[1]+t, d.tanah[c]+2*t)))); } }
    d.akhir = { pemain:i, s:b2(s0), w:a.w, jalur:tembakan.map(t => t.jalur), ledak:tembakan.map(t => t.kena && [b1(t.kena[0]), b1(t.kena[1]), S.r]), luka:d.hp.map((h, q) => hpLama[q]-h) }; d.n++; d.bensin = 4;
    if (!d.hp[0] || !d.hp[1]) { const j = d.hp[0] === d.hp[1] ? null : d.hp[0] ? 0 : 1; d.juara = j; if (j !== null) d.skor[j]++; if (j !== null && d.skor[j] === 2) selesai(d, j); else d.fase = "buka"; } else { d.giliran = 1-i; meriam.angin(d); }
    return true;
  },
  lihat:(d, i) => ({ fase:d.fase, usai:d.usai, menang:d.menang, n:d.n, ronde:d.ronde, skor:d.skor, giliran:d.giliran, tanah:d.tanah, x:d.x, hp:d.hp, isi:d.isi[i], angin:d.angin, bensin:d.bensin, juara:d.juara, akhir:d.akhir })
};
module.exports = { zombi, tank, jejak, meriam, alat:{ acak, bulat, b1, b2, kocokDaftar, selesai, jepit, selisih, gerakBebas, kabari, siapDulu } };
