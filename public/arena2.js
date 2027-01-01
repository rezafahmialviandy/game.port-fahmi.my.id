// Lintasan, lapangan, pulau, dan dapur. Dipakai server (wasit) dan halaman (gambar + gerak langsung).
(function (luar) {
  const jp = (v, a, b) => Math.max(a, Math.min(b, v)), sls = (a, b) => Math.atan2(Math.sin(a-b), Math.cos(a-b));
  /* ===== BALAP: garis tengah lintasan [x, y, tinggi] lalu dicacah tiap 2 satuan ===== */
  const delapan = Array.from({length:22}, (_, i) => { const t = (i+4)/22*6.2832, d = Math.min(t, 6.2832-t); return [180+140*Math.sin(t), 125+88*Math.sin(2*t), 15*Math.exp(-d*d*4.5)]; });
  const lingkar = (n, f) => Array.from({length:n}, (_, i) => f(i/n*6.2832)), siput = lingkar(26, t => { const r = 78+142*Math.cos(t), d = Math.abs(t-4.13); return [120+r*Math.cos(t), 130+r*Math.sin(t), 16*Math.exp(-d*d*4)]; });
  const BALAP = { L:10, TEPI:15, LAJU:46, PUTARAN:3, JALUR:[
    { n:"Pantai Pagi", p:[[40,125,0],[45,65,0],[95,32,2],[150,48,7],[192,92,11],[245,75,7],[292,42,2],[338,88,0],[322,158,0],[258,186,3],[205,160,8],[152,192,4],[98,222,0],[52,186,0]], kotak:[.14,.4,.63,.86], panah:[[.08,-4],[.3,4],[.55,0],[.78,-4]], lompat:[.235] },
    { n:"Jembatan Senja", jembatan:1, p:delapan, kotak:[.1,.33,.58,.82], panah:[[.04,0],[.27,-5],[.5,4],[.73,5]], lompat:[.42,.9] },
    { n:"Kota Malam", p:[[150,38,3],[205,28,6],[262,40,3],[318,34,0],[345,85,0],[300,122,2],[240,104,6],[185,122,8],[178,172,5],[228,196,2],[292,184,0],[340,218,0],[310,268,0],[240,262,4],[172,250,7],[102,262,3],[48,225,0],[58,168,0],[72,118,0],[52,72,0],[92,36,0]], kotak:[.12,.36,.6,.84], panah:[[.05,0],[.24,4],[.47,-4],[.7,0],[.94,4]], lompat:[.76] },
    { n:"Gunung Salju", tema:3, p:lingkar(20, t => { const r = 1+.16*Math.sin(2*t+.6)+.13*Math.cos(3*t); return [190+158*r*Math.cos(t), 135+98*r*Math.sin(t), 13-13*Math.cos(t)]; }), kotak:[.15,.38,.62,.86], panah:[[.07,4],[.3,-4],[.5,0],[.8,5]], lompat:[.68] },
    { n:"Ngarai Gurun", tema:4, jembatan:1, p:siput, kotak:[.12,.34,.55,.8], panah:[[.06,0],[.25,-5],[.72,0],[.9,4]], lompat:[.2] },
    { n:"Negeri Permen", tema:5, p:lingkar(24, t => { const r = 1+.24*Math.cos(3*t); return [185+142*r*Math.cos(t), 140+118*r*Math.sin(t), 4+4*Math.sin(4*t)]; }), kotak:[.1,.3,.55,.78], panah:[[.05,-4],[.22,4],[.42,0],[.66,-5],[.88,4]], lompat:[.36,.7] },
    { n:"Pasar Malam", tm:2, p:lingkar(26, t => { const r = 1+.2*Math.cos(2*t)-.15*Math.sin(3*t); return [190+150*r*Math.cos(t), 140+112*r*Math.sin(t), 5+5*Math.cos(2*t)]; }), kotak:[.12,.37,.6,.85], panah:[[.06,4],[.28,-4],[.5,0],[.74,4]], lompat:[.44] },
    { n:"Puncak Beku", tm:3, jembatan:1, p:Array.from({length:22}, (_, i) => { const t = (i+4)/22*6.2832, d = Math.min(t, 6.2832-t); return [185+92*Math.sin(2*t), 135+138*Math.sin(t), 15*Math.exp(-d*d*4.5)]; }), kotak:[.1,.34,.6,.84], panah:[[.05,0],[.28,4],[.52,-4],[.75,0]], lompat:[.42] },
    { n:"Kebut Gurun", tm:4, p:lingkar(28, t => { const r = 1+.17*Math.cos(4*t+.5); return [190+172*r*Math.cos(t), 140+112*r*Math.sin(t), 6-6*Math.cos(3*t)]; }), kotak:[.13,.38,.64,.88], panah:[[.07,-4],[.3,4],[.55,0],[.8,-5]], lompat:[.2,.71] }
  ] };
  for (const J of BALAP.JALUR) {                  // Catmull-Rom tertutup, jarak rata
    const n = J.p.length, H = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1,0,1,2].map(k => J.p[(i+k+n)%n]); for (let q = 0; q < 40; q++) { const t = q/40; H.push([0,1,2].map(k => .5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t))); } }
    const S = [0]; for (let i = 1; i <= H.length; i++) S.push(S[i-1]+Math.hypot(H[i%H.length][0]-H[i-1][0], H[i%H.length][1]-H[i-1][1])); const N = J.N = Math.round(S[S.length-1]/2); J.t = []; let k = 0;
    for (let i = 0; i < N; i++) { const s = S[S.length-1]*i/N; while (S[k+1] <= s) k++; const f = (s-S[k])/(S[k+1]-S[k]), a = H[k], b = H[(k+1)%H.length]; J.t.push([0,1,2].map(q => a[q]+(b[q]-a[q])*f)); }
    J.t.forEach((p, i) => { const a = J.t[(i-1+N)%N], b = J.t[(i+1)%N], j = Math.hypot(b[0]-a[0], b[1]-a[1]); p.push((b[0]-a[0])/j, (b[1]-a[1])/j); });
    J.kt = J.kotak.flatMap(f => [-6.6,-2.2,2.2,6.6].map(l => [Math.round(f*N), l])); J.pn = J.panah.map(([f, l]) => [Math.round(f*N), l]); J.lp = J.lompat.map(f => Math.round(f*N));
  }
  BALAP.titik = (J, i, l = 0) => { const p = J.t[((Math.floor(i)%J.N)+J.N)%J.N], q = J.t[((Math.floor(i)+1)%J.N+J.N)%J.N], f = i-Math.floor(i); return { x:p[0]+(q[0]-p[0])*f-p[4]*l, y:p[1]+(q[1]-p[1])*f+p[3]*l, h:p[2]+(q[2]-p[2])*f, a:Math.atan2(p[4], p[3]) }; };
  // c = { x, y, a hadap, g arah gerak, v laju, i cacahan terdekat, p jarak tempuh, l geser dari tengah, z, vz, tb turbo, dr drift, ps pusing }
  BALAP.maju = function (c, m, dt, J, k = 1) {
    const N = J.N; c.ps = Math.max(0, c.ps-dt); c.tb = Math.max(0, c.tb-dt); const udara = c.z > .05, bl = c.ps > 0 ? 0 : jp(m.x || 0, -1, 1), dr = !!m.d && c.ps <= 0 && c.v > 18;
    if (dr && Math.abs(bl) > .25 && !udara) c.dr += dt; else if (!dr) { if (c.dr > .55 && c.ps <= 0) c.tb = Math.max(c.tb, c.dr > 1.3 ? 1.5 : .75); c.dr = 0; }
    const luar1 = Math.abs(c.l) > BALAP.L+1, puncak = BALAP.LAJU*k*(c.tb > 0 ? 1.42 : 1)*(luar1 && !udara && c.tb <= 0 ? .52 : 1)*(c.ps > 0 ? .12 : 1)*(dr ? .93 : 1);
    c.v += (puncak-c.v)*Math.min(1, dt*(c.ps > 0 ? 4 : c.v > puncak ? 1.8 : c.tb > 0 ? 3 : .95)); c.a += bl*(dr ? 2.75 : 1.95)*Math.min(1, c.v/20)*(udara ? .35 : 1)*dt; c.g += sls(c.a, c.g)*Math.min(1, dt*(udara ? .6 : dr ? 3.1 : 8));
    c.x += Math.cos(c.g)*c.v*dt; c.y += Math.sin(c.g)*c.v*dt;
    if (c.z > 0 || c.vz > 0) { c.vz -= 46*dt; c.z += c.vz*dt; if (c.z <= 0) { c.z = 0; c.vz = 0; c.turun = 1; } }
    let b = 0, jb = 1e9; for (let q = -5; q <= 9; q++) { const p = J.t[(c.i+q+N)%N], j = (p[0]-c.x)**2+(p[1]-c.y)**2; if (j < jb) { jb = j; b = q; } } c.i = (c.i+b+N)%N; c.p += b; const p = J.t[c.i]; c.l = (c.x-p[0])*-p[4]+(c.y-p[1])*p[3];
    if (Math.abs(c.l) > BALAP.TEPI) { const s = Math.sign(c.l), u = c.l-s*BALAP.TEPI; c.x += p[4]*u; c.y -= p[3]*u; c.l = s*BALAP.TEPI; const h = Math.atan2(p[4], p[3]), d = sls(c.g, h); if (d*s > 0) { c.g = h-s*.06; c.a += sls(h, c.a)*Math.min(1, dt*5); if (Math.abs(d) > .3 && c.v > 26) { c.v *= .72; c.bentur = 1; } else c.v *= 1-dt*.8; } }
    return c;
  };
  BALAP.tinggi = (J, c) => { const p = J.t[c.i], q = J.t[(c.i+1)%J.N], f = jp(((c.x-p[0])*p[3]+(c.y-p[1])*p[4])/2, 0, 1); return p[2]+(q[2]-p[2])*f; };

  /* ===== BOLA: 100x110, tim 0 menyerang ke atas (y kecil), tim 1 ke bawah ===== */
  const BOLA = { ATAS:7, BAWAH:103, KIRI:5, KANAN:95, LAJU:27, GAWANG:[14,20], MOD:["","Bola raksasa","Lapangan es","Dua bola","Gawang lebar","Gravitasi bulan","Pinball","Badai angin"], BEMPER:[[27,38],[73,38],[27,72],[73,72]] };
  BOLA.gw = mod => BOLA.GAWANG[mod === 4 ? 1 : 0];

  /* ===== PULAU: petak segi enam ===== */
  const PULAU = { S:6.2, X:50, Y:55, R:2.7, LAJU:23, PETAK:[], MOD:["Lantai rapuh","Palu putar","Hujan meteor","Angin kencang","Ombak besar","Bola guling"] };
  for (let q = -4; q <= 4; q++) for (let r = Math.max(-4, -q-4); r <= Math.min(4, -q+4); r++) PULAU.PETAK.push({ q, r, c:Math.max(Math.abs(q), Math.abs(r), Math.abs(q+r)), x:50+PULAU.S*Math.sqrt(3)*(q+r/2), y:55+PULAU.S*1.5*r });
  PULAU.di = (x, y) => { let b = -1, j = PULAU.S*PULAU.S*1.02; PULAU.PETAK.forEach((p, n) => { const d = (p.x-x)**2+(p.y-y)**2; if (d < j) { j = d; b = n; } }); return b; };
  // bentuk pulau. ada = petak yang dipakai, pegas = memantulkan, licin = susah berhenti
  const sumbu = p => p.q === 0 || p.r === 0 || p.q+p.r === 0, u = p => p.q+p.r/2;
  PULAU.PETA = [
    { n:"Pulau Bulat", ada:() => true },
    { n:"Donat", ada:p => p.c > 1 },
    { n:"Roda Raksasa", ada:p => p.c === 4 || p.c < 2 || sumbu(p) },
    { n:"Dua Pulau", ada:p => Math.abs(u(p)) > 1 || p.r === 0 || Math.abs(p.r) === 3 },
    { n:"Pulau Keju", ada:p => p.c === 4 || p.c === 0 || ((p.q-p.r)%3+3)%3 !== 0 },
    { n:"Kupu-kupu", ada:p => Math.abs(p.r) <= Math.abs(u(p))+1 },
    { n:"Trampolin", ada:() => true, pegas:p => p.c === 2 && sumbu(p) || p.c === 4 && Math.abs(p.r) === 4 && u(p) === 0 },
    { n:"Kolam Beku", ada:() => true, licin:p => p.c < 3 },
    { n:"Bintang Laut", ada:p => p.c < 3 || sumbu(p) },
    { n:"Bulan Sabit", ada:p => Math.hypot(u(p), (p.r+2)*.87) > 2.1 },
    { n:"Dua Danau", ada:p => Math.hypot(Math.abs(u(p))-2, p.r*.87) > 1.05 },
    { n:"Obat Nyamuk", ada:p => p.c%2 === 0 || (p.c === 3 ? p.r === 0 : p.q === 0) },
    { n:"Jam Pasir", ada:p => Math.abs(u(p)) <= Math.abs(p.r)*.75+1.5 },
    { n:"Pesta Trampolin", ada:p => p.c > 0, pegas:p => p.c > 1 && ((p.q-p.r)%3+3)%3 === 0 && p.c !== 4 },
    { n:"Zebra Es", ada:() => true, licin:p => p.r%2 !== 0 },
    { n:"Tiga Pulau", ada:p => [[0,-2.5],[-2.6,1.6],[2.6,1.6]].some(([x, y]) => Math.hypot(u(p)-x, p.r*.87-y) < 1.6) || p.c < 2 }
  ];
  for (const P of PULAU.PETA) { P.a = PULAU.PETAK.map(p => P.ada(p)); P.j = PULAU.PETAK.map(p => P.pegas && P.pegas(p) ? 1 : P.licin && P.licin(p) ? 2 : 0); P.mulai = [-1,1].map(k => { const n = PULAU.PETAK.map((p, n) => n).filter(n => P.a[n] && !P.j[n]).sort((a, b) => Math.hypot(PULAU.PETAK[a].x-50-k*27, PULAU.PETAK[a].y-55)-Math.hypot(PULAU.PETAK[b].x-50-k*27, PULAU.PETAK[b].y-55))[0]; return [PULAU.PETAK[n].x, PULAU.PETAK[n].y]; }); }
  // b = { x, y, z, vx, vy, vz, a, ds sisa seruduk, st pusing }; ada(n) = petak n masih bisa diinjak
  PULAU.maju = function (b, m, dt, ada, licin = 0, ax = 0, ay = 0, P) {
    const n = PULAU.di(b.x, b.y), pijak = n >= 0 && ada(n), tanah = b.z <= 0 && b.z > -1.2 && pijak; b.st = Math.max(0, b.st-dt); b.ds = Math.max(0, b.ds-dt);
    if (tanah && P && P.j[n] === 2) licin = 1; if (tanah && b.vz <= 0 && P && P.j[n] === 1 && !(b.st > 0)) { b.z = .05; b.vz = 31; b.pantul = 1; }
    if (tanah && b.vz <= 0) { b.z = 0; b.vz = 0; } else { b.vz -= 62*dt; const z = b.z; b.z += b.vz*dt; if (z > 0 && b.z <= 0 && pijak) { b.z = 0; b.vz = 0; b.turun = 1; } }
    const x = b.st > 0 || b.z < -1.2 ? 0 : m.x || 0, y = b.st > 0 || b.z < -1.2 ? 0 : m.y || 0, k = b.st > 0 ? 1.6 : b.ds > 0 ? 1.5 : b.z > 0 ? 3.2 : licin ? 1.9 : 8.5; b.vx += (x*PULAU.LAJU+ax-b.vx)*Math.min(1, dt*k); b.vy += (y*PULAU.LAJU+ay-b.vy)*Math.min(1, dt*k); b.x += b.vx*dt; b.y += b.vy*dt; if ((x || y) && b.ds <= 0) b.a = Math.atan2(y, x); b.tanah = b.z === 0 && pijak; return b;
  };

  /* ===== DAPUR: petak 10x10. Huruf = bahan (T S D R), C talenan, K kompor, P piring, X loket, B tong, # meja ===== */
  const RESEP = { salad:["S1","T1"], sup:["T2","T2"], burger:["D2","R0","S1"], steik:["D2","T1"], roti:["R0","S1","T1"], komplit:["D2","R0","S1","T1"] };
  const DAPUR = { NAMA:{ salad:"Salad", sup:"Sup tomat", burger:"Burger", steik:"Steik tomat", roti:"Roti isi", komplit:"Burger komplit" }, RESEP, POTONG:1.35, MASAK:6, GOSONG:8, LAJU:25, HARI:[
    { n:"Warung baru", w:100, target:70, menu:["salad"], m:["##T##S##P#","#........#","C........X","#........X","C..####..#","#..####..#","#........#","#..1..2..B","#........#","#........#","##########"] },
    { n:"Ada kompor", w:110, target:95, menu:["salad","sup"], m:["#T##S###P#","#........#","C........X","C........X","#..####..#","#..####..#","#........#","K..1..2..B","K........#","#........#","##########"] },
    { n:"Dapur kebelah", w:120, target:85, menu:["salad","steik"], m:["#T#S##KK##","#...#....#","#...#....P","D...#....#","#...#....#","C...#....X","C...#....X","#.1.#..2.#","B...#....#","#...#....B","##########"] },
    { n:"Tikus nakal", w:120, target:105, menu:["burger","salad"], tikus:1, m:["#T##S##R##","#........#","C...##...X","C...##...X","#........#","#..#..#..#","D..#..#..P","#..1..2..#","K...##...B","K...##...#","##########"] },
    { n:"Lantai licin", w:130, target:90, menu:["roti","sup","burger"], licin:1, m:["##T##S##R#","#........#","C........P","C..#..#..#","#........X","D..#..#..X","#........#","#..1..2..#","K..#..#..B","K........#","##########"] },
    { n:"Malam minggu", w:140, target:115, menu:["komplit","burger","steik","salad"], tikus:1, m:["#T#S###R##","#...#....#","C...#....P","C...#....#","#........X","D........X","#...#....#","#.1.#..2.#","K...#....B","K...#....#","##########"] },
    { n:"Lorong sempit", w:145, target:95, menu:["burger","roti","salad"], m:["#T#S##R#D#","#........#","C........C","####..####","P........X","#........X","##..##..##","K..#..#..B","K..1..2..B","#........#","##########"] },
    { n:"Gerobak es", w:145, target:95, menu:["sup","steik","burger"], licin:1, tikus:1, m:["##T##DS#R#","#........#","#..C##C..#","P..####..X","P..####..X","#..K##K..#","#........#","#........#","B..1..2..#","#........#","##########"] },
    { n:"Pesta tahun baru", w:160, target:120, menu:["komplit","steik","burger","sup","roti"], tikus:1, m:["#T#S##R#P#","#...#....#","D...#....X","D...#....X","#...C....#","#...C....K","#...#....K","#.1.#..2.#","C...#....#","#...#....B","##########"] }
  ] };
  for (const H of DAPUR.HARI) { H.k = []; H.mulai = []; H.g = H.m.join(""); [...H.g].forEach((h, i) => { const x = i%10*10, y = (i/10|0)*10; if (h === "1" || h === "2") H.mulai[h-1] = [x+5, y+5]; else if (h !== ".") H.k.push([x, y, 10, 10]); }); }
  // petak yang sedang dihadapi: titik di depan badan, condong ke tempat yang berguna
  DAPUR.sasar = (H, x, y, a) => { let b = -1, jb = 8.6; const u = x+Math.cos(a)*5.5, v = y+Math.sin(a)*5.5; for (const [p, q] of H.k) { const i = q+p/10, dx = Math.max(p-u, 0, u-p-10), dy = Math.max(q-v, 0, v-q-10), t = Math.hypot(p+5-x, q+5-y); if (t > 12.4) continue; const j = Math.hypot(dx, dy)+Math.hypot(p+5-u, q+5-v)*.55; if (j < jb) { jb = j; b = i; } } return b; };
  const API = { BALAP, BOLA, PULAU, DAPUR }; if (typeof module !== "undefined") module.exports = API; else Object.assign(luar, API);
})(typeof window === "undefined" ? globalThis : window);
