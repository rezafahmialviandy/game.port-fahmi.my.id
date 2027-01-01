/* Dunia bertingkat untuk Rebutan Warna, Rebut Mahkota, dan Satu Tali. Dipakai server dan peramban, jadi hitungannya sama. */
(function (luar) {
  const C = 5, U = 4, KOSONG = -99;               // lebar petak, tinggi satu tingkat, jurang
  const DUNIA = { C, U, KOSONG, R:1.9, LAJU:24, LOMPAT:25.5, PEGAS:37, G:62 };
  const petaBaru = (n, L, T, f) => { const P = { n, L, T, h:[], j:[] }; for (let y = 0; y < T; y++) for (let x = 0; x < L; x++) { const q = f(x, y); P.h.push(q === null ? KOSONG : (Array.isArray(q) ? q[0] : q)*U); P.j.push(Array.isArray(q) ? q[1] : 0); } return P; };
  DUNIA.petak = (P, x, y) => { const a = Math.floor(x/C), b = Math.floor(y/C); return a < 0 || b < 0 || a >= P.L || b >= P.T ? -1 : b*P.L+a; };
  DUNIA.tinggi = (P, x, y) => { const n = DUNIA.petak(P, x, y); return n < 0 ? KOSONG : P.h[n]; };
  const TITIK = [[0,0],[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]];
  DUNIA.alas = (H, b) => { let g = KOSONG; for (const [p, q] of TITIK) { const h = H(b.x+p, b.y+q); if (h <= b.z+.75 && h > g) g = h; } return g; };
  // o: v laju, tambah(x,y) ketinggian benda bergerak, licin, lompat dilakukan pemanggil lewat b.vz
  DUNIA.maju = function (b, m, dt, P, o = {}) {
    const H = o.tambah ? (x, y) => Math.max(DUNIA.tinggi(P, x, y), P.gaib ? P.gaib(x, y) : KOSONG, o.tambah(x, y, b)) : (x, y) => DUNIA.tinggi(P, x, y), v = o.v || DUNIA.LAJU, tanah0 = b.tanah, n = DUNIA.petak(P, b.x, b.y), es = tanah0 && n >= 0 && P.j[n] === 2;
    b.st = Math.max(0, (b.st || 0)-dt); b.ds = Math.max(0, (b.ds || 0)-dt); b.lp = Math.max(0, (b.lp || 0)-dt); const diam = b.st > 0 || b.hm > 0, x = diam ? 0 : m.x || 0, y = diam ? 0 : m.y || 0, k = b.lp > 0 ? .4 : b.st > 0 ? 1.6 : b.ds > 0 ? 1.4 : !tanah0 ? 4 : es ? 1.8 : 9;
    b.vx += (x*v-b.vx)*Math.min(1, dt*k); b.vy += (y*v-b.vy)*Math.min(1, dt*k); const R = DUNIA.R, N = Math.max(1, Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy))*dt/1.2)), d = dt/N;
    for (let q = 0; q < N; q++) {
      const a = b.x+b.vx*d, s = Math.sign(b.vx)*R; if (b.vx && Math.max(H(a+s, b.y-1.1), H(a+s, b.y+1.1)) > b.z+.75) { b.bentur = Math.abs(b.vx); if (!(b.lp > 0)) b.vx *= -.12; } else b.x = a;
      const c = b.y+b.vy*d, t = Math.sign(b.vy)*R; if (b.vy && Math.max(H(b.x-1.1, c+t), H(b.x+1.1, c+t)) > b.z+.75) { b.bentur = Math.abs(b.vy); if (!(b.lp > 0)) b.vy *= -.12; } else b.y = c;
    }
    const g = DUNIA.alas(H, b); if (b.vz > 0 || b.z > g+.02) { b.vz = Math.max(-75, b.vz-DUNIA.G*dt*(b.hm > 0 ? 2.4 : 1)); b.z += b.vz*dt; b.tanah = false; if (b.vz <= 0 && b.z <= g) { b.z = g; b.vz = 0; b.tanah = true; } } else { b.z = g; b.vz = 0; b.tanah = true; }
    if (b.tanah && !tanah0) b.turun = 1; if (b.tanah) { const i = DUNIA.petak(P, b.x, b.y); if (i >= 0 && P.j[i] === 1 && Math.abs(P.h[i]-b.z) < .1 && b.st <= 0) { b.vz = DUNIA.PEGAS; b.z += .05; b.tanah = false; b.pantul = 1; b.hm = 0; } }
    if ((x || y) && b.ds <= 0 && b.st <= 0) b.a = Math.atan2(y, x); return b;
  };

  /* ===== ARENA 20x22 petak (100x110). Semuanya sama kalau diputar setengah lingkaran, jadi adil ===== */
  const mt = Math.max, ab = Math.abs, arena = (n, tema, f) => { const P = petaBaru(n, 20, 22, (x, y) => f(x-9.5, y-10.5, ab(x-9.5), ab(y-10.5))); P.tema = tema; P.mulai = [[50,97.5],[50,12.5]]; P.mulai = [1,-1].map(s => { let b = null, j = 1e9; P.h.forEach((h, i) => { if (h === KOSONG || P.j[i]) return; const X = i%20*5+2.5, Y = (i/20|0)*5+2.5, r = Math.hypot(X-50-s*2.5, Y-55-s*40); if (r < j) { j = r; b = [X, Y]; } }); return b; }); return P; };
  const PEGAS = h => [h, 1], ES = h => [h, 2];
  DUNIA.ARENA = [
    arena("Bukit Kue", 0, (u, v, a, b) => { const m = mt(a, b); return a === 7.5 && b === 4.5 ? PEGAS(0) : m < 2 ? 3 : m < 4 ? 2 : m < 6 ? 1 : a > 8 && b > 9 ? 1 : 0; }),
    arena("Dua Benteng", 1, (u, v, a, b) => b < 1.6 ? (a < 1 || a > 7 && a < 9 ? 0 : null) : b === 4.5 && a === 4.5 ? PEGAS(0) : a < 2 && b > 5 && b < 9 ? 2 : a < 4 && b > 4 && b < 10 ? 1 : 0),
    arena("Donat Menara", 2, (u, v, a, b) => { const r = Math.hypot(u, v); return r > 10.7 ? null : r < 3 ? 2 : r < 5.4 ? (a < 1 || b < 1 ? 1 : null) : a === 5.5 && b === 5.5 ? PEGAS(0) : r > 8.6 && a > b ? 1 : 0; }),
    arena("Tangga Putar", 3, (u, v, a, b) => { const r = Math.hypot(u, v), h = (v < 0 ? Math.atan2(-v, -u) : Math.atan2(v, u))/Math.PI; return r < 3 ? 4 : r < 7 ? Math.min(3, Math.floor(h*4+1e-6)) : a === 8.5 && b === .5 ? PEGAS(0) : 0; }),
    arena("Balok Acak", 4, (u, v, a, b) => { const x = Math.floor(a/2), y = Math.floor(b/2); return x === 3 && y === 3 ? null : [0,1,2,1][(x+y*2)%4]; }),
    arena("Lima Pulau", 5, (u, v, a, b) => mt(a, b) < 3 ? (a < 1 && b < 1 ? 3 : 2) : mt(ab(a-6.5), ab(b-7)) < 3 ? (a === 5.5 && b === 5.5 ? PEGAS(0) : a > 8 && b > 8 ? 1 : 0) : ab(b-7.5) < .1 && a < 4 ? 0 : ab(a-7.5) < 1.1 && b < 5 ? 0 : a < 1 && b < 7 ? 1 : null),
    arena("Danau Beku", 6, (u, v, a, b) => { const r = Math.hypot(u, v); return r < 5 ? (r < 1.5 ? 1 : ES(0)) : a > 8.4 && b < 5 ? 2 : a > 7 && b < 6 ? 1 : a < 3 && b === 6.5 ? 1 : b === 9.5 && a === 6.5 ? PEGAS(0) : 0; }),
    arena("Jembatan Silang", 7, (u, v, a, b) => { const s = u*v > 0; return mt(a, b) < 2 ? 2 : a < 2 && b < 6 ? 1 : b < 2 && a < 8 ? 1 : b > 5 ? (a === 7.5 && b === 8.5 ? PEGAS(0) : s && a > 5 && b > 9 ? 1 : 0) : a > 7 ? 0 : null; }),
    arena("Kawah", 2, (u, v, a, b) => { const r = Math.hypot(u, v); return r < 1.5 ? 2 : r < 2.6 ? 1 : a === 5.5 && b === 1.5 ? PEGAS(0) : r < 7 ? 0 : a < 1 || b < 1 ? 0 : r < 9.6 ? 1 : a > 8 && b > 9 ? 3 : 2; }),
    arena("Lorong Kota", 3, (u, v, a, b) => b === 3.5 || b === 4.5 ? (a < 1 || a > 5 && a < 7 ? 0 : 2) : b === 8.5 ? (a > 3 && a < 5 ? 0 : a > 8 || a < 1 ? 1 : 2) : b < 2 && a > 7 ? 1 : a === 2.5 && b === 1.5 ? PEGAS(0) : 0),
    arena("Batu Loncat", 5, (u, v, a, b) => { const x = a < 2 ? 0 : a > 4 && a < 7 ? 1 : a > 8 ? 2 : -1, y = b < 2 ? 0 : b > 4 && b < 7 ? 1 : b > 8 ? 2 : -1; return x < 0 || y < 0 ? (b < 2 && a < 4 || a < 2 && b < 4 ? 1 : x === 0 || y === 2 || y === 0 ? 0 : null) : a === 5.5 && b === 5.5 ? PEGAS(0) : x+y === 0 ? 2 : (x+y)%2; }),
    arena("Kastil Parit", 1, (u, v, a, b) => { const m = mt(a, b); return m < 2 ? 3 : m < 3 ? 2 : m < 5 ? (a < 1 ? 1 : b < 1 ? 1 : null) : a === 6.5 && b === 6.5 ? PEGAS(0) : a > 8 && b > 8 ? 2 : a > 7 && b > 7 ? 1 : m < 6 && (a < 1 || b < 1) ? 1 : 0; }),
    arena("Seluncuran", 6, (u, v, a, b) => a > 8 ? (b < 1 ? PEGAS(0) : 0) : b < 2 ? 2 : b < 4 ? (a < 1 ? 1 : ES(1)) : b < 8 ? (a < 1 ? 1 : ES(0)) : 0),
    arena("Angin Topan", 4, (u, v, a, b) => { const r = Math.hypot(u, v), k = Math.atan2(v, u)/Math.PI*2+r*.22, l = ((k%2)+2)%2; return r < 2.3 ? 2 : r < 3.6 ? 1 : b > 9 ? 0 : a === 8.5 && b === 6.5 ? PEGAS(0) : l < 1.1 ? (l < .5 && r > 5 ? 1 : 0) : r > 6 && r < 7.6 ? 0 : null; })
  ];

  /* ===== CAT ===== */
  const WARNA = { LAMA:50, PETA:DUNIA.ARENA.map((_, i) => i), MENANG:3 };
  WARNA.kemas = c => { let s = ""; for (let i = 0; i < c.length; i += 3) s += String.fromCharCode(48+c[i]+(c[i+1] || 0)*3+(c[i+2] || 0)*9); return s; };
  WARNA.buka = (s, n) => { const c = new Uint8Array(n); for (let i = 0; i < s.length; i++) { const v = s.charCodeAt(i)-48; c[i*3] = v%3; c[i*3+1] = (v/3|0)%3; c[i*3+2] = v/9|0; } return c; };
  const RAJA = { LAMA:25, MENANG:2 };

  /* ===== SATU TALI =====
     . jurang, angka = tinggi, S mulai, C titik simpan, F garis akhir, o bintang (tinggi 0), q bintang (tinggi 1), r bintang (tinggi 2)
     p pegas, i es, x/y tombol injak, X/Y jembatan yang muncul kalau tombolnya diinjak
     pf papan jalan [x0,y0,x1,y1,lebar,dalam,detik,tinggi], pl palu ayun [x,y,ayun,detik], pt palu putar [x,y,panjang,putaran/detik] */
  const TALI = { PANJANG:27, LAJU:21, LOMPAT:23.5, PUNDAK:4.6, SABAR:8, LEVEL:[] }, huruf = h => h === "." || h === "X" || h === "Y" ? null : /\d/.test(h) ? +h : h === "p" ? PEGAS(0) : h === "i" ? ES(0) : h === "q" ? 1 : h === "r" ? 2 : 0;
  const lv = (n, tema, m, x = {}) => { const g = m.trim().split(/\s+/), L = g[0].length, T = g.length, P = petaBaru(n, L, T, (a, b) => huruf(g[b][a])); Object.assign(P, { tema, g:g.join(""), pf:[], pl:[], pt:[], bt:[], cp:[], tb:{ x:[], y:[] }, jb:{ X:[], Y:[] } }, x); [...P.g].forEach((h, i) => { const X = i%L*5+2.5, Y = (i/L|0)*5+2.5; if ("oqr".includes(h)) P.bt.push([X, Y, P.h[i]]); if (P.tb[h]) P.tb[h].push(i); if (P.jb[h]) P.jb[h].push(i); if (h === "S") P.cp0 = P.cp0 || Y+2.5; if (h === "C" && !P.cp.includes(Y)) P.cp.push(Y); }); P.cp = [P.cp0, ...P.cp.sort((a, b) => b-a)]; TALI.LEVEL.push(P); };
  lv("Kenalan Dulu", 0, `
    ...FFFFFF... ...FFFFFF... ...000000... ....0000.... ............ ............ ....0000.... .o..0000..o. .0..1111..0. ....1111....
    ...000000... ..CCCCCCCC.. ..00000000.. ............ ............ ...00..00... ...00..00... ............ ............ ..00000000..
    ..00000000.. ....0o00.... ....0000.... ..00000000.. ..SSSSSSSS.. ..SSSSSSSS..`);
  lv("Naik Pundak", 0, `
    ..FFFFFFFF.. ..FFFFFFFF.. ..00000000.. ..22222222.. ..22r22222.. ..22222222.. ..00000000.. ..CCCCCCCC.. ..00000000.. ............
    ............ ...000000... ...000000... ...222222... ...2222r2... ...000000... ..o000000... ...000000... ..CCCCCCCC.. ..00000000..
    ..33333333.. ..22222222.. ..22222222.. ..00000000.. ..00000000.. ..SSSSSSSS.. ..SSSSSSSS..`);
  lv("Papan Jalan", 1, `
    ..FFFFFFFF.. ..FFFFFFFF.. ....0000.... ............ ............ ............ ............ ............ ....0000.... ..o.0000....
    ....0000.... ............ ............ ............ ............ ............ ............ ..CCCCCCCC.. ..00000000.. ............
    ............ ............ ............ ............ .o........o. ............ ....0000.... ....0000.... ..SSSSSSSS.. ..SSSSSSSS..`,
    { pf:[[30,122,30,102,15,8,6,0],[14,68,46,68,16,10,7,0],[22,30,22,20,10,8,5,0],[38,20,38,30,10,8,5,0]] });
  lv("Awas Palu", 2, `
    ..FFFFFFFF.. ..FFFFFFFF.. ....0000.... ....0000.... ....0000.... ....0000.... .o..0000.... .0000000.... ....0000.... ..CCCCCCCC..
    ..00000000.. ............ ............ .....00..... .....00..... .....00..... ..o..00..... .....00..... .....00..... .....00.....
    ............ ............ ..CCCCCCCC.. ..00000000.. ....0000.... ....0000.... ....0000.o.. ....000000.. ....0000.... ....0000....
    ..SSSSSSSS.. ..SSSSSSSS..`,
    { pl:[[30,137,17,3.2],[30,122,17,2.8],[30,90,18,3],[30,75,18,2.7],[30,32,17,2.4],[30,17,17,2.2]] });
  lv("Dua Tombol", 3, `
    ..FFFFFFFF.. ..FFFFFFFF.. ..00000000.. ..0000y000.. ...XX..YY... ...XX..YY... ...XXo.YY... ...XX..YY... ..000x0000.. ..00000000..
    ..CCCCCCCC.. ..00000000.. ............ ............ ..o000000... ..00000000.. ..00000y00.. ...XX..YY... ...XX..YY... ...XX..YY...
    ...XX..YY... ..00x00000.. ..00000000.. ..CCCCCCCC.. ..00000000.. ......XX.... ......XX.... ......XX.... ......XX.... ..000x0000o.
    ..00000000.. ..SSSSSSSS.. ..SSSSSSSS..`, { tahan:1 });
  lv("Licin Banget", 4, `
    ..FFFFFFFF.. ..FFFFFFFF.. ..00000000.. ............ ............ ...iiiiii... ..iiiiiiii.. .iiiiiiiiii. oiiiiiiiiii. .iiiiiiiiii.
    ..iiiiiiii.. ...iiiiii... ............ ............ ..CCCCCCCC.. ..00000000.. ....iiii.... ....iiii.... ....iiii.... ....iiiiiio.
    ....iiii.... ............ ............ ...iiiiii... ..iiiiiiii.. ..iiiiiiii.. ..iiiiiiiio. ...iiiiii... ............ ............
    ..00000000.. ..SSSSSSSS.. ..SSSSSSSS..`, { pt:[[30,42,21,.17],[30,127,17,-.17]], pl:[[30,90,17,2.8]] });
  lv("Menara Miring", 5, `
    ..FFFFFFFF.. ..FFFFFFFF.. ..00000000.. ............ ..66666666.. ..66666666.. ..44444444.. ..44444444.. ............ ............
    ..44444444.. ..44444444.. ..22222222.. ..2r222222.. ..CCCCCCCC.. ..00000000.. ............ ...333333... ...333333... ...111111...
    .q.111111.q. ............ ............ ..22222222.. ..22222222.. ....pppp.... ..00000000.. ..CCCCCCCC.. ..00000000.. ..44444444..
    ..44444444.. ..22222222.. ..22222222.. ..00000000.. ..SSSSSSSS.. ..SSSSSSSS..`);
  lv("Ujian Akhir", 6, `
    ..FFFFFFFF.. ..FFFFFFFF.. ..00000000.. ..22222222.. ..22222222.. ..0000000o.. ..CCCCCCCC.. ..0000y000.. ...XX..YY... ...XX..YY...
    ...XX..YY... ...XX..YY... ..00x00000.. ..00000000.. ..CCCCCCCC.. ....0000.... ............ ............ ............ ............
    ............ ............ ....0000.... .o..0000.... ..CCCCCCCC.. ...iiiiii... ..iiiiiiii.. ..iiiiiiii.. ..iiiiiiii.. ...iiiiii...
    ............ ............ ..00000000.. ..CCCCCCCC.. ....0000.... ....0000.... ....0000.o.. ....000000.. ....0000.... ..00000000..
    ..22222222.. ..22222222.. ..00000000.. ..SSSSSSSS.. ..SSSSSSSS..`,
    { tahan:1, pf:[[14,95,46,95,16,10,6,0]], pt:[[30,137,18,.2]], pl:[[30,187,17,2.6],[30,172,17,2.3]] });
  lv("Feri Malam", 3, `
    ..FFFFFFFF.. ..FFFFFFFF.. ..00000000.. ............ ............ ............ ............ ............ ............ ..0000000o..
    ..CCCCCCCC.. ..00000000.. ....0000.... ....0000.... ....0000o... ....0000.... ....0000.... ....0000.... ..00000000.. ..CCCCCCCC..
    ..00000000.. ............ ............ ............ ............ ............ ............ ..o0000000.. ..00000000.. ..SSSSSSSS..
    ..SSSSSSSS..`,
    { pf:[[30,132,30,112,15,8,6,0],[20,42,40,22,15,9,7,0]], pl:[[30,82,17,2.9],[30,67,17,2.5]] });
  lv("Pabrik Tombol", 4, `
    ..FFFFFFFF.. ..FFFFFFFF.. ..00000000.. ..22222222.. ..2222r222.. ..00000000.. ..CCCCCCCC.. ..00000000.. ............ ............
    ..00000000.. ..00y00000.. ...YY..XX... ...YY..XX... ...YYo.XX... ...YY..XX... ..00000x00.. ..00000000.. ..CCCCCCCC.. ..00000000..
    ....0000.... ....0000.... ....0000.... ....0000o... ....0000.... ..00000000.. ..SSSSSSSS.. ..SSSSSSSS..`,
    { tahan:1, pl:[[30,112,17,2.6]] });
  lv("Komidi Putar", 1, `
    ..FFFFFFFF.. ..FFFFFFFF.. ..00000000.. ............ ............ ...iiiiii... ..iiiiiiii.. .oiiiiiiii.. ..iiiiiiii.. ...iiiiii...
    ............ ............ ..00000000.. ..CCCCCCCC.. ..00000000.. ..22222222.. ..22222r22.. ....pppp.... ..00000000.. ..CCCCCCCC..
    ..00000000.. ............ ............ ...000000... ..o000000... ............ ............ ..00000000.. ..SSSSSSSS.. ..SSSSSSSS..`,
    { pt:[[30,37,17,.19]] });
  lv("Puncak Dunia", 6, `
    ..FFFFFFFF.. ..FFFFFFFF.. ..00000000.. ..44444444.. ..44444444.. ..22222222.. ..22222222.. ..00000000.. ..CCCCCCCC.. ..00000000..
    ............ ............ ............ ............ ............ ............ ..0000000o.. ..00000000.. ..CCCCCCCC.. ..00000000..
    ............ ............ ..00000000.. ..00y00000.. ...YY..XX... ...YY..XX... ...YYo.XX... ...YY..XX... ..00000x00.. ..00000000..
    ..CCCCCCCC.. ..00000000.. ............ ............ ...iiiiii... ..iiiiiiii.. ..iiiiiiii.. ..iiiiiiii.. ...iiiiii... ............
    ............ ..00000000.. ..CCCCCCCC.. ..00000000.. ....0000.... ....0000.... ....0000.... ..o.0000.... ....0000.... ..00000000..
    ..22222222.. ..22222222.. ..00000000.. ..SSSSSSSS.. ..SSSSSSSS..`,
    { tahan:1, pf:[[40,77,20,57,15,9,6.5,0]], pt:[[30,182,17,.2]], pl:[[30,237,17,3],[30,222,17,2.7]] });
  // benda bergerak pada detik t. Papan: naik turun halus, balik lagi
  TALI.papan = (P, t) => P.pf.map(([a, b, c, d, l, s, w, h]) => { const k = .5-.5*Math.cos(t*6.2832/w), v = .5*Math.sin(t*6.2832/w)*6.2832/w; return { x:a+(c-a)*k, y:b+(d-b)*k, vx:(c-a)*v, vy:(d-b)*v, l:l/2, s:s/2, z:h*U }; });
  TALI.palu = (P, t) => P.pl.map(([x, y, a, w], i) => ({ x:x+Math.sin(t*6.2832/w+i)*a, y, v:Math.cos(t*6.2832/w+i) }));
  TALI.putar = (P, t) => P.pt.map(([x, y, r, v]) => ({ x, y, r, a:t*v*6.2832, v }));
  // ketinggian benda bergerak dan jembatan. bit 1 = tombol x, bit 2 = tombol y
  TALI.tambah = (P, F, bit, kawan) => (x, y, b) => { let h = KOSONG; for (const p of F) if (Math.abs(x-p.x) < p.l && Math.abs(y-p.y) < p.s) h = Math.max(h, p.z); const n = DUNIA.petak(P, x, y), g = n < 0 ? "." : P.g[n]; if (g === "X" && bit&1 || g === "Y" && bit&2) h = Math.max(h, 0); if (kawan && kawan !== b && Math.hypot(x-kawan.x, y-kawan.y) < 2.5 && kawan.z+TALI.PUNDAK <= b.z+.75) h = Math.max(h, kawan.z+TALI.PUNDAK); return h; };
  const API = { DUNIA, WARNA, RAJA, TALI }; if (typeof module !== "undefined") module.exports = API; else Object.assign(luar, API);
})(typeof window === "undefined" ? globalThis : window);
