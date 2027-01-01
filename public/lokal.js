/* Aturan game buat mode satu laptop berdua. Dibuat otomatis dari aturan game yang biasa. */
(function () {
  const M = {}, require = n => n === "./public/arena.js" ? { ARENA } : n.startsWith("./public/") ? window : M[n];
  const paket = (n, f) => { const m = { exports:{} }; f(m); M[n] = m.exports; };
  paket("./games5.js", function (module) {
const { ARENA } = require("./public/arena.js");
const acak = n => Math.floor(Math.random()*n), bulat = (x, n) => Number.isInteger(x) && x >= 0 && x < n, R = Math.random, b1 = v => Math.round(v*1000)/1000, b2 = b1;
const kocokDaftar = a => { for (let i = a.length-1; i > 0; i--) { const j = acak(i+1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const selesai = (d, m) => { d.usai = true; d.fase = "usai"; d.menang = m; };
const jepit = (v, a, b) => Math.max(a, Math.min(b, v)), selisih = (a, b) => Math.atan2(Math.sin(a-b), Math.cos(a-b));
const gerakBebas = m => { let x = +m.x || 0, y = +m.y || 0; const j = Math.hypot(x, y); if (!Number.isFinite(j)) x = y = 0; else if (j > 1) { x /= j; y /= j; } return { x, y, a:m.a === null || !Number.isFinite(m.a) ? null : m.a, f:!!m.f }; };
const kabari = (w, j, x, y) => { w.e.push([w.en = (w.en || 0)+1, j, b1(x), b1(y)]); if (w.e.length > 14) w.e.shift(); };
const siapDulu = (d, a, i) => { if (a.tipe !== "siap" || !["siap","kalah"].includes(d.fase) || d.siap[i]) return 0; d.siap[i] = true; d.n++; if (!d.siap[1-i]) return 1; d.siap = [false,false]; return 2; };
const BARANG = ["hati","perisai","tiga","kebut"];
const tank = {
  baru() { return { skor:[0,0], ronde:0, peta:acak(ARENA.TANK.length), siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { d.ronde++; d.peta = (d.peta+1+acak(ARENA.TANK.length-1))%ARENA.TANK.length; d.w = { b:[[50,101,-Math.PI/2],[50,9,Math.PI/2]].map(([x, y, a]) => ({ x, y, a, hp:3, isi:0, perisai:0, tiga:0, kebut:0 })), p:[], k:ARENA.TANK[d.peta].k.map(() => 2), u:[], e:[], hitung:3, jeda:0, baru:5, id:0 }; d.n++; },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; tank.pasang(d); } return s > 0; },
  terima:gerakBebas,
  tik(d, dt, m) {
    const w = d.w, P = ARENA.TANK[d.peta]; if (w.hitung > 0) { w.hitung -= dt; return; }
    if (w.jeda > 0) { w.jeda -= dt; if (w.jeda > 0) return; tank.pasang(d); return true; }
    const kotak = [...P.t, ...P.k.filter((_, q) => w.k[q] > 0).map(([x, y]) => [x, y, 6, 6])];
    w.b.forEach((b, i) => { const g = m[i]; b.isi -= dt; b.perisai -= dt; b.tiga -= dt; b.kebut -= dt; const v = ARENA.LAJU*(b.kebut > 0 ? 1.45 : 1); ARENA.geser(b, g.x*v, g.y*v, dt, ARENA.BADAN, kotak); if (g.a !== null) b.a = g.a; else if (g.x || g.y) b.a = Math.atan2(g.y, g.x);
      if (g.f && b.isi <= 0 && w.p.filter(p => p.o === i).length < 9) { b.isi = .62; for (const s of b.tiga > 0 ? [-.2,0,.2] : [0]) w.p.push({ id:++w.id, o:i, x:b.x+Math.cos(b.a+s)*4.2, y:b.y+Math.sin(b.a+s)*4.2, a:b.a+s, v:0, t:0 }); kabari(w, 0, b.x, b.y); }
      w.u = w.u.filter(u => { if (Math.hypot(u.x-b.x, u.y-b.y) > 5) return true; if (u.j === 0) b.hp = Math.min(4, b.hp+1); if (u.j === 1) b.perisai = 7; if (u.j === 2) b.tiga = 7; if (u.j === 3) b.kebut = 6; kabari(w, 3, b.x, b.y); return false; }); });
    const [A, B] = w.b, jr = Math.hypot(A.x-B.x, A.y-B.y); if (jr < 6.4 && jr > 0) { const q = (6.4-jr)/2/jr, dx = (A.x-B.x)*q, dy = (A.y-B.y)*q; ARENA.geser(A, dx/dt, dy/dt, dt, ARENA.BADAN, kotak); ARENA.geser(B, -dx/dt, -dy/dt, dt, ARENA.BADAN, kotak); }
    w.p = w.p.filter(p => {
      for (let q = 0; q < 4; q++) {
        const h = dt/4, x = p.x+Math.cos(p.a)*56*h, y = p.y+Math.sin(p.a)*56*h, kena = (x, y) => x < .8 || y < .8 || x > ARENA.L-.8 || y > ARENA.T-.8 || kotak.some(([a, b, l, t]) => x > a-.8 && x < a+l+.8 && y > b-.8 && y < b+t+.8);
        if (kena(x, y)) {
          const c = P.k.findIndex(([a, b], n) => w.k[n] > 0 && x > a-1 && x < a+7 && y > b-1 && y < b+7); if (c >= 0) { w.k[c]--; kabari(w, w.k[c] ? 1 : 2, x, y); return false; }
          if (p.v++) { kabari(w, 1, p.x, p.y); return false; } const kx = kena(x, p.y), ky = kena(p.x, y); if (kx || !ky) p.a = Math.PI-p.a; if (ky || !kx) p.a = -p.a; kabari(w, 4, p.x, p.y); continue;
        }
        p.x = x; p.y = y;
        for (const i of [0,1]) { if (i === p.o && !p.v) continue; const b = w.b[i]; if (Math.hypot(b.x-x, b.y-y) < 3.9) { if (b.perisai > 0) { b.perisai = 0; kabari(w, 1, x, y); } else { b.hp--; kabari(w, b.hp ? 5 : 2, b.x, b.y); } return false; } }
      }
      return (p.t += dt) < 4;
    });
    if ((w.baru -= dt) <= 0 && w.u.length < 2) { w.baru = 6+R()*4; for (let q = 0; q < 30; q++) { const x = 8+R()*84, y = 20+R()*70; if (!kotak.some(([a, b, l, t]) => x > a-4 && x < a+l+4 && y > b-4 && y < b+t+4)) { w.u.push({ x:b1(x), y:b1(y), j:acak(4) }); break; } } }
    const mati = w.b.map(b => b.hp <= 0); if (mati[0] || mati[1]) { if (mati[0] !== mati[1]) { const j = mati[0] ? 1 : 0; d.skor[j]++; d.juara = j; if (d.skor[j] === 5) { d.n++; selesai(d, j); return true; } } else d.juara = null; w.jeda = 2.4; d.n++; return true; }
  },
  bingkai:d => { const w = d.w; return { b:w.b.map(b => [b1(b.x), b1(b.y), b2(b.a), Math.max(0, b.hp), (b.perisai > 0 ? 1 : 0) + (b.tiga > 0 ? 2 : 0) + (b.kebut > 0 ? 4 : 0)]), p:w.p.map(p => [p.id, b1(p.x), b1(p.y), p.o]), k:w.k.join(""), u:w.u.map(u => [u.x, u.y, u.j]), h:Math.max(0, Math.ceil(w.hitung)), e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:d.menang, n:d.n, skor:d.skor, ronde:d.ronde, peta:d.peta, siap:d.siap, juara:d.juara, jeda:!!(d.w && d.w.jeda > 0) })
};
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
      if (z.s > 0) { z.s -= dt; [vx, vy] = [-vy*z.k+vx*.25, vx*z.k+vy*.25]; }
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
const jejak = {
  baru() { return { skor:[0,0], ronde:0, siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { d.ronde++; d.peta = d.ronde === 1 ? 0 : d.peta === undefined ? 1 : (d.peta+1+acak(ARENA.JEJAK.length-1))%ARENA.JEJAK.length; const a = R()*6.28; d.w = { kt:ARENA.JEJAK[d.peta], ... { b:[0,1].map(i => { const s = a+i*Math.PI, x = 50+Math.cos(s)*22, y = 55+Math.sin(s)*22; return { x, y, a:s+Math.PI/2, celah:-1.5-R(), kebut:0, hantu:0 }; }), j:[[],[]], u:[], e:[], hitung:3, jeda:0, baru:4, hapus:0 } }; d.n++; },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; jejak.pasang(d); } return s > 0; },
  terima:m => ({ x:m.x > 0 ? 1 : m.x < 0 ? -1 : 0 }),
  tik(d, dt, m) {
    const w = d.w; if (w.hitung > 0) { w.hitung -= dt; return; } if (w.jeda > 0) { w.jeda -= dt; if (w.jeda > 0) return; jejak.pasang(d); return true; }
    const mati = [false,false];
    w.b.forEach((b, i) => {
      b.kebut -= dt; b.hantu -= dt; b.celah += dt; let belok = m[i].x || 0;
       if (b.celah > .3) b.celah = -1.6-R()*1.6; const v = 21*(b.kebut > 0 ? 1.7 : 1);
      for (let q = 0; q < 2 && !mati[i]; q++) {
        b.a += belok*2.9*dt/2; b.x += Math.cos(b.a)*v*dt/2; b.y += Math.sin(b.a)*v*dt/2; if (b.hantu > 0) { b.x = (b.x+100)%100; b.y = (b.y+110)%110; continue; }
        const tepi = .9; if (b.x < tepi || b.y < tepi || b.x > 100-tepi || b.y > 110-tepi || (w.kt || []).some(([x, y, l, t]) => b.x > x-tepi && b.x < x+l+tepi && b.y > y-tepi && b.y < y+t+tepi)) mati[i] = true;
        for (const s of [0,1]) { const J = w.j[s], n = s === i ? J.length-9 : J.length; for (let k = 0; k < n; k++) if (Math.abs(J[k][0]-b.x) < 2 && Math.hypot(J[k][0]-b.x, J[k][1]-b.y) < 1.55) { mati[i] = true; break; } }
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
module.exports = { zombi, tank, jejak, alat:{ acak, bulat, b1, b2, kocokDaftar, selesai, jepit, selisih, gerakBebas, kabari, siapDulu } };
  });
  paket("./games7.js", function (module) {
const { ARENA } = require("./public/arena.js"), { BOLA, PULAU, DAPUR } = require("./public/arena2.js"), { acak, b1, b2, kocokDaftar, selesai, jepit, selisih, kabari, siapDulu } = require("./games5.js").alat, R = Math.random;
const jr = (a, b) => Math.hypot(a.x-b.x, a.y-b.y), angka = v => Number.isFinite(+v) ? +v : 0;
const terima = m => { let x = jepit(angka(m.x), -1, 1), y = jepit(angka(m.y), -1, 1); const j = Math.hypot(x, y); if (j > 1) { x /= j; y /= j; } return { x, y, a:null, f:!!m.f, g:!!m.g, n:angka(m.n), o:angka(m.o) }; };
const pencet = (b, m, k) => { const v = m[k] || 0, l = b["_"+k]; if (l === undefined || v < l-6e4) { b["_"+k] = v; return false; } if (v <= l) return false; b["_"+k] = v; return true; };
const bola = {
  baru() { return { skor:[0,0], ronde:0, mod:0, siap:[false,false], fase:"siap", n:0, usai:false, menang:null, lama:0 }; },
  pasang(d) {
    d.ronde++; const M = kocokDaftar([1,2,3,4,5,6,7].filter(x => x !== d.mod)); d.mod = d.ronde === 1 ? 0 : M[0]; const s = d.kebobolan === undefined ? -1 : d.kebobolan, T = i => i ? -1 : 1;
    d.w = { p:[0,1].flatMap(i => [[50+(s === i ? 0 : 0), 55+T(i)*(s === i ? 7 : 20)],[30+i*40, 55+T(i)*22],[50, 55+T(i)*45]].map(([x, y], j) => ({ x, y, vx:0, vy:0, a:-T(i)*Math.PI/2, t:i, j, st:0, ds:0, cd:0, k:0, kf:false, pg:0 }))), q:Array.from({length:d.mod === 3 ? 2 : 1}, (_, n) => ({ x:50+(d.mod === 3 ? n*30-15 : 0), y:55, z:0, vx:0, vy:0, vz:0, p:-1, tp:0, api:0 })), mod:d.mod, ang:R()*6.283, api:d.api || [0,0], e:[], hitung:d.ronde === 1 ? 3 : 2.2, jeda:0 }; d.n++;
  },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; bola.pasang(d); } return s > 0; },
  terima,
  tendang(d, p, q, kuat, arah, tinggi, o) { const w = d.w, v = 34+kuat*46; q.vx = Math.cos(arah)*v; q.vy = Math.sin(arah)*v; q.vz = tinggi; q.z = Math.max(q.z, .3); q.p = -1; q.tp = .28; q.o = p.t; q.api = o ? 1 : 0; p.pg = .35; p.k = 0; kabari(w, o ? 9 : 0, q.x, q.y); },
  bidik(d, p, arah) { const G = BOLA.gw(d.mod), y = p.t ? BOLA.BAWAH : BOLA.ATAS, jy = Math.abs(y-p.y); if (jy > 62) return arah; const kp = d.w.p[(1-p.t)*3+2], pojok = kp.x > 50 ? -1 : 1, x = 50+pojok*G*(.55+.25*R()), h = Math.atan2(y-p.y, x-p.x), s = selisih(h, arah); if (Math.abs(s) > .75) return arah; return arah+s*.42+(R()-.5)*.24; },
  tik(d, dt, m) {
    const w = d.w, G = BOLA.gw(d.mod), rb = d.mod === 1 ? 4 : 2.1, bulan = d.mod === 5, es = d.mod === 2; if (w.hitung > 0) { w.hitung -= dt; w.p.forEach(p => { if (!p.j) pencet(p, m[p.t], "o"); }); return; }
    if (w.jeda > 0) { w.jeda -= dt; bola.lari(w, dt, G, rb, bulan); if (w.jeda > 0) return; bola.pasang(d); return true; } d.lama += dt;
    const gawangKu = t => t ? BOLA.ATAS : BOLA.BAWAH, dep = t => t ? 1 : -1, punya = q => q.p >= 0 ? w.p[q.p] : null, dekatku = p => w.q.reduce((a, q) => jr(p, q) < jr(p, a) ? q : a);
    w.p.forEach((p, n) => {
      const T = p.t, q = dekatku(p), H = w.p[T*3], ada = w.q.find(q => q.p === n), pq = punya(q); p.st = Math.max(0, p.st-dt); p.ds = Math.max(0, p.ds-dt); p.cd = Math.max(0, p.cd-dt); p.pg = Math.max(0, p.pg-dt); let x = 0, y = 0, laju = BOLA.LAJU;
      if (p.j === 0) {
        const g = m[T]; x = g.x; y = g.y; if (pencet(p, g, "o") && p.cd <= 0 && p.st <= 0) { p.ds = .26; p.cd = 1.5; const h = x || y ? Math.atan2(y, x) : p.a; p.vx = Math.cos(h)*62; p.vy = Math.sin(h)*62; p.a = h; kabari(w, 5, p.x, p.y); }
        if (g.f) { p.k = Math.min(1, p.k+dt/.8); p.kf = true; if (ada) laju *= .8; } else if (p.kf) { p.kf = false; const b = ada || (jr(p, q) < 6.8 && q.z < 6 && pq !== p ? q : null); if (b && p.st <= 0) { const api = w.api[T] >= 1 && p.k > .45; if (api) w.api[T] = 0; bola.tendang(d, p, b, api ? 1.15 : p.k, bola.bidik(d, p, p.a), bulan ? 9+p.k*10 : p.k > .5 ? 5+p.k*9 : 2, api); } p.k = 0; }
        if (ada) w.api[T] = Math.min(1, w.api[T]+dt*.075);
      } else if (p.j === 1) {
        laju *= .84; let tx, ty; const kita = pq && pq.t === T;
        if (ada) { tx = 50+(p.x-50)*.5; ty = gawangKu(1-T); p.mikir = (p.mikir || .4+R()*.7)-dt; const jg = Math.abs(ty-p.y); if (p.mikir <= 0) { p.mikir = 0; if (jg < 40 && R() < .7) bola.tendang(d, p, ada, .45+R()*.3, Math.atan2(ty-p.y, 50+(R()-.5)*G*1.5-p.x), 3+R()*5); else { const h = Math.atan2(H.y+dep(T)*5-p.y, H.x-p.x); bola.tendang(d, p, ada, jepit(jr(p, H)/95, .05, .5), h, 2); kabari(w, 1, p.x, p.y); } } }
        else if (!kita && jr(p, q) < jr(H, q)+3) { tx = q.x+q.vx*.2; ty = q.y+q.vy*.2; if (pq && jr(p, q) < 8 && p.cd <= 0 && R() < dt*1.1) { p.cd = 3; p.ds = .22; const h = Math.atan2(ty-p.y, tx-p.x); p.vx = Math.cos(h)*48; p.vy = Math.sin(h)*48; } } else if (kita) { tx = H.x > 50 ? 26 : 74; ty = jepit(H.y+dep(T)*20, 18, 92); } else { tx = 50+(q.x-50)*.5; ty = (q.y+gawangKu(T))/2; }
        const j = Math.hypot(tx-p.x, ty-p.y); if (j > 1.5) { x = (tx-p.x)/j; y = (ty-p.y)/j; }
      } else {
        const gy = gawangKu(T)+dep(T)*3.5, d1 = Math.abs(q.y-gy), lagi = q.vy*-dep(T) > 14 ? q.x+q.vx*jepit(d1/Math.abs(q.vy), 0, 1) : q.x, tx = jepit(lagi, 50-G+1.5, 50+G-1.5), lj = (d.mod === 4 ? 27 : 22); laju = lj; const s = tx-p.x; x = jepit(s/2, -1, 1); y = jepit((gy-p.y)/2, -1, 1);
        if (ada) { p.tahan = (p.tahan || 0)+dt; x = 0; if (p.tahan > .75) { p.tahan = 0; const K = w.p.slice(T*3, T*3+2).sort((a, b) => Math.min(...w.p.slice((1-T)*3, (1-T)*3+2).map(l => jr(l, b)))-Math.min(...w.p.slice((1-T)*3, (1-T)*3+2).map(l => jr(l, a))))[0]; bola.tendang(d, p, ada, jepit(jr(p, K)/80, .3, .9), Math.atan2(K.y-p.y, K.x-p.x), 9); } } else p.tahan = 0; p.a = ada ? dep(T)*Math.PI/2 : Math.atan2(q.y-p.y, q.x-p.x);
      }
      if (p.st > 0) x = y = 0; const k = p.st > 0 ? 2.2 : p.ds > 0 ? 1.2 : es ? 1.7 : p.j ? 7 : 12; p.vx += (x*laju-p.vx)*Math.min(1, dt*k); p.vy += (y*laju-p.vy)*Math.min(1, dt*k); p.x = jepit(p.x+p.vx*dt, 3, 97); p.y = jepit(p.y+p.vy*dt, p.j < 2 ? 5 : 4, p.j < 2 ? 105 : 106); if (p.j < 2 && (x || y) && p.ds <= 0) p.a = Math.atan2(y, x);
    });
    for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) { const a = w.p[i], b = w.p[j], l = jr(a, b); if (l >= 5 || l === 0) continue; const s = (5-l)/2/l, x = (a.x-b.x)*s, y = (a.y-b.y)*s; a.x += x; a.y += y; b.x -= x; b.y -= y; for (const [p, q, n] of [[a, b, j],[b, a, i]]) if (p.ds > 0 && p.t !== q.t && q.st <= 0 && q.j < 2) { q.st = .85; q.vx = p.vx*.7; q.vy = p.vy*.7; q.k = 0; q.kf = false; kabari(w, 6, q.x, q.y); const bl = w.q.find(o => o.p === n); if (bl) { bl.p = -1; bl.tp = .12; bl.vx = p.vx*.35; bl.vy = p.vy*.35; bl.vz = 8; w.api[p.t] = Math.min(1, w.api[p.t]+.25); } } }
    for (const q of w.q) {
      q.tp -= dt; const o = punya(q); if (o) { if (o.st > 0) { q.p = -1; q.tp = .2; continue; } const j = o.j === 2 ? 2.6 : rb+1.9, k = Math.min(1, dt*16); q.x += (o.x+Math.cos(o.a)*j-q.x)*k; q.y += (o.y+Math.sin(o.a)*j-q.y)*k; q.z += ((o.j === 2 ? 2 : 0)-q.z)*k; q.vx = o.vx; q.vy = o.vy; q.vz = 0; q.x = jepit(q.x, 50-46, 96); }
      if (q.tp <= 0) { let b = -1, jb = rb+3.2; w.p.forEach((p, n) => { if (p.st > 0 || p.pg > 0 || w.q.some(x => x !== q && x.p === n)) return; const v = Math.hypot(q.vx-p.vx, q.vy-p.vy); if (q.z > (p.j === 2 ? 8 : 4.6)) return; if (p.j === 2) { const lw = punya(q); if (jr(p, q) > rb+2.6+(lw ? .8 : 0) || lw && (lw.t === p.t || lw.ds > 0)) return; if (!lw && q.o !== p.t && (q.api || v > 76 || v > 62 && R() < .117)) { if (!q.lw) { q.lw = 1; q.vx *= .8; q.vy *= .8; p.st = .7; p.vy = q.vy*.4; kabari(w, 6, p.x, p.y); } return; } } else if (q.p < 0 && v > 62 && q.o !== undefined && q.o !== p.t) { if (jr(p, q) < rb+2.2) { q.vx *= -.25; q.vy *= -.25; q.tp = .15; } return; } let j = jr(p, q); if (n === q.p) j -= 1.3; if (j < jb) { jb = j; b = n; } });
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
const pulau = {
  baru() { return { skor:[0,0], ronde:0, tas:[], tasP:[], siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { d.ronde++; if (!d.tas.length) { d.tas = kocokDaftar([0,1,2,3,4,5]); if (d.tas[0] === d.mod) d.tas.push(d.tas.shift()); } d.mod = d.tas.shift(); if (!d.tasP || !d.tasP.length) { d.tasP = kocokDaftar(PULAU.PETA.map((_, n) => n)); if (d.tasP[0] === d.peta) d.tasP.push(d.tasP.shift()); } d.peta = d.tasP.shift(); const P = PULAU.PETA[d.peta], s = d.ronde%2 ? 1 : -1; d.w = { b:[-1,1].map(k => ({ x:P.mulai[k*s > 0 ? 1 : 0][0], y:P.mulai[k*s > 0 ? 1 : 0][1], z:0, vx:0, vy:0, vz:0, a:k*s > 0 ? Math.PI : 0, ds:0, st:0, cd:0, mati:0 })), p:P.a.map(a => a ? 0 : -1), om:[], to:3, bg:[], tb:1.2, t:0, susut:13, m:[], palu:R()*6, pv:1.25, ang:R()*6.28, ta:3, tm:1.4, e:[], hitung:3, jeda:0, id:0 }; d.n++; },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; pulau.pasang(d); } return s > 0; },
  terima,
  retak(w, n, t) { if (n >= 0 && w.p[n] === 0) { w.p[n] = t; kabari(w, 4, PULAU.PETAK[n].x, PULAU.PETAK[n].y); } },
  tik(d, dt, m) {
    const w = d.w; if (w.hitung > 0) { w.hitung -= dt; w.b.forEach((b, i) => { pencet(b, m[i], "n"); pencet(b, m[i], "o"); }); return; } if (w.jeda > 0) { w.jeda -= dt; w.b.forEach(b => { if (b.mati) { b.vz -= 62*dt; b.z = Math.max(-60, b.z+b.vz*dt); } }); if (w.jeda > 0) return; pulau.pasang(d); return true; } w.t += dt;
    const ada = n => w.p[n] >= 0, W = Math.max(0, 1-Math.max(0, w.t-40)/20); let ax = 0, ay = 0; if (d.mod === 3) { if ((w.ta -= dt) <= 0) { w.ta = 4.2; w.ang += 1.6+R()*3; kabari(w, 9, 50, 55); } const k = 11+Math.min(9, w.t*.25); ax = Math.cos(w.ang)*k; ay = Math.sin(w.ang)*k; }
    w.b.forEach((b, i) => {
      if (b.mati) { b.vz -= 62*dt; b.z = Math.max(-60, b.z+b.vz*dt); return; } const g = m[i], l = w.b[1-i]; b.cd = Math.max(0, b.cd-dt); if (b.tanah !== false) b.ct = .1; else b.ct = (b.ct || 0)-dt;
      if (pencet(b, g, "n") && b.st <= 0 && b.ct > 0 && b.z > -.5) { b.vz = 23; b.z = Math.max(.05, b.z); b.ct = 0; kabari(w, 0, b.x, b.y); } if (pencet(b, g, "o") && b.cd <= 0 && b.st <= 0 && b.z > -1) { const h = g.x || g.y ? Math.atan2(g.y, g.x) : b.a, s = selisih(Math.atan2(l.y-b.y, l.x-b.x), h), q = Math.abs(s) < .5 ? h+s*.35 : h; b.a = q; b.vx = Math.cos(q)*56; b.vy = Math.sin(q)*56; b.ds = .24; b.cd = 1.35; kabari(w, 1, b.x, b.y); }
      PULAU.maju(b, g, dt, ada, d.mod === 3, ax*(b.z > 0 ? 1.3 : 1), ay*(b.z > 0 ? 1.3 : 1), PULAU.PETA[d.peta]); if (b.pantul) { b.pantul = 0; kabari(w, 10, b.x, b.y); } if (b.turun) { b.turun = 0; kabari(w, 5, b.x, b.y); }
      const n = PULAU.di(b.x, b.y); if (b.tanah && d.mod === 0) if (w.t > 1.5) pulau.retak(w, n, 1.25); if (b.z < -3.5) { b.mati = w.t; b.vz = Math.min(b.vz, -12); d.n++; kabari(w, 3, b.x, b.y); }
    });
    const [A, B] = w.b, j = jr(A, B); if (!A.mati && !B.mati && j < 5.4 && j > 0 && Math.abs(A.z-B.z) < 4) { const s = (5.4-j)/2/j, x = (A.x-B.x)*s, y = (A.y-B.y)*s; A.x += x; A.y += y; B.x -= x; B.y -= y; const D = w.b.map(b => b.ds > 0), Z = w.b.map(b => b.st <= 0); w.b.forEach((p, i) => { const q = w.b[1-i]; if (D[i] && Z[1-i]) { const h = Math.atan2(q.y-p.y, q.x-p.x), k = (D[1-i] ? 34 : 47)*(1+Math.min(.5, w.t*.012)); q.vx = Math.cos(h)*k; q.vy = Math.sin(h)*k; q.vz = 11; q.z = Math.max(.05, q.z); q.st = .42; if (!D[1-i]) { p.vx *= .25; p.vy *= .25; } p.ds = 0; kabari(w, 2, (p.x+q.x)/2, (p.y+q.y)/2); } }); }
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
const mentah = "TSD", bisaMasak = { T1:"T2", D1:"D2" }, siapSaji = ["R0","S1","T1","T2","D2"];
const dapur = {
  baru() { return { gel:1, koin:0, saji:[0,0], bintang:[], ulang:0, siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { const H = DAPUR.HARI[d.gel-1]; d.dapat = 0; d.w = { b:H.mulai.map(([x, y]) => ({ x, y, vx:0, vy:0, a:-Math.PI/2, h:"", c:0 })), m:{}, k:{}, c:{}, pes:[], tikus:null, tt:14, e:[], id:0, hitung:3, t:H.w+(d.coba || 0)*8, tp:0, kosong:0 }; [...H.g].forEach((h, i) => { if (h === "K") d.w.k[i] = null; }); d.fase = "main"; d.n++; },
  aksi(d, a, i) { const lagi = d.fase === "kalah", b = d.fase === "beres"; if (b) { if (a.tipe !== "siap" || d.siap[i]) return; d.siap[i] = true; d.n++; if (d.siap[1-i]) { d.siap = [false,false]; d.gel++; d.coba = 0; dapur.pasang(d); } return true; } if (mulaiDari(d, a, DAPUR.HARI)) return true; const s = siapDulu(d, a, i); if (s === 2) { d.coba = lagi ? (d.coba || 0)+1 : 0; dapur.pasang(d); } return s > 0; },
  terima,
  tambah(h, x) { if (!siapSaji.includes(x)) return null; const L = h === "P" ? [] : h.slice(2).split(","); if (L.length > 3) return null; return "P:"+[...L, x].sort().join(","); },
  ambil(d, b, i) {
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
module.exports = { bola, pulau, dapur, alat7:{ terima, pencet } };
  });
  paket("./games8.js", function (module) {
const { DUNIA, WARNA, RAJA, TALI } = require("./public/arena3.js"), { acak, b1, b2, kocokDaftar, selesai, jepit, selisih, kabari, siapDulu } = require("./games5.js").alat, { terima, pencet } = require("./games7.js").alat7, R = Math.random;
const jr = (a, b) => Math.hypot(a.x-b.x, a.y-b.y), badan = ([x, y], P, a = -Math.PI/2) => ({ x, y, z:Math.max(0, DUNIA.tinggi(P, x, y)), vx:0, vy:0, vz:0, a, ds:0, st:0, cd:0, tanah:true, mati:0, ct:0 });
const pilihPeta = d => { if (!d.tasP || !d.tasP.length) { d.tasP = kocokDaftar(DUNIA.ARENA.map((_, n) => n)); if (d.tasP[0] === d.peta) d.tasP.push(d.tasP.shift()); } d.peta = d.tasP.shift(); return DUNIA.ARENA[d.peta]; };
const lompat = (w, b, m, v = DUNIA.LOMPAT, bisa = true) => { b.ct = b.tanah ? .1 : (b.ct || 0)-.04; if (pencet(b, m, "n") && bisa && b.st <= 0) { if (b.ct > 0) { b.vz = v; b.z += .05; b.tanah = false; b.ct = 0; kabari(w, 0, b.x, b.y); return 1; } return 2; } return 0; };
const seruduk = (b, l, m, v, bantu) => { const h = m.x || m.y ? Math.atan2(m.y, m.x) : b.a, s = selisih(Math.atan2(l.y-b.y, l.x-b.x), h), q = Math.abs(s) < .55 && jr(b, l) < 26 ? h+s*bantu : h; b.a = q; b.vx = Math.cos(q)*v; b.vy = Math.sin(q)*v; b.ds = .25; };
const mental = (b, h, k, z, t) => { b.vx = Math.cos(h)*k; b.vy = Math.sin(h)*k; b.vz = z; b.z += .05; b.tanah = false; b.st = t; b.ds = 0; b.hm = 0; };
const dorong = (A, B) => { const j = jr(A, B); if (A.mati || B.mati || j >= 4.6 || j < .01 || Math.abs(A.z-B.z) > 4) return j < 5.6 && !A.mati && !B.mati && Math.abs(A.z-B.z) < 4.5; const s = (4.6-j)/2/j, P = dorong.P; for (const [b, k] of [[A,1],[B,-1]]) { const x = b.x+(A.x-B.x)*s*k, y = b.y+(A.y-B.y)*s*k; if (DUNIA.tinggi(P, x, y) <= b.z+.75) { b.x = x; b.y = y; } } return true; };
const hidupLagi = (d, w, b, i, P) => { const l = w.b[1-i]; let m = P.mulai[i], j = -1; for (const p of P.mulai) { const q = Math.hypot(p[0]-l.x, p[1]-l.y); if (q > j) { j = q; m = p; } } Object.assign(b, badan(m, P), { _n:b._n, _o:b._o, kb:b.kb, id:b.id, z:Math.max(0, DUNIA.tinggi(P, ...m))+14, vz:-1, tanah:false }); };
const dasar = b => [b1(b.x), b1(b.y), b2(b.a), b1(b.z), b1(b.vx), b1(b.vy), b1(b.vz), b2(b.ds), b2(b.st), b1(b.cd), b.mati > 0 ? 1 : 0];
const cat = {
  baru() { return { skor:[0,0], ronde:0, tasP:[], siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { d.ronde++; const P = pilihPeta(d); d.w = { b:P.mulai.map((m, i) => badan(m, P, i ? Math.PI/2 : -Math.PI/2)), c:new Array(P.h.length).fill(0), u:[], tu:4, t:WARNA.LAMA, e:[], hitung:3, jeda:0, id:0 }; d.w.b.forEach((b, i) => cat.semprot(d.w, P, b.x, b.y, b.z, 6, i)); d.hasil = null; d.n++; },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; cat.pasang(d); } return s > 0; },
  terima,
  semprot(w, P, x, y, z, r, i, beda = 3) { let n = 0; const L = P.L; for (let b = Math.max(0, Math.floor((y-r)/5)); b <= Math.min(P.T-1, Math.floor((y+r)/5)); b++) for (let a = Math.max(0, Math.floor((x-r)/5)); a <= Math.min(L-1, Math.floor((x+r)/5)); a++) { const k = b*L+a; if (P.h[k] < 0 || Math.abs(P.h[k]-z) > beda) continue; const dx = Math.max(a*5-x, 0, x-a*5-5), dy = Math.max(b*5-y, 0, y-b*5-5); if (Math.hypot(a*5+2.5-x, b*5+2.5-y) > r && (dx || dy)) continue; if (w.c[k] !== i+1) { w.c[k] = i+1; n++; } } return n; },
  hitung:(P, c) => { const n = P.h.filter(h => h >= 0).length; return [1,2].map(i => Math.round(c.filter(v => v === i).length/n*1000)/10); },
  tik(d, dt, m) {
    const w = d.w, P = DUNIA.ARENA[d.peta]; dorong.P = P; if (w.hitung > 0) { w.hitung -= dt; w.b.forEach((b, i) => { pencet(b, m[i], "n"); pencet(b, m[i], "o"); }); return; } if (w.jeda > 0) { w.jeda -= dt; if (w.jeda > 0) return; cat.pasang(d); return true; } w.t -= dt;
    w.b.forEach((b, i) => {
      const l = w.b[1-i], g = m[i]; if (b.mati > 0) { b.vz -= 62*dt; b.z = Math.max(-60, b.z+b.vz*dt); if ((b.mati -= dt) <= 0) { hidupLagi(d, w, b, i, P); kabari(w, 9, b.x, b.y); } pencet(b, g, "n"); pencet(b, g, "o"); return; } b.cd = Math.max(0, b.cd-dt); b.kb = Math.max(0, (b.kb || 0)-dt);
      const q = lompat(w, b, g); if (q === 2 && !b.hm && b.z > -1 && b.vz < 19) { b.hm = 1; b.vx *= .2; b.vy *= .2; b.vz = Math.min(b.vz, -14); kabari(w, 1, b.x, b.y); }
      if (pencet(b, g, "o") && b.cd <= 0 && b.st <= 0 && !b.hm) { seruduk(b, l, g, 58, .4); b.cd = 1.5; kabari(w, 2, b.x, b.y); }
      const k = DUNIA.petak(P, b.x, b.y), v = k < 0 || !b.tanah ? 1 : w.c[k] === i+1 ? 1.06 : w.c[k] ? .87 : 1; DUNIA.maju(b, g, dt, P, { v:DUNIA.LAJU*v*(b.kb > 0 ? 1.22 : 1) }); if (b.pantul) { b.pantul = 0; kabari(w, 10, b.x, b.y); }
      if (b.turun) { b.turun = 0; if (b.hm) { b.hm = 0; b.st = .22; cat.semprot(w, P, b.x, b.y, b.z, 9.4, i, 5); kabari(w, 3, b.x, b.y); if (!l.mati && l.st <= 0 && jr(b, l) < 9.5 && Math.abs(l.z-b.z) < 5) mental(l, Math.atan2(l.y-b.y, l.x-b.x), 26, 14, .75); } else kabari(w, 5, b.x, b.y); }
      if (b.tanah) cat.semprot(w, P, b.x, b.y, b.z, (b.kb > 0 ? 6.4 : b.ds > 0 ? 4.4 : 2.7), i);
      if (b.z < -4) { b.mati = 1.5; b.kb = 0; kabari(w, 4, b.x, b.y); d.n++; }
      w.u = w.u.filter(u => { if (Math.hypot(u.x-b.x, u.y-b.y) > 4.4 || Math.abs(u.z-b.z) > 4) return true; if (u.j) { b.kb = 6; kabari(w, 8, u.x, u.y); } else { cat.semprot(w, P, u.x, u.y, u.z, 16.5, i, 9); kabari(w, 7, u.x, u.y); if (!l.mati && jr(u, l) < 14) mental(l, Math.atan2(l.y-u.y, l.x-u.x), 30, 14, .6); } return false; });
    });
    const [A, B] = w.b; if (dorong(A, B)) { const D = w.b.map(b => b.ds > 0), Z = w.b.map(b => b.st <= 0); w.b.forEach((p, i) => { const q = w.b[1-i]; if (!D[i] || !Z[1-i]) return; mental(q, Math.atan2(q.y-p.y, q.x-p.x), D[1-i] ? 26 : 38, 13, .8); if (!D[1-i]) { p.vx *= .2; p.vy *= .2; } p.ds = 0; cat.semprot(w, P, q.x, q.y, Math.max(0, q.z), 8, i, 6); kabari(w, 6, (p.x+q.x)/2, (p.y+q.y)/2); }); }
    if ((w.tu -= dt) <= 0) { w.tu = 5.5; if (w.u.length < 3) for (let k = 0; k < 30; k++) { const n = acak(P.h.length), x = n%P.L*5+2.5, y = (n/P.L|0)*5+2.5, s = w.b.map(b => Math.hypot(b.x-x, b.y-y)); if (P.h[n] < 0 || P.j[n] || Math.min(...s) < 13) continue; w.u.push({ id:++w.id, x, y, z:P.h[n], j:R() < .42 ? 1 : 0 }); break; } }
    if (w.t <= 0) { const H = cat.hitung(P, w.c), s = H[0] === H[1] ? null : H[0] > H[1] ? 0 : 1; d.hasil = H; d.juara = s; w.t = 0; w.jeda = 5.5; kabari(w, 11, 50, 55); d.n++; if (s !== null && ++d.skor[s] === WARNA.MENANG) selesai(d, s); return true; }
  },
  bingkai(d) { const w = d.w, P = DUNIA.ARENA[d.peta]; return { b:w.b.map(b => [...dasar(b), b.kb > 0 ? 1 : 0, b.hm ? 1 : 0, b.tanah ? 1 : 0]), c:WARNA.kemas(w.c), u:w.u.map(u => [u.id, u.x, u.y, u.z, u.j]), tm:Math.ceil(w.t), v:cat.hitung(P, w.c).map(Math.round), mt:d.peta, r:d.ronde, h:w.jeda > 0 ? 0 : Math.max(0, Math.ceil(w.hitung)), g:w.jeda > 0 ? 1 : 0, e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:d.menang, n:d.n, skor:d.skor, ronde:d.ronde, peta:d.peta || 0, siap:d.siap, juara:d.juara, hasil:d.hasil, jeda:!!(d.w && d.w.jeda > 0) })
};
const mahkota = {
  baru() { return { skor:[0,0], ronde:0, tasP:[], siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { d.ronde++; const P = pilihPeta(d); d.w = { b:P.mulai.map((m, i) => badan(m, P, i ? Math.PI/2 : -Math.PI/2)), k:mahkota.tengah(P), g:[0,0], e:[], hitung:3, jeda:0, t:0 }; d.n++; },
  tengah:P => ({ x:50, y:55, z:Math.max(0, DUNIA.tinggi(P, 50, 55), DUNIA.tinggi(P, 49, 54))+12, vx:0, vy:0, vz:0, p:-1, tp:0 }),
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) { d.fase = "main"; mahkota.pasang(d); } return s > 0; },
  terima,
  lepas(w, h, k = 22) { const K = w.k, b = w.b[K.p]; K.p = -1; K.tp = .55; K.x = b.x; K.y = b.y; K.z = Math.max(0, b.z)+7; K.vx = Math.cos(h)*k; K.vy = Math.sin(h)*k; K.vz = 24; },
  tik(d, dt, m) {
    const w = d.w, P = DUNIA.ARENA[d.peta], K = w.k; dorong.P = P; if (w.hitung > 0) { w.hitung -= dt; w.b.forEach((b, i) => { pencet(b, m[i], "n"); pencet(b, m[i], "o"); }); } else if (w.jeda > 0) { w.jeda -= dt; if (w.jeda > 0) return; mahkota.pasang(d); return true; } else w.t += dt;
    if (w.hitung <= 0) w.b.forEach((b, i) => {
      const l = w.b[1-i], g = m[i], raja = K.p === i; if (b.mati > 0) { b.vz -= 62*dt; b.z = Math.max(-60, b.z+b.vz*dt); if ((b.mati -= dt) <= 0) { hidupLagi(d, w, b, i, P); kabari(w, 9, b.x, b.y); } pencet(b, g, "n"); pencet(b, g, "o"); return; } b.cd = Math.max(0, b.cd-dt);
      if (lompat(w, b, g) === 2 && !b.dl && b.z > -1) { b.dl = 1; b.vz = 21; kabari(w, 1, b.x, b.y); } if (b.tanah) b.dl = 0;
      if (pencet(b, g, "o") && b.cd <= 0 && b.st <= 0) { seruduk(b, l, g, raja ? 42 : 58, .4); b.cd = raja ? 2.6 : 1.15; kabari(w, 2, b.x, b.y); }
      const lama = w.g[i]-w.g[1-i]; DUNIA.maju(b, g, dt, P, { v:DUNIA.LAJU*(raja ? .9-jepit(lama*.002, 0, .03) : 1) }); if (b.pantul) { b.pantul = 0; b.dl = 0; kabari(w, 10, b.x, b.y); } if (b.turun) { b.turun = 0; kabari(w, 5, b.x, b.y); }
      if (b.z < -4) { b.mati = 1.6; if (raja) { Object.assign(K, mahkota.tengah(P)); } kabari(w, 4, b.x, b.y); d.n++; }
    });
    const [A, B] = w.b; if (dorong(A, B) || w.b.some((p, i) => p.ds > 0 && !p.mati && !w.b[1-i].mati && K.p === 1-i && jr(A, B) < 5.6 && Math.abs(A.z-B.z) < 4.8)) { const D = w.b.map(b => b.ds > 0), Z = w.b.map(b => b.st <= 0); w.b.forEach((p, i) => { const q = w.b[1-i]; if (!D[i] || !Z[1-i]) return; const h = Math.atan2(q.y-p.y, q.x-p.x); if (K.p === 1-i) { mahkota.lepas(w, h+(R()-.5)*1.6); kabari(w, 7, q.x, q.y); } mental(q, h, D[1-i] ? 22 : 32, 12, .5); if (!D[1-i]) { p.vx *= .25; p.vy *= .25; } p.ds = 0; kabari(w, 6, (p.x+q.x)/2, (p.y+q.y)/2); }); }
    if (K.p < 0) {
      K.tp = Math.max(0, K.tp-dt); const x = K.x+K.vx*dt, y = K.y+K.vy*dt; if (DUNIA.tinggi(P, x, K.y) > K.z+.5) K.vx *= -.5; else K.x = x; if (DUNIA.tinggi(P, K.x, y) > K.z+.5) K.vy *= -.5; else K.y = y; const g = DUNIA.tinggi(P, K.x, K.y); K.vz -= 55*dt; K.z += K.vz*dt; if (g >= 0 && K.z <= g) { K.z = g; if (K.vz < -14) K.vz *= -.4; else K.vz = 0; K.vx *= 1-Math.min(1, dt*5); K.vy *= 1-Math.min(1, dt*5); } if (K.z < -14) { Object.assign(K, mahkota.tengah(P)); kabari(w, 8, 50, 55); }
      if (K.tp <= 0 && w.hitung <= 0) { const L = w.b.map((b, i) => [Math.hypot(b.x-K.x, b.y-K.y), i]).filter(([j, i]) => j < 4.4 && !w.b[i].mati && w.b[i].st <= 0 && Math.abs(w.b[i].z+2-K.z) < 6).sort((a, b) => a[0]-b[0]); if (L.length) { K.p = L[0][1]; w.b[K.p].cd = Math.max(w.b[K.p].cd, .6); kabari(w, 3, K.x, K.y); d.n++; } }
    } else { const i = K.p; w.g[i] += dt; if (w.g[i] >= RAJA.LAMA || w.t > 110 && w.g[i] > w.g[1-i]) { w.g[i] = Math.min(RAJA.LAMA, w.g[i]); d.skor[i]++; d.juara = i; w.jeda = 4; kabari(w, 11, w.b[i].x, w.b[i].y); d.n++; if (d.skor[i] === RAJA.MENANG) selesai(d, i); return true; } }
  },
  bingkai(d) { const w = d.w, K = w.k; return { b:w.b.map((b, i) => [...dasar(b), K.p === i ? 1 : 0, 0, b.tanah ? 1 : 0]), k:[b1(K.x), b1(K.y), b1(K.z), K.p], v:w.g.map(b1), mt:d.peta, r:d.ronde, h:w.jeda > 0 ? 0 : Math.max(0, Math.ceil(w.hitung)), g:w.jeda > 0 ? 1 : 0, e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:d.menang, n:d.n, skor:d.skor, ronde:d.ronde, peta:d.peta || 0, siap:d.siap, juara:d.juara, jeda:!!(d.w && d.w.jeda > 0), raja:d.w ? d.w.k.p : -1 })
};
const mulaiDari = (d, a, L) => { if (a.tipe !== "mulai" || d.fase !== "siap" || !Number.isInteger(a.l) || !L[a.l]) return false; d.gel = a.l+1; d.siap = [false,false]; d.n++; return true; };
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
      if (b.gt) {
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
  });
  const { zombi, tank, jejak } = M["./games5.js"], { bola, pulau, dapur } = M["./games7.js"];
  window.LOKAL = { zombi, tank, jejak, bola, pulau, dapur, ...M["./games8.js"] };
})();
