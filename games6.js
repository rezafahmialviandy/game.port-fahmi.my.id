// Game aksi satu tim: pesawat (setir + meriam), maling (nyusup), benteng (menara). Bentuknya sama dengan zombi di games5.js. Tidak ada yang curang di sini.
const { ARENA, MALING, BENTENG } = require("./public/arena.js"), { acak, bulat, b1, b2, kocokDaftar, selesai, jepit, selisih, gerakBebas, kabari, siapDulu } = require("./games5.js").alat, R = Math.random;
const jr = (a, b) => Math.hypot(a.x-b.x, a.y-b.y);

/* ===== SATU PESAWAT: 8 sektor, satu nyetir satu nembak, tukar tiap sektor ===== */
const BENDA = [{ r:6, hp:46, v:9, d:24 }, { r:3.2, hp:15, v:14, d:13 }, { r:3.6, hp:40, v:13, d:18 }, { r:9, hp:1000, v:7, d:30 }, { r:2.6, hp:14, v:23, d:18 }], SEKTOR = 8;
const RAKIT = { mesin:s => s.v *= 1.15, lambung:(s, d) => { s.hp += 30; d.hp += 30; }, magnet:s => s.m += 4, tambal:(s, d) => { d.hp = Math.min(s.hp, d.hp+60); }, laras:s => { s.n++; s.d *= .8; }, kilat:s => s.j *= .8, tajam:s => s.d *= 1.3, turbo:s => s.t += 2.5 };
const pesawat = {
  baru() { return { gel:1, awal:acak(2), hp:100, stat:{ v:27, hp:100, m:6, n:1, d:14, j:.24, t:6 }, bunuh:0, ulang:0, bintang:0, punya:[], siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  supir:d => (d.gel+d.awal)%2,
  pasang(d) { const g = d.gel; d.w = { x:50, y:60, vx:0, vy:0, a:-Math.PI/2, isi:0, kebal:0, super:0, z:[], p:[], q:[], u:[], e:[], id:0, sisa:11+g*3, lunak:Math.max(.55, 1-.1*(d.coba || 0)), tunda:.8, bos:g%4 === 0 ? 1 : 0, hitung:3 }; d.energi = 0; d.fase = "main"; d.n++; },
  aksi(d, a, i) {
    if (a.tipe === "pilih" && d.fase === "pilih" && d.pilihan[i] && bulat(a.k, 3) && a.gel === d.gel) { const k = d.pilihan[i][a.k]; RAKIT[k](d.stat, d); d.punya.push(k); d.pilihan[i] = null; d.n++; if (!d.pilihan[1-i]) { d.gel++; d.coba = 0; pesawat.pasang(d); } return true; }
    const lagi = d.fase === "kalah", s = siapDulu(d, a, i); if (s === 2) { d.coba = lagi ? (d.coba || 0)+1 : 0; if (lagi) d.hp = d.stat.hp; pesawat.pasang(d); } return s > 0;
  },
  terima:gerakBebas,
  lahir(w, j, g) { const s = acak(4), J = BENDA[j], x = s === 0 ? -5 : s === 1 ? 105 : R()*100, y = s === 2 ? -5 : s === 3 ? 115 : R()*110, a = Math.atan2(55+(R()-.5)*50-y, 50+(R()-.5)*50-x), hp = J.hp*(1+(g-1)*.13)*(j === 3 ? w.lunak : 1); w.z.push({ i:++w.id, x, y, j, a, hp, m:hp, v:J.v*(.8+R()*.45)*(1+g*.02), c:1.5+R()*1.5, k:R() < .5 ? 1 : -1 }); },
  luka(d, z, n) {
    const w = d.w; if (z.hp <= 0) return; z.hp -= n; if (z.hp > 0) return; d.bunuh++; kabari(w, z.j === 3 ? 2 : 1, z.x, z.y);
    if (z.j === 0) for (const k of [-1,1]) w.z.push({ i:++w.id, x:z.x+k*2, y:z.y, j:1, a:z.a+k*(.6+R()*.5), hp:BENDA[1].hp, m:BENDA[1].hp, v:BENDA[1].v*(.9+R()*.4), c:0, k });
    if (z.j === 3) for (let q = 0; q < 8; q++) w.u.push({ x:b1(jepit(z.x+Math.cos(q)*8, 5, 95)), y:b1(jepit(z.y+Math.sin(q)*8, 5, 105)), t:12 }); else if (R() < (z.j === 1 ? .3 : .6)) w.u.push({ x:b1(jepit(z.x, 4, 96)), y:b1(jepit(z.y, 4, 106)), t:10 });
  },
  tik(d, dt, m) {
    const w = d.w, s = d.stat, S = m[pesawat.supir(d)], T = m[1-pesawat.supir(d)], g = d.gel; if (w.hitung > 0) { w.hitung -= dt; return; }
    const k = Math.min(1, dt*5.5); w.vx += (S.x*s.v-w.vx)*k; w.vy += (S.y*s.v-w.vy)*k; ARENA.geser(w, w.vx, w.vy, dt, 4, []); w.isi -= dt; w.kebal -= dt; w.super -= dt; if (T.a !== null) w.a = T.a;
    if (T.f && w.isi <= 0) { const n = s.n+(w.super > 0 ? 2 : 0); w.isi = s.j*(w.super > 0 ? .6 : 1); for (let q = 0; q < n; q++) { const a = w.a+(q-(n-1)/2)*.12; w.p.push({ id:++w.id, x:w.x+Math.cos(a)*5, y:w.y+Math.sin(a)*5, a, t:0 }); } kabari(w, 0, w.x, w.y); }
    if (w.sisa > 0 && (w.tunda -= dt) <= 0 && w.z.length < 22) { const q = R(); pesawat.lahir(w, g > 1 && q < .12+g*.025 ? 2 : g > 2 && q < .3+g*.03 ? 4 : q > .82 ? 1 : 0, g); w.sisa--; w.tunda = Math.max(.55, 1.75-g*.13)*(.6+R()*.8); if (w.bos && w.sisa < 9+g) { w.bos = 0; pesawat.lahir(w, 3, g); kabari(w, 6, 50, 50); } }
    const kena = n => { if (w.kebal > 0) return; d.hp -= n; w.kebal = .9; kabari(w, 4, w.x, w.y); };
    for (const z of w.z) {
      const J = BENDA[z.j], j = jr(z, w) || 1, h = Math.atan2(w.y-z.y, w.x-z.x);
      if (z.j === 4) z.a += jepit(selisih(h, z.a), -2.2*dt, 2.2*dt); if (z.j === 2 || z.j === 3) { z.a = j > (z.j === 3 ? 40 : 34) ? h : h+z.k*1.6; if (z.x < 6 || z.x > 94 || z.y < 6 || z.y > 104) { z.a = h; if (R() < .05) z.k = -z.k; } }
      z.x += Math.cos(z.a)*z.v*dt; z.y += Math.sin(z.a)*z.v*dt;
      if (z.j === 2 && (z.c -= dt) <= 0) { z.c = 2.7-g*.1; w.q.push({ x:z.x, y:z.y, a:h+(R()-.5)*.25, t:0 }); } if (z.j === 3 && (z.c -= dt) <= 0) { z.c = z.hp < z.m*.45 ? 1.5 : 2.1; const n = z.k > 0 ? 5 : 9; z.k = -z.k; for (let q = 0; q < n; q++) w.q.push({ x:z.x, y:z.y, a:n === 5 ? h+(q-2)*.24 : h+q*.698, t:0 }); kabari(w, 7, z.x, z.y); }
      if (j < J.r+3.4) { kena(J.d); if (z.j !== 3) pesawat.luka(d, z, z.j === 0 ? 30 : 99); }
    }
    w.p = w.p.filter(p => { for (let q = 0; q < 3; q++) { p.x += Math.cos(p.a)*82*dt/3; p.y += Math.sin(p.a)*82*dt/3; for (const z of w.z) if (z.hp > 0 && jr(z, p) < BENDA[z.j].r+.9) { kabari(w, 5, p.x, p.y); pesawat.luka(d, z, s.d); return false; } } return p.x > -3 && p.y > -3 && p.x < 103 && p.y < 113; });
    w.q = w.q.filter(q => { q.x += Math.cos(q.a)*25*dt; q.y += Math.sin(q.a)*25*dt; if (jr(q, w) < 4) { kena(12); return false; } return (q.t += dt) < 6 && q.x > -3 && q.y > -3 && q.x < 103 && q.y < 113; });
    w.z = w.z.filter(z => z.hp > 0 && z.x > -14 && z.y > -14 && z.x < 114 && z.y < 124);
    w.u = w.u.filter(u => { const j = jr(u, w); if (j < s.m+9 && j > 1) { u.x = b1(u.x+(w.x-u.x)/j*30*dt*(s.m/6)); u.y = b1(u.y+(w.y-u.y)/j*30*dt*(s.m/6)); } if (j < 5.5) { d.bintang++; kabari(w, 3, w.x, w.y); if (w.super <= 0 && ++d.energi >= 6) { d.energi = 0; w.super = s.t; kabari(w, 8, w.x, w.y); } return false; } return (u.t -= dt) > 0; });
    if (d.hp <= 0) { d.hp = 0; d.fase = "kalah"; d.ulang++; d.n++; kabari(w, 2, w.x, w.y); return true; }
    if (!w.sisa && !w.bos && !w.z.length) { d.n++; if (g === SEKTOR) { d.gagal = false; selesai(d, null); } else { d.hp = Math.min(s.hp, d.hp+25); d.fase = "pilih"; const p = pesawat.supir(d), A = kocokDaftar(["mesin","lambung","magnet","tambal"]).slice(0, 3), B = kocokDaftar(["laras","kilat","tajam","turbo"]).slice(0, 3); d.pilihan = p ? [B, A] : [A, B]; } return true; }
  },
  bingkai(d) { const w = d.w, b = [b1(w.x), b1(w.y), b2(w.a), Math.ceil(d.hp), d.stat.hp, w.kebal > 0 ? 1 : 0, b1(w.vx), b1(w.vy)]; return { b:[b, b], z:w.z.map(z => [z.i, b1(z.x), b1(z.y), z.j, b2(z.hp/z.m)]), p:w.p.map(p => [p.id, b1(p.x), b1(p.y), b2(p.a)]), q:w.q.map(q => [b1(q.x), b1(q.y)]), u:w.u.map(u => [u.x, u.y]), s:w.sisa+w.z.length+w.bos, n:d.energi, k:Math.max(0, b1(w.super)), h:Math.max(0, Math.ceil(w.hitung)), e:w.e }; },
  lihat:(d, i) => ({ fase:d.fase, usai:d.usai, menang:null, n:d.n, gel:d.gel, maks:SEKTOR, supir:pesawat.supir(d), bunuh:d.bunuh, bintang:d.bintang, ulang:d.ulang, siap:d.siap, pilihan:d.fase === "pilih" ? d.pilihan[i] : null, sudah:d.fase === "pilih" ? d.pilihan.map(p => !p) : [false,false], punya:d.punya })
};

/* ===== MALING PERMATA: 8 ruangan, ambil semua permata, keluar berdua ===== */
const maling = {
  baru() { return { gel:1, permata:[0,0], tangkap:[0,0], ulang:0, waktu:0, siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  pasang(d) { const P = MALING.PETA[d.gel-1]; d.w = { t:0, b:P.mulai.map(([x, y]) => ({ x, y, a:-Math.PI/2, c:0, jatuh:false, rb:0 })), buka:P.pintu.map(() => false), ada:P.permata.map(() => 1), e:[], hitung:2.4, habis:0 }; d.ambil = [0,0]; d.fase = "main"; d.n++; },
  aksi(d, a, i) { const s = siapDulu(d, a, i); if (s === 2) maling.pasang(d); return s > 0; },
  terima:gerakBebas,
  tik(d, dt, m) {
    const w = d.w, P = MALING.PETA[d.gel-1]; if (w.hitung > 0) { w.hitung -= dt; return; } if (w.habis > 0) { if ((w.habis -= dt) > 0) return; maling.pasang(d); return true; } w.t += dt; d.waktu += dt;
    P.pintu.forEach(([h, x, y], n) => { const b = w.b.some(o => P.piring.some(p => p[0] === h && Math.max(Math.abs(o.x-p[1]), Math.abs(o.y-p[2])) < 5) || Math.abs(o.x-x*10-5) < 7.4 && Math.abs(o.y-y*10-5) < 7.4 && w.buka[n]); if (b !== w.buka[n]) { w.buka[n] = b; kabari(w, b ? 0 : 1, x*10+5, y*10+5); } });
    const K = [...P.kotak, ...P.pintu.filter((_, n) => !w.buka[n]).map(p => [p[1]*10, p[2]*10, 10, 10])], J = MALING.penjaga(P, w.t);
    w.b.forEach((b, i) => {
      const l = w.b[1-i]; if (b.jatuh) { if (!l.jatuh && jr(l, b) < 8) { b.rb += dt/1.7; if (b.rb >= 1) { b.jatuh = false; b.rb = 0; b.c = -1; kabari(w, 3, b.x, b.y); } } else b.rb = Math.max(0, b.rb-dt*.4); return; }
      ARENA.geser(b, m[i].x*20, m[i].y*20, dt, 2.7, K); if (m[i].x || m[i].y) b.a = Math.atan2(m[i].y, m[i].x);
      const v = Math.max(...J.map(o => MALING.terlihat(P, w.buka, o, b))); const lama = b.c; b.c = v ? b.c+dt*(v > 1 ? 3 : 1.7) : b.c > 0 ? Math.max(0, b.c-dt*.9) : Math.min(0, b.c+dt); if (v && lama <= .05 && b.c > 0) kabari(w, 4, b.x, b.y);
      if (b.c >= 1) { b.c = 0; b.jatuh = true; b.rb = 0; d.tangkap[i]++; d.n++; kabari(w, 2, b.x, b.y); return; }
      P.permata.forEach(([x, y], n) => { if (w.ada[n] && Math.hypot(x-b.x, y-b.y) < 5) { w.ada[n] = 0; d.ambil[i]++; kabari(w, 5, x, y); } });
    });
    if (w.b.every(b => b.jatuh)) { d.ulang++; w.habis = 1.9; kabari(w, 6, 50, 55); d.n++; return true; }
    if (!w.ada.some(x => x) && w.b.every(b => !b.jatuh && MALING.isi(P, b.x, b.y) === "X")) { d.permata = d.permata.map((x, i) => x+d.ambil[i]); d.n++; if (d.gel === MALING.PETA.length) { d.gagal = false; selesai(d, null); } else { d.gel++; const e = w.e, en = w.en; maling.pasang(d); d.w.e = e; d.w.en = en; kabari(d.w, 7, 50, 5); } return true; }
  },
  bingkai(d) { const w = d.w, P = MALING.PETA[d.gel-1]; return { l:d.gel-1, b:w.b.map(b => [b1(b.x), b1(b.y), b2(b.a), b2(Math.max(0, b.c)), b.jatuh ? 1 : 0, b2(b.rb)]), j:MALING.penjaga(P, w.t).map(o => [b1(o.x), b1(o.y), b2(o.a)]), p:w.buka.map(x => x ? 1 : 0).join(""), g:w.ada.join(""), k:w.habis > 0 ? 1 : 0, h:Math.max(0, Math.ceil(w.hitung)), e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:null, n:d.n, gel:d.gel, maks:MALING.PETA.length, permata:d.permata, tangkap:d.tangkap, ulang:d.ulang, waktu:Math.round(d.waktu), siap:d.siap })
};

/* ===== JAGA BENTENG: 10 serangan, bangun menara bareng ===== */
const MUSUH = [{ hp:30, v:9, r:2.6, n:1, u:7 }, { hp:19, v:16.5, r:2.1, n:1, u:6 }, { hp:150, v:5.6, r:4, n:3, u:18 }, { hp:1500, v:4.6, r:7, n:10, u:120 }, { hp:26, v:11, r:2.4, n:1, u:8 }], SERANGAN = 10, NYAWA = 20;
const benteng = {
  baru() { return { gel:1, uang:140, nyawa:NYAWA, menara:BENTENG.PETAK.map(() => null), bunuh:[0,0], koin:[0,0], ulang:0, siap:[false,false], fase:"siap", n:0, usai:false, menang:null }; },
  simpan(d) { d.simpanan = JSON.parse(JSON.stringify({ uang:d.uang, nyawa:d.nyawa, menara:d.menara, bunuh:d.bunuh })); },
  gelombang(d, jeda) { const w = d.w, g = d.gel; w.sisa = 10+g*5; w.bos = g%5 === 0 ? 1 : 0; w.jeda = jeda; w.tunda = 0; w.z = []; w.p = []; benteng.simpan(d); d.n++; },
  aksi(d, a, i) {
    if (a.tipe === "bangun" && d.fase === "main" && bulat(a.p, BENTENG.PETAK.length) && bulat(a.j, 3)) {
      const [x, y] = BENTENG.PETAK[a.p], b = d.w.b[i], M = d.menara[a.p]; if (Math.hypot(b.x-x, b.y-y) > 10 || M && (M.j !== a.j || M.lv >= 3) || (a.lv || 0) !== (M ? M.lv : 0)) return; const h = BENTENG.harga(a.j, M ? M.lv : 0); if (d.uang < h) return;
      d.uang -= h; d.menara[a.p] = { j:a.j, lv:(M ? M.lv : 0)+1, a:M ? M.a : -Math.PI/2, isi:.3 }; kabari(d.w, 7, x, y); if (d.w.jeda > 0) benteng.simpan(d); d.n++; return true;
    }
    if (a.tipe === "mulai" && d.fase === "main" && d.w.jeda > 0 && a.gel === d.gel && !d.siap[i]) { d.siap[i] = true; d.n++; if (d.siap[1-i]) { d.siap = [false,false]; d.w.jeda = .1; } return true; }
    const lagi = d.fase === "kalah", s = siapDulu(d, a, i); if (s === 2) { if (lagi) { Object.assign(d, JSON.parse(JSON.stringify(d.simpanan))); d.uang += 60; d.nyawa = Math.max(d.nyawa, 12); d.coba = (d.coba || 0)+1; } d.w = { b:[0,1].map(q => ({ x:q ? 62 : 38, y:78, a:-Math.PI/2, isi:0, pusing:0 })), k:[], e:[], id:0, t:0 }; d.fase = "main"; benteng.gelombang(d, 15); } return s > 0;
  },
  terima:gerakBebas,
  lahir(d, j) { const w = d.w, l = acak(2), J = BENTENG.JALAN[l], hp = MUSUH[j].hp*(1+(d.gel-1)*.4+(d.gel-1)**2*.085)*Math.max(.6, 1-.09*(d.coba || 0)); w.z.push({ i:++w.id, l, k:1, x:J[0][0]+(R()-.5)*4, y:J[0][1], s:(R()-.5)*4.6, j, hp, m:hp, v:MUSUH[j].v*(.92+R()*.16), es:0, jauh:0 }); },
  luka(d, z, n, i) { const w = d.w; if (z.hp <= 0) return; z.hp -= n; if (z.hp > 0) return; if (i !== undefined) d.bunuh[i]++; kabari(w, z.j === 3 ? 2 : 1, z.x, z.y); const n0 = z.j === 3 ? 8 : z.j === 2 ? 2 : 1; for (let q = 0; q < n0; q++) w.k.push({ x:b1(jepit(z.x+(n0 > 1 ? (R()-.5)*9 : 0), 3, 97)), y:b1(jepit(z.y+(n0 > 1 ? (R()-.5)*9 : 0), 3, 107)), n:MUSUH[z.j].u/n0, t:13 }); },
  tik(d, dt, m) {
    const w = d.w, g = d.gel; w.t += dt;
    w.b.forEach((b, i) => {
      b.isi -= dt; b.pusing -= dt; if (b.pusing <= 0) { ARENA.geser(b, m[i].x*25, m[i].y*25, dt, 2.7, []); let n = null, j = 21; if (m[i].a !== null) b.a = m[i].a; else for (const z of w.z) { const q = jr(z, b)-MUSUH[z.j].r; if (q < j) { j = q; n = z; } } if (n) b.a = Math.atan2(n.y-b.y, n.x-b.x); else if (m[i].a === null && (m[i].x || m[i].y)) b.a = Math.atan2(m[i].y, m[i].x);
        if ((n || m[i].f && m[i].a !== null) && b.isi <= 0) { b.isi = .42; w.p.push({ id:++w.id, o:i, j:3, x:b.x+Math.cos(b.a)*3, y:b.y+Math.sin(b.a)*3, a:b.a, t:0, d:6+g*1.1 }); kabari(w, 0, b.x, b.y); }
        for (const z of w.z) if (z.j !== 4 && jr(z, b) < MUSUH[z.j].r+2) { b.pusing = 1.4; kabari(w, 4, b.x, b.y); break; } }
      w.k = w.k.filter(k => { const j = jr(k, b); if (j < 12 && j > 1) { k.x = b1(k.x+(b.x-k.x)/j*32*dt); k.y = b1(k.y+(b.y-k.y)/j*32*dt); } if (j > 4.5) return true; d.uang += k.n; d.koin[i] += k.n; kabari(w, 3, b.x, b.y); return false; });
    });
    w.k = w.k.filter(k => (k.t -= dt) > 0);
    if (w.jeda > 0) { w.jeda -= dt; if (w.jeda <= 0) { d.siap = [false,false]; benteng.simpan(d); d.n++; kabari(w, 6, 50, 5); return true; } return; }
    if (w.sisa > 0 && (w.tunda -= dt) <= 0) { const q = R(); benteng.lahir(d, g > 2 && q < .08+g*.014 ? 2 : g > 1 && q < .34 ? 1 : g > 3 && q < .52 ? 4 : 0); w.sisa--; w.tunda = Math.max(.36, 1.4-g*.11)*(.6+R()*.8); if (w.bos && w.sisa < 8+g) { w.bos = 0; benteng.lahir(d, 3); kabari(w, 6, 50, 5); } }
    for (const z of w.z) {
      const J = BENTENG.JALAN[z.l], v = z.v*(z.es > 0 ? .5 : 1)*dt; z.es -= dt; z.jauh += v; let T = z.j === 4 ? [50,101] : J[z.k]; const A = J[z.k-1], dt2 = z.j === 4 ? null : A[0] === T[0] ? [z.s,0] : [0,z.s]; if (dt2) T = [T[0]+dt2[0], T[1]+dt2[1]]; const dx = T[0]-z.x, dy = T[1]-z.y, j = Math.hypot(dx, dy);
      if (j <= v+.3) { if (z.j === 4 || ++z.k >= J.length) { z.hp = 0; z.k = J.length-1; d.nyawa -= MUSUH[z.j].n; kabari(w, 5, 50, 101); } } else { z.x += dx/j*v; z.y += dy/j*v; }
    }
    d.menara.forEach((M, n) => {
      if (!M || (M.isi -= dt) > 0) return; const [x, y] = BENTENG.PETAK[n], r = BENTENG.MENARA[M.j].r+(M.lv-1)*3; let s = null; for (const z of w.z) if (z.hp > 0 && !(z.j === 4 && M.j === 1) && Math.hypot(z.x-x, z.y-y) < r+MUSUH[z.j].r && (!s || (M.j === 2 ? (z.es > 0) - (s.es > 0) || s.jauh-z.jauh : s.jauh-z.jauh) < 0)) s = z; if (!s) return;
      M.a = b2(Math.atan2(s.y-y, s.x-x)); M.isi = [.6,1.7,1.25][M.j]*(1-.08*(M.lv-1)); w.p.push({ id:++w.id, j:M.j, z:s.i, x:x+Math.cos(M.a)*3, y:y+Math.sin(M.a)*3, tx:s.x, ty:s.y, a:M.a, t:0, d:[10,19,4][M.j]*[1,1.8,3.1][M.lv-1], lv:M.lv }); kabari(w, 8, x, y);
    });
    w.p = w.p.filter(p => {
      if (p.j === 3) { for (let q = 0; q < 2; q++) { p.x += Math.cos(p.a)*62*dt/2; p.y += Math.sin(p.a)*62*dt/2; for (const z of w.z) if (z.hp > 0 && jr(z, p) < MUSUH[z.j].r+1) { benteng.luka(d, z, p.d, p.o); return false; } } return (p.t += dt) < .5; }
      const z = w.z.find(z => z.i === p.z && z.hp > 0); if (z) { p.tx = z.x; p.ty = z.y; } else if (p.j === 0) return false; const dx = p.tx-p.x, dy = p.ty-p.y, j = Math.hypot(dx, dy), v = [70,38,48][p.j]*dt; p.a = Math.atan2(dy, dx); if (j > v+1) { p.x += dx/j*v; p.y += dy/j*v; return true; }
      if (p.j === 0) benteng.luka(d, z, p.d); else { const r = p.j === 1 ? 6.5+p.lv : 6+p.lv; kabari(w, p.j === 1 ? 9 : 10, p.tx, p.ty); for (const y of w.z) if (y.hp > 0 && !(p.j === 1 && y.j === 4) && Math.hypot(y.x-p.tx, y.y-p.ty) < r+MUSUH[y.j].r*.5) { if (p.j === 2) y.es = y.j === 3 ? .6 : 1.3+p.lv*.35; benteng.luka(d, y, p.d); } } return false;
    });
    w.z = w.z.filter(z => z.hp > 0);
    if (d.nyawa <= 0) { d.nyawa = 0; d.fase = "kalah"; d.ulang++; d.n++; return true; }
    if (!w.sisa && !w.bos && !w.z.length) { if (g === SERANGAN) { d.n++; d.gagal = false; selesai(d, null); return true; } d.uang += 25+g*4; d.gel++; d.coba = 0; benteng.gelombang(d, 14); return true; }
  },
  bingkai(d) { const w = d.w; return { b:w.b.map(b => [b1(b.x), b1(b.y), b2(b.a), b.pusing > 0 ? 1 : 0]), z:w.z.map(z => [z.i, b1(z.x), b1(z.y), z.j, b2(z.hp/z.m), z.es > 0 ? 1 : 0]), p:w.p.map(p => [p.id, b1(p.x), b1(p.y), p.j, b2(p.a)]), k:w.k.map(k => [k.x, k.y]), m:d.menara.map(M => M ? [M.j, M.lv, M.a] : 0), u:Math.floor(d.uang), n:d.nyawa, s:w.sisa+w.z.length+w.bos, jd:Math.max(0, Math.ceil(w.jeda)), t:b2(w.t), h:0, e:w.e }; },
  lihat:d => ({ fase:d.fase, usai:d.usai, menang:null, n:d.n, gel:d.gel, maks:SERANGAN, nyawa:d.nyawa, bunuh:d.bunuh, koin:d.koin.map(Math.round), ulang:d.ulang, siap:d.siap, jeda:!!(d.w && d.w.jeda > 0), menara:d.menara.filter(M => M).length })
};
module.exports = { pesawat, maling, benteng };
