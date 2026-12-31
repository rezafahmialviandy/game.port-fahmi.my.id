/* ===== SUMO MEJA: aturan main, dua orang di satu laptop. Tidak menyentuh layar. =====
   x ke kanan, z ke bawah layar, titik nol di tengah meja. */
(function (akar) {
  const R = Math.random, jepit = (v, a, b) => Math.max(a, Math.min(b, v)), acak = L => L[R()*L.length|0];
  const MEJA = [
    { n:"Meja Makan", ket:"Teko di tengah keras, mangkuk karet bikin mental.", b:"bulat", r:26, keras:[[0,0,3.4]], karet:[[-13,-9,2.5],[13,9,2.5]] },
    { n:"Meja Putar", ket:"Tengahnya muter terus, arahnya suka ganti.", b:"bulat", r:26, putar:17.5 },
    { n:"Meja Es", ket:"Licin! Ngerem harus dari jauh.", b:"kotak", a:31, c:20.5, licin:1 },
    { n:"Meja Jungkat", ket:"Mejanya miring ke tempat yang berat.", b:"kotak", a:30, c:20, jungkat:1 },
    { n:"Wajan Panas", ket:"Jauhi bagian yang mulai merah.", b:"bulat", r:25, panas:1 },
    { n:"Meja Donat", ket:"Tengahnya bolong, dan ada gilingan muter.", b:"bulat", r:29, lubang:6, giling:1 },
    { n:"Cokelat Batangan", ket:"Potongannya copot satu-satu.", b:"petak", nx:8, nz:6, u:6.4 },
    { n:"Ban Sushi", ket:"Dua ban berjalan, arahnya berlawanan.", b:"kotak", a:30, c:20, sabuk:[[-14,-4,9],[4,14,-9]] },
    { n:"Dua Pizza", ket:"Dua loyang nempel, tengahnya sempit.", b:"dua", r:16.5, g:14 },
    { n:"Hotpot", ket:"Panci di tengah, kuahnya suka muncrat.", b:"bulat", r:28, keras:[[0,0,7.5]], panas:1 },
    { n:"Meja Pinball", ket:"Lima bantalan karet. Siap-siap mental.", b:"kotak", a:31, c:20, karet:[[0,0,3],[-15,-10,2.4],[15,-10,2.4],[-15,10,2.4],[15,10,2.4]] },
    { n:"Kipas Angin", ket:"Anginnya kencang dan suka pindah arah.", b:"bulat", r:27, angin:1 },
    { n:"Wafel Bolong", ket:"Banyak lubang, remahnya terus copot.", b:"petak", nx:9, nz:7, u:6, bolong:[11,15,47,51] }
  ];
  const JUAL = 30;                                   // detik sebelum mejanya mulai menciut
  function dalam(S, x, z) {
    const M = MEJA[S.m], k = S.k; if (M.b === "bulat") { const d = Math.hypot(x, z); return d < M.r*k && !(M.lubang && d < M.lubang); }
    if (M.b === "dua") return Math.hypot(Math.abs(x)-M.g*k, z) < M.r*k;
    if (M.b === "kotak") { const a = M.a*k, c = M.c*k, q = 5*k, u = Math.abs(x), v = Math.abs(z); return u < a && v < c && !(u > a-q && v > c-q && Math.hypot(u-a+q, v-c+q) > q); }
    const i = Math.floor(x/M.u+M.nx/2), j = Math.floor(z/M.u+M.nz/2); return i >= 0 && j >= 0 && i < M.nx && j < M.nz && S.pt[j*M.nx+i] < 2;
  }
  const orang = i => ({ x:i ? 13 : -13, z:0, y:0, a:i ? Math.PI : 0, vx:0, vz:0, vy:0, c:0, ds:0, dk:0, cd:0, lp:0, st:0, kk:0, tn:1, jt:0, gd:0, pd:0, k0:undefined, a0:false, b0:false, h:null });
  function baru(target = 5) { const S = { target, skor:[0,0], ronde:0, urut:[], ev:[], fase:"siap", juara:null, stat:[{ mental:0, tangkis:0, banting:0 }, { mental:0, tangkis:0, banting:0 }] }; ronde(S); return S; }
  function ronde(S, m) {
    if (!S.urut.length) { S.urut = MEJA.map((_, i) => i).sort(() => R()-.5); if (S.ronde === 0) { S.urut.splice(S.urut.indexOf(0), 1); S.urut.push(0); } else if (S.urut[S.urut.length-1] === S.m) S.urut.unshift(S.urut.pop()); }
    S.m = m ?? S.urut.pop(); S.ronde++; S.t = 0; S.k = 1; S.hitung = 2.2; S.fase = "main"; S.p = [orang(0), orang(1)]; S.br = []; S.ps = []; S.id = S.id || 0; S.jb = 5+R()*3; S.om = .75*(R() < .5 ? -1 : 1); S.sd = 0; S.jp = 8; S.mx = S.mz = 0; S.pn = []; S.jh = 4; S.gl = R()*6; S.jc = 3.5; S.sls = null; S.ciut = false; S.menang = null; const M = MEJA[S.m]; S.pt = M.b === "petak" ? new Array(M.nx*M.nz).fill(0) : null; S.pw = S.pt && S.pt.map(() => 0); for (const i of M.bolong || []) S.pt[i] = 2; S.ha = R()*6.28; S.hb = S.ha; S.jg = 5;
  }
  const kabar = (S, j, x = 0, z = 0, k = 0) => S.ev.push([j, x, z, k]), berat = p => p.gd > 0 ? 1.75 : 1, jari = p => p.gd > 0 ? 3.5 : 2.6;
  function dorong(p, dx, dz, v, l) { const d = Math.hypot(dx, dz) || 1, m = v/berat(p); p.vx = dx/d*m; p.vz = dz/d*m; p.lp = Math.max(p.lp, l); p.c = 0; p.ds = 0; }
  function lepas(S, i) {                             // lepas tombol: banting kalau dia kuda-kuda di dekatmu, selain itu seruduk
    const p = S.p[i], q = S.p[1-i], d = Math.hypot(q.x-p.x, q.z-p.z), c = p.c; p.c = 0; if (p.cd > 0 || p.lp > 0 || p.st > 0) return;
    if (q.kk > 0 && c < .45 && d < jari(p)+jari(q)+2 && !q.jt) { q.kk = 0; q.tn = Math.min(q.tn, .3); dorong(q, q.x-p.x, q.z-p.z, 40, .55); q.st = .55; p.cd = .5; p.a = Math.atan2(q.z-p.z, q.x-p.x); S.stat[i].banting++; kabar(S, "banting", q.x, q.z, i); return; }
    p.ds = .2+c*.13; p.dk = c; p.cd = .62; const v = (25+c*23)*(p.pd > 0 ? 1.15 : 1); p.vx = Math.cos(p.a)*v; p.vz = Math.sin(p.a)*v; kabar(S, "seruduk", p.x, p.z, c);
  }
  function gerak(S, dt, M) {
    const T = MEJA[S.m]; S.p.forEach((p, i) => {
      const m = M[i] || {}, baruA = m.ka === undefined ? m.a && !p.a0 : p.k0 !== undefined && m.ka > p.k0; p.k0 = m.ka; p.a0 = !!m.a;
      if (p.jt) { p.jt += dt; p.vy -= 70*dt; p.y += p.vy*dt; p.x += p.vx*dt; p.z += p.vz*dt; return; }
      for (const n of ["cd","lp","st","gd","pd","ds"]) p[n] = Math.max(0, p[n]-dt); let x = m.x || 0, z = m.z || 0; const n = Math.hypot(x, z); if (n > 1) { x /= n; z /= n; } const bebas = p.lp <= 0 && p.st <= 0; if (!bebas) x = z = 0;
      if (p.y > 0 || p.vy > 0) { p.vy -= 60*dt; p.y = Math.max(0, p.y+p.vy*dt); if (!p.y) { p.vy = 0; kabar(S, "mendarat", p.x, p.z); } }
      // kuda-kuda: makin lama makin capek
      const mau = !!m.b && bebas && p.ds <= 0 && p.y <= 0; if (mau && !p.kk && p.tn > .25 && !p.b0) { p.kk = .001; p.c = 0; p.isi = false; kabar(S, "kuda", p.x, p.z, i); } p.b0 = !!m.b; if (p.kk) { if (!mau) p.kk = 0; else { p.kk += dt; p.tn -= dt*.62; if (p.tn <= 0) { p.tn = 0; p.kk = 0; p.st = .9; kabar(S, "capek", p.x, p.z, i); } } } else p.tn = Math.min(1, p.tn+dt*.34);
      if (baruA && bebas && !p.kk && p.cd <= 0) { p.isi = true; p.c = .001; } if (p.isi) { if (!bebas || p.kk) { p.isi = false; p.c = 0; } else if (!m.a) { p.isi = false; lepas(S, i); } else { p.c = Math.min(1, p.c+dt*(p.pd > 0 ? 1.9 : 1.25)); if (p.c >= 1 && (p.tahan = (p.tahan || 0)+dt) > .9) { p.isi = false; lepas(S, i); } } } if (!p.isi) p.tahan = 0;
      const V = (p.pd > 0 ? 20 : 15.5)*(p.gd > 0 ? .85 : 1)*(p.isi ? .5 : 1), D = T.licin ? 1 : 6.5; if (x || z) p.a = Math.atan2(z, x);
      if (p.kk) { const e = Math.exp(-dt*(T.licin ? 7 : 13)); p.vx *= e; p.vz *= e; } else if (p.ds > 0) { if (n) { const v = Math.hypot(p.vx, p.vz), a0 = Math.atan2(p.vz, p.vx), b = Math.atan2(z, x), h = a0+jepit(Math.atan2(Math.sin(b-a0), Math.cos(b-a0)), -1, 1)*dt*2.2; p.vx = Math.cos(h)*v; p.vz = Math.sin(h)*v; } } else if (!bebas) { const e = Math.exp(-dt*(T.licin ? 1.9 : 2.3)); p.vx *= e; p.vz *= e; } else if (p.y > 0) { p.vx += x*14*dt; p.vz += z*14*dt; } else { const s = Math.hypot(p.vx, p.vz) > V*1.05 ? .5 : 1; p.vx += (x*V-p.vx)*(1-Math.exp(-dt*D*(T.licin && (x || z) ? 1.5 : 1)*s)); p.vz += (z*V-p.vz)*(1-Math.exp(-dt*D*(T.licin && (x || z) ? 1.5 : 1)*s)); }
      if (T.jungkat && p.y <= 0) { const g = p.kk ? 4 : 17; p.vx += S.mx*g*dt*2; p.vz += S.mz*g*dt*2; }
      if (T.angin && p.y <= 0) { const g = (p.kk ? 2 : 7.5)*(S.kn || 0); p.vx += Math.cos(S.ha)*g*dt*3; p.vz += Math.sin(S.ha)*g*dt*3; } for (const [u, v, w] of T.sabuk || []) if (p.z > u && p.z < v && p.y <= 0) p.x += w*dt;
      p.x += p.vx*dt; p.z += p.vz*dt; if (T.putar && p.y <= 0 && Math.hypot(p.x, p.z) < T.putar) { const h = S.om*dt, c = Math.cos(h), s = Math.sin(h), u = p.x; p.x = u*c-p.z*s; p.z = u*s+p.z*c; p.a += h; }
      for (const b of S.br) if (Math.hypot(b.x-p.x, b.z-p.z) < jari(p)+1.5 && p.y < 3) { b.mati = 1; kabar(S, "makan", b.x, b.z, i); if (b.j === "cabai") p.pd = 7; if (b.j === "nasi") p.gd = 8; if (b.j === "pisang") { p.pg = 1; for (let k = 0; k < 3; k++) { const h = R()*6.28, r = 4+R()*9, X = b.x+Math.cos(h)*r, Z = b.z+Math.sin(h)*r; if (dalam(S, X, Z)) S.ps.push({ id:++S.id, x:X, z:Z, t:0, o:i }); } } }
      for (const b of S.ps) if (!b.mati && (b.o !== i || b.t > 2.5) && b.t > .4 && !p.kk && p.y <= 0 && Math.hypot(b.x-p.x, b.z-p.z) < jari(p)*.6+1) { b.mati = 1; const v = Math.max(20, Math.hypot(p.vx, p.vz)*1.5), h = Math.hypot(p.vx, p.vz) > 1 ? Math.atan2(p.vz, p.vx) : p.a; p.isi = false; dorong(p, Math.cos(h), Math.sin(h), v*berat(p), .5); kabar(S, "peleset", p.x, p.z, i); }
      for (const [j, L] of [["keras", T.keras], ["karet", T.karet]]) for (const [X, Z, r] of L || []) { const u = p.x-X, v = p.z-Z, d = Math.hypot(u, v) || .01, m = r+jari(p)-.3; if (d < m) { p.x = X+u/d*m; p.z = Z+v/d*m; const w = p.vx*u/d+p.vz*v/d; if (j === "karet") { if (w < -1) { p.isi = false; dorong(p, u, v, 30*berat(p), .3); kabar(S, "karet", X, Z); } } else if (w < 0) { p.vx -= w*1.5*u/d; p.vz -= w*1.5*v/d; if (w < -30) { p.st = .45; p.ds = 0; kabar(S, "bentur", p.x, p.z); } } } }
      if (p.y <= 0 && !dalam(S, p.x, p.z)) { p.jt = .001; p.vy = 5; p.c = 0; p.isi = false; p.kk = 0; kabar(S, "jatuh", p.x, p.z, i); }
    });
    const [a, b] = S.p; if (!a.jt && !b.jt && Math.abs(a.y-b.y) < 4) {
      const u = b.x-a.x, v = b.z-a.z, d = Math.hypot(u, v) || .01, m = jari(a)+jari(b)-.2; if (d < m) {
        const nx = u/d, nz = v/d, wa = berat(a)*(a.kk ? 6 : 1), wb = berat(b)*(b.kk ? 6 : 1), s = (m-d)/(wa+wb); a.x -= nx*s*wb; a.z -= nz*s*wb; b.x += nx*s*wa; b.z += nz*s*wa;
        const ka = a.ds > 0 && a.vx*nx+a.vz*nz > 6, kb = b.ds > 0 && -(b.vx*nx+b.vz*nz) > 6;
        const hantam = (i, X, Z) => { const p = S.p[i], q = S.p[1-i], c = p.dk; p.ds = 0; if (q.kk) { if (q.kk < .24) { dorong(p, -X, -Z, 38+c*8, .5); p.st = .5; q.tn = Math.min(1, q.tn+.35); S.stat[1-i].tangkis++; kabar(S, "tangkis", q.x, q.z, 1-i); } else { dorong(p, -X, -Z, 16, .25); q.vx = X*(16+c*17)/berat(q); q.vz = Z*(16+c*17)/berat(q); q.tn -= .2+c*.3; kabar(S, "tahan", q.x, q.z, 1-i); } return; } q.isi = false; dorong(q, X, Z, (24+c*21)*(p.gd > 0 ? 1.3 : 1), .28+c*.24); p.vx *= .12; p.vz *= .12; S.stat[i].mental++; kabar(S, "kena", (p.x+q.x)/2, (p.z+q.z)/2, c); };
        if (ka && kb) { dorong(a, -nx, -nz, 28+b.dk*10, .35); dorong(b, nx, nz, 28+a.dk*10, .35); a.isi = b.isi = false; kabar(S, "adu", (a.x+b.x)/2, (a.z+b.z)/2); } else if (ka) hantam(0, nx, nz); else if (kb) hantam(1, -nx, -nz);
        else { const w = (b.vx-a.vx)*nx+(b.vz-a.vz)*nz; if (w < 0) { const j = -w*1.25/(1/wa+1/wb); a.vx -= j/wa*nx; a.vz -= j/wa*nz; b.vx += j/wb*nx; b.vz += j/wb*nz; if (w < -14) kabar(S, "senggol", (a.x+b.x)/2, (a.z+b.z)/2); } }
      }
    }
  }
  function meja(S, dt) {
    const T = MEJA[S.m]; if (T.putar) { if ((S.jp -= dt) < 0) { S.jp = 7+R()*4; S.oo = -Math.sign(S.om)*(.8+Math.min(.7, S.t*.022)); kabar(S, "balik"); } if (S.oo) { S.om += jepit(S.oo-S.om, -dt*1.6, dt*1.6); } S.sd += S.om*dt; }
    if (T.jungkat) { let x = 0, z = 0; for (const p of S.p) if (!p.jt) { x += p.x*berat(p); z += p.z*berat(p); } x = jepit(x/40, -.5, .5); z = jepit(z/40, -.42, .42); S.mx += (x-S.mx)*Math.min(1, dt*1.5); S.mz += (z-S.mz)*Math.min(1, dt*1.5); }
    if (T.panas) { if ((S.jh -= dt) < 0) { S.jh = Math.max(2.1, 4.2-S.t*.06); const n = S.t > 14 ? 2 : 1; for (let k = 0; k < n; k++) { const p = k ? null : acak(S.p), h = p && !p.jt ? Math.atan2(p.z, p.x) : R()*6.28, r = p ? Math.min(17, Math.hypot(p.x, p.z)) : R()*16; S.pn.push({ id:++S.id, x:Math.cos(h)*r, z:Math.sin(h)*r, r:7, t:0 }); } kabar(S, "panas"); } for (const q of S.pn) { q.t += dt; if (q.t > 1.35 && !q.nyala) { q.nyala = 1; kabar(S, "nyala", q.x, q.z); } if (q.nyala && q.t < 1.75) for (const p of S.p) if (!p.jt && p.y <= .5 && Math.hypot(p.x-q.x, p.z-q.z) < q.r+.8) { const u = p.x-q.x || .1, v = p.z-q.z; p.kk = 0; p.isi = false; dorong(p, u, v, 15, .4); p.vy = 19; p.y = .01; kabar(S, "gosong", p.x, p.z); } } S.pn = S.pn.filter(q => q.t < 2); }
    if (T.angin) { if ((S.jg -= dt) < 0) { S.jg = 4.5+R()*3; S.hb = S.ha+(R() < .5 ? -1 : 1)*(1.2+R()*1.6); kabar(S, "angin"); } S.ha += jepit(S.hb-S.ha, -dt*2.4, dt*2.4); S.kn = Math.min(1.3, .55+S.t*.02); }
    if (T.giling) { S.gl += dt*(.8+Math.min(.9, S.t*.03)); const c = Math.cos(S.gl), s = Math.sin(S.gl); for (const p of S.p) { if (p.jt || p.y > 2) continue; const u = p.x*c+p.z*s, v = -p.x*s+p.z*c; if (Math.abs(u) < 25 && Math.abs(u) > 6 && Math.abs(v) < jari(p)+1.2) { if (p.lp > 0) continue; const arah = Math.sign(v) || 1; p.isi = false; const g = p.kk ? .35 : 1; dorong(p, -s*arah+Math.sign(u)*c*.35, c*arah+Math.sign(u)*s*.35, 17*g, .22*g+.06); kabar(S, "giling", p.x, p.z); } } }
    if (S.pt) { if ((S.jc -= dt) < 0) { const N = S.pt.map((v, i) => v ? -1 : i).filter(i => i >= 0), tepi = N.filter(i => { const x = i%T.nx, z = i/T.nx|0; return [[1,0],[-1,0],[0,1],[0,-1]].some(([u, v]) => { const a = x+u, b = z+v; return a < 0 || b < 0 || a >= T.nx || b >= T.nz || S.pt[b*T.nx+a]; }); }); S.jc = Math.max(.32, 1.25-S.t*.028); if (N.length > 5) { const i = acak(R() < .8 ? tepi : N); S.pt[i] = 1; S.pw[i] = 1.3; } } for (let i = 0; i < S.pt.length; i++) if (S.pt[i] === 1 && (S.pw[i] -= dt) <= 0) { S.pt[i] = 2; kabar(S, "copot", (i%T.nx-T.nx/2+.5)*T.u, ((i/T.nx|0)-T.nz/2+.5)*T.u); } }
    else if (S.t > JUAL) { if (!S.ciut) { S.ciut = true; kabar(S, "ciut"); } S.k = Math.max(T.lubang ? .56 : .3, S.k-dt*.032); }
    if ((S.jb -= dt) < 0) { S.jb = 6+R()*4; if (S.br.length < 2) for (let n = 0; n < 9; n++) { const h = R()*6.28, r = Math.sqrt(R())*21*S.k, x = Math.cos(h)*r, z = Math.sin(h)*r*.8; if (!dalam(S, x*1.12, z*1.12) || !dalam(S, x*.86, z*.86) || [...T.keras || [], ...T.karet || []].some(q => Math.hypot(q[0]-x, q[1]-z) < q[2]+2.5) || S.p.some(p => Math.hypot(p.x-x, p.z-z) < 7)) continue; S.br.push({ id:++S.id, x, z, j:acak(["cabai","nasi","pisang"]), t:0 }); kabar(S, "barang", x, z); break; } }
    for (const b of S.br) { b.t += dt; if (b.t > 13 || !dalam(S, b.x, b.z)) b.mati = 1; } for (const b of S.ps) { b.t += dt; if (!dalam(S, b.x, b.z) || b.t > 22) b.mati = 1; } S.br = S.br.filter(b => !b.mati); S.ps = S.ps.filter(b => !b.mati);
  }
  function tik(S, dt, M) {
    if (S.fase === "habis" || S.fase === "juara") return S;
    if (S.hitung > 0) { const a = Math.ceil(S.hitung/.7); S.hitung -= dt; const b = Math.ceil(S.hitung/.7); if (S.hitung <= 0) kabar(S, "mulai"); else if (a !== b) kabar(S, "hitung", 0, 0, b); S.p.forEach((p, i) => { const m = M[i] || {}; p.k0 = m.ka; p.a0 = !!m.a; p.b0 = !!m.b; }); return S; }
    if (S.sls === null) S.t += dt; gerak(S, dt, M); if (S.sls === null) meja(S, dt); const J = S.p.map(p => !!p.jt); if (S.sls === null && (J[0] || J[1])) S.sls = 0;
    if (S.sls !== null) { S.sls += dt; if (S.sls > .4 && S.menang === null) { S.menang = J[0] && J[1] ? -1 : J[0] ? 1 : 0; if (S.menang >= 0) { S.skor[S.menang]++; S.p[S.menang].h = 1; } kabar(S, "ronde", 0, 0, S.menang); } if (S.sls > 2.5) { if (S.menang >= 0 && S.skor[S.menang] >= S.target) { S.fase = "juara"; S.juara = S.menang; kabar(S, "juara", 0, 0, S.juara); } else S.fase = "habis"; } } return S;
  }
  const SUMO = { MEJA, JUAL, baru, ronde, tik, dalam, jari }; if (typeof module !== "undefined") module.exports = SUMO; else akar.SUMO = SUMO;
})(typeof window !== "undefined" ? window : globalThis);
