// Ukuran, peta, dan hitungan gerak game aksi. Dipakai server (wasit) dan halaman (gambar).
const ARENA = { L:100, T:110, BADAN:3.2, LAJU:25 };
// t tembok [x,y,lebar,tinggi], k peti yang bisa hancur (6x6). Setengah peta saja, sisanya diputar 180 derajat.
ARENA.TANK = [
  { t:[[22,30,6,24],[44,18,12,5],[0,52,14,6]], k:[[34,40],[40,40],[62,28],[8,34]] },
  { t:[[18,24,26,5],[70,34,5,20],[40,52,10,6]], k:[[18,40],[24,40],[52,30],[84,24]] },
  { t:[[30,20,5,22],[65,20,5,22],[12,52,20,6]], k:[[47,26],[47,32],[8,30],[86,30]] },
  { t:[[14,34,14,14],[58,22,5,18],[44,48,6,7]], k:[[36,24],[36,30],[78,38],[84,38]] },
  { tema:1, t:[[14,20,24,4],[62,20,24,4],[14,34,4,14],[46,38,8,8]], k:[[30,31],[66,33],[80,45]] },
  { tema:2, t:[[20,22,7,7],[46.5,26,7,7],[73,22,7,7],[33,40,7,7],[60,40,7,7]], k:[[8,38],[86,38]] },
  { tema:3, t:[[12,22,16,10],[42,20,16,6],[72,22,16,10],[26,44,16,6]], k:[[60,36],[66,36],[34,31]] },
  { tema:1, t:[[46,28,8,5],[0,40,12,4],[78,46,10,6]], k:[[20,26],[26,26],[32,26],[62,26],[68,26],[74,26],[34,44],[56,44]] },
  { tema:2, t:[[24,20,6,14],[70,20,6,14],[10,44,24,5],[46,38,8,8]], k:[[44,24],[50,24],[80,44],[86,44]] },
  { tema:3, t:[[16,30,20,4],[32,18,4,12],[64,30,20,4],[64,18,4,12],[0,46,14,4]], k:[[47,34],[47,40],[22,42],[72,42]] },
  { t:[[10,18,8,8],[30,30,8,8],[50,42,8,8],[70,22,8,8],[88,34,8,8]], k:[[20,44],[52,26],[70,44]] },
  { tema:1, t:[[40,22,20,4],[22,26,4,20],[74,26,4,20]], k:[[32,40],[38,40],[56,40],[62,40],[8,30],[86,30]] },
  { tema:3, t:[[46,20,8,16],[14,26,18,5],[68,26,18,5],[30,46,5,9]], k:[[8,44],[14,44],[62,44],[86,40]] }
].map(p => ({ tema:p.tema || 0, t:[...p.t, ...p.t.map(([x, y, l, t]) => [100-x-l, 110-y-t, l, t])], k:[...p.k, ...p.k.map(([x, y]) => [94-x, 104-y])] }));
ARENA.ZOMBI = [[24,30,9,9],[67,30,9,9],[24,71,9,9],[67,71,9,9],[46,51,8,8]];
// Serbuan Zombi pindah tempat tiap beberapa gelombang
ARENA.ZOMBIS = [
  { n:"Taman", k:ARENA.ZOMBI },
  { n:"Kota sepi", k:[[14,24,20,8],[66,24,20,8],[14,78,20,8],[66,78,20,8],[30,44,6,22],[64,44,6,22]] },
  { n:"Kuburan", k:[[18,20,7,7],[46.5,18,7,7],[75,20,7,7],[14,51,7,7],[36,38,7,7],[57,38,7,7],[79,51,7,7],[36,76,7,7],[57,76,7,7],[18,86,7,7],[75,86,7,7]] },
  { n:"Sarang bos", k:[[10,14,12,12],[78,14,12,12],[10,84,12,12],[78,84,12,12]] }
];
ARENA.zombi = gel => ARENA.ZOMBIS[gel >= 10 ? 3 : Math.floor((gel-1)/3)];
ARENA.JEJAK = [[], [[45,50,10,10]], [[12,14,12,12],[76,14,12,12],[12,84,12,12],[76,84,12,12]], [[46,12,8,14],[46,84,8,14],[8,52,10,6],[82,52,10,6]], [[44,49,12,12],[8,8,10,10],[82,8,10,10],[8,92,10,10],[82,92,10,10]], [[11,24,8,18],[81,24,8,18],[11,68,8,18],[81,68,8,18]], [[28,17,44,5],[28,88,44,5]], [[46,8,8,15],[46,87,8,15],[6,51,18,8],[76,51,18,8],[47,52,6,6]], [[16,18,8,8],[46,18,8,8],[76,18,8,8],[16,51,8,8],[76,51,8,8],[16,84,8,8],[46,84,8,8],[76,84,8,8]]];
ARENA.geser = function(o, vx, vy, dt, r, kotak) {               // bulatan melawan kotak
  o.x = Math.max(r, Math.min(ARENA.L-r, o.x+vx*dt)); o.y = Math.max(r, Math.min(ARENA.T-r, o.y+vy*dt));
  for (const [x, y, l, t] of kotak) {
    const px = Math.max(x, Math.min(o.x, x+l)), py = Math.max(y, Math.min(o.y, y+t)), dx = o.x-px, dy = o.y-py, j = Math.hypot(dx, dy); if (j >= r) continue;
    if (j > 0) { o.x = px+dx/j*r; o.y = py+dy/j*r; } else { const s = [o.x-x, x+l-o.x, o.y-y, y+t-o.y], m = s.indexOf(Math.min(...s)); if (m === 0) o.x = x-r; if (m === 1) o.x = x+l+r; if (m === 2) o.y = y-r; if (m === 3) o.y = y+t+r; }
  }
};
// Perang Meriam: tanah = tinggi permukaan (y, makin besar makin ke bawah) tiap 1 satuan
const MERIAM = { L:120, T:90, G:32, V:78, SENJATA:[{ n:"Peluru biasa", r:7, d:36, isi:99, b:[0] }, { n:"Tembakan tiga", r:4.6, d:20, isi:2, b:[-.07,0,.07] }, { n:"Bom jumbo", r:12, d:58, isi:1, b:[0] }] };
MERIAM.tanahDi = (t, x) => { x = Math.max(0, Math.min(MERIAM.L, x)); const i = Math.min(MERIAM.L-1, Math.floor(x)); return t[i] + (t[i+1]-t[i])*(x-i); };
MERIAM.lintasan = function(tanah, x, y, sudut, kuat, angin, tank) {   // tank: posisi sasaran [x,y] supaya bisa kena langsung
  let vx = Math.cos(sudut)*kuat*MERIAM.V, vy = -Math.sin(sudut)*kuat*MERIAM.V; const dt = 1/120, jalur = []; x += Math.cos(sudut)*4.5; y -= Math.sin(sudut)*4.5;
  for (let n = 0; n < 120*8; n++) {
    if (n%4 === 0) jalur.push([Math.round(x*10)/10, Math.round(y*10)/10]);
    vx += angin*dt; vy += MERIAM.G*dt; x += vx*dt; y += vy*dt; if (x < -25 || x > MERIAM.L+25) return { jalur, kena:null };
    if (y > MERIAM.T+5 || x >= 0 && x <= MERIAM.L && y >= MERIAM.tanahDi(tanah, x) || tank.some(t => n > 12 && Math.hypot(t[0]-x, t[1]-y) < 3)) { jalur.push([Math.round(x*10)/10, Math.round(y*10)/10]); return { jalur, kena:x >= 0 && x <= MERIAM.L ? [x, y] : null }; }
  }
  return { jalur, kena:null };
};
// Maling Permata: petak 10x10. # tembok, huruf besar = pintu, huruf kecil = pijakan pembukanya, * permata, ~ tempat sembunyi, X jalan keluar.
// j satpam {p: titik putaran, v: laju, o: mulai dari detik ke-}, c kamera {k: petak, a: arah, s: ayunan, w: lama ayunan}
const MALING = { JARAK:27, SUDUT:.42, PETA:[
  { m:["....XX....",".a........","####A#####","..*.......",".###..###.",".#......#.",".#..a...#.","....##....",".##....##.","..........","...12....."], j:[{ p:[[0,3],[9,3]], v:9 }] },
  { m:["....XX....",".a......b.","##A####B##","....#.....",".*..#...*.","....#.....","##..#..###","..~....~..",".b..##..a.","....##....","...1..2..."], j:[{ p:[[0,3],[3,3],[3,5],[0,5]], v:8 },{ p:[[9,3],[5,3],[5,5],[9,5]], v:8, o:5 }] },
  { m:["XX.......a","..........","#####A####","..........",".*.##..~.a","...##..##.",".~.......*","b..##.....","##B#######",".b........","12........"], j:[{ p:[[2,3],[9,3]], v:9 },{ p:[[2,6],[8,6]], v:8, o:3 }], c:[{ k:[9,1], a:3.14, s:.5, w:7 }] },
  { m:["....XX....",".c........","##C####D##",".d.*##*.c.","b...##..~.","##A####B##",".b..##..a.",".~..##..~.","....##....","....##....",".1..##..2."], j:[{ p:[[0,8],[3,8],[3,6],[0,6]], v:8 },{ p:[[9,8],[6,8],[6,6],[9,6]], v:8, o:6 },{ p:[[2,1],[8,1]], v:8 }] },
  { m:["....XX....","..........",".##.##.##.","*..~..~..*",".##.##.##.","..........",".##.##.##.","*..~..~..*",".##.##.##.","..........","....12...."], j:[{ p:[[0,5],[9,5]], v:10 },{ p:[[0,1],[9,1],[9,5],[0,5]], v:10, o:9 },{ p:[[3,9],[3,3],[6,3],[6,9]], v:9 }] },
  { m:["a...XX...b","..........",".###A####.",".#..*...#.",".#~....~#.",".#...*..#.",".####B###.","..........","..##..##..",".~......~.","b...12...a"], j:[{ p:[[2,3],[7,3],[7,5],[2,5]], v:8 },{ p:[[0,1],[9,1],[9,7],[0,7]], v:10 }], c:[{ k:[9,9], a:3.14, s:.7, w:6 }] },
  { m:["X.........","X.a....~..","#######A##","a..*......",".~.....b..","##B#######","......~..*",".b.......a","#######A##","a....~....","12........"], j:[{ p:[[2,9],[9,9]], v:9, o:4 },{ p:[[9,6],[0,6]], v:9, o:2 },{ p:[[3,4],[9,4],[9,3],[3,3]], v:8 }], c:[{ k:[9,0], a:2.6, s:.5, w:7 }] },
  { m:["..~.XX.~..","a........b","###A##B###","*..~..~..*",".##....##.","c........a","####C#####","c.~....~.b",".##.##.##.","....*.....",".c..12..~."], j:[{ p:[[0,3],[9,3]], v:10 },{ p:[[9,5],[1,5]], v:9, o:5 },{ p:[[0,7],[9,7],[9,9],[0,9]], v:10, o:12 }], c:[{ k:[1,0], a:.6, s:.6, w:8 },{ k:[8,0], a:2.5, s:.6, w:8 }] }
] };
for (const P of MALING.PETA) {
  P.kotak = []; P.pintu = []; P.piring = []; P.permata = []; P.mulai = []; P.keluar = [];
  P.m.forEach((b, y) => [...b].forEach((h, x) => { const q = [x*10+5, y*10+5]; if (h === "#") P.kotak.push([x*10, y*10, 10, 10]); else if (/[A-F]/.test(h)) P.pintu.push([h.toLowerCase(), x, y]); else if (/[a-f]/.test(h)) P.piring.push([h, ...q]); else if (h === "*") P.permata.push(q); else if (h === "X") P.keluar.push([x, y]); else if (h === "1" || h === "2") P.mulai[h-1] = q; }));
}
MALING.isi = (P, x, y) => { const b = P.m[Math.floor(y/10)]; return b && b[Math.floor(x/10)] || "#"; };
MALING.tutup = (P, x, y, buka) => { const h = MALING.isi(P, x, y); return h === "#" || h >= "A" && h <= "F" && !buka[P.pintu.findIndex(p => p[1] === Math.floor(x/10) && p[2] === Math.floor(y/10))]; };
MALING.satpam = function(g, t) {                 // tempat dan arah satpam pada detik t, selalu sama supaya bisa dihafal
  const n = g.p.length, S = g.p.map((a, i) => { const b = g.p[(i+1)%n], dx = b[0]-a[0], dy = b[1]-a[1]; return { a, dx, dy, h:Math.atan2(dy, dx), l:Math.hypot(dx, dy)*10/g.v }; }), P = 1.1; t = (t+(g.o || 0))%S.reduce((j, s) => j+s.l+P, 0);
  for (let i = 0; i < n; i++) { const s = S[i], b = S[(i+1)%n]; if (t < s.l) return { x:(s.a[0]+s.dx*t/s.l)*10+5, y:(s.a[1]+s.dy*t/s.l)*10+5, a:s.h }; t -= s.l; if (t < P) { let q = Math.atan2(Math.sin(b.h-s.h), Math.cos(b.h-s.h)); return { x:b.a[0]*10+5, y:b.a[1]*10+5, a:s.h+q*t/P }; } t -= P; }
  return { x:g.p[0][0]*10+5, y:g.p[0][1]*10+5, a:S[0].h };
};
MALING.kamera = (c, t) => ({ x:c.k[0]*10+5, y:c.k[1]*10+5, a:c.a+Math.sin(t*6.2832/c.w)*c.s });
MALING.penjaga = (P, t) => [...P.j.map(g => MALING.satpam(g, t)), ...(P.c || []).map(c => MALING.kamera(c, t))];
MALING.sinar = (P, buka, x, y, a, jauh) => { for (let j = 1; j < jauh; j += 1) if (MALING.tutup(P, x+Math.cos(a)*j, y+Math.sin(a)*j, buka)) return j; return jauh; };
MALING.terlihat = (P, buka, o, b) => { if ("~12".includes(MALING.isi(P, b.x, b.y))) return 0; const dx = b.x-o.x, dy = b.y-o.y, j = Math.hypot(dx, dy); if (j > MALING.JARAK) return 0; const h = Math.atan2(dy, dx); if (j > 5 && Math.abs(Math.atan2(Math.sin(h-o.a), Math.cos(h-o.a))) > MALING.SUDUT) return 0; return MALING.sinar(P, buka, o.x, o.y, h, j) >= j ? j < 12 ? 2 : 1 : 0; };
// Jaga Benteng: dua jalan yang bertemu, lalu berkelok ke benteng. petak = tempat menara
const BENTENG = { JALAN:[[15,30],[85,30]].map(([x, y]) => [[x,-4],[x,y],[50,30],[50,47],[20,47],[20,68],[80,68],[80,88],[50,88],[50,101]]), PETAK:[[31,19],[69,19],[36,38.5],[65,40],[8,56],[34,57.5],[52,57.5],[70,57.5],[42,78],[64,78],[92,77],[34,98],[67,98]], MENARA:[{ n:"Panah", h:50, r:25 },{ n:"Bom", h:75, r:21 },{ n:"Es", h:60, r:20 }], harga:(j, lv) => Math.round(BENTENG.MENARA[j].h*(lv ? .7+lv*.7 : 1)) };
if (typeof module !== "undefined") module.exports = { ARENA, MERIAM, MALING, BENTENG };
