// Lapangan golf mini dan hitungan geraknya. Dipakai server (wasit) dan halaman (gambar).
const GOLF = { L:72, T:90, BOLA:1.7, LUBANG:2.7, LAJU:135, REM:42, REM_PASIR:190 };
// t tembok, p pasir, a air [x,y,lebar,tinggi]; g pegas [x,y,r]; m tempat mulai; h lubang
GOLF.LAPANGAN = [
  { nama:"Tikungan", par:2, m:[14,80], h:[58,14], t:[[26,34,46,5]], p:[[4,6,16,12]], a:[], g:[] },
  { nama:"Pintu Sempit", par:2, m:[36,82], h:[36,10], t:[[0,46,29,5],[43,46,29,5]], p:[[26,20,20,8]], a:[], g:[] },
  { nama:"Empang", par:3, m:[12,80], h:[60,12], t:[[0,20,22,4]], p:[], a:[[22,34,28,24]], g:[] },
  { nama:"Zigzag", par:3, m:[10,82], h:[62,9], t:[[0,64,50,4],[22,42,50,4],[0,20,50,4]], p:[[54,50,14,8]], a:[], g:[] },
  { nama:"Pegas", par:2, m:[36,82], h:[36,12], t:[], p:[], a:[[6,30,10,14],[56,30,10,14]], g:[[36,46,6],[22,28,4.5],[50,28,4.5]] },
  { nama:"Pulau", par:3, m:[36,82], h:[36,26], t:[], p:[[24,14,24,24]], a:[[8,12,10,40],[54,12,10,40],[24,46,24,8]], g:[] },
  { nama:"Lorong", par:3, m:[62,82], h:[10,12], t:[[48,22,4,68],[20,0,4,66]], p:[[28,40,16,8]], a:[], g:[[36,78,4]] },
  { nama:"Kotak Rahasia", par:3, m:[12,82], h:[36,36], t:[[22,22,28,4],[22,22,4,28],[46,22,4,28],[22,50,8,4],[42,50,8,4]], p:[], a:[[56,56,14,16]], g:[[36,70,4]] }
];
GOLF.diDalam = (r, x, y) => x > r[0] && x < r[0]+r[2] && y > r[1] && y < r[1]+r[3];
// Satu pukulan: sudut radian, kuat 0..1. jalur berisi titik tiap 1/30 detik.
GOLF.pukul = function(l, bola, sudut, kuat) {
  const R = GOLF.BOLA, dt = 1/240, jalur = [], bulat = v => Math.round(v*10)/10;
  let [x, y] = bola, v = GOLF.LAJU*Math.max(0, Math.min(1, kuat)), vx = Math.cos(sudut)*v, vy = Math.sin(sudut)*v, pantul = 0;
  const memantul = (nx, ny) => { const q = vx*nx + vy*ny; if (q < 0) { vx -= 1.78*q*nx; vy -= 1.78*q*ny; pantul++; } };
  for (let n = 0; n < 240*9; n++) {
    if (n % 8 === 0) jalur.push([bulat(x), bulat(y)]);
    v = Math.hypot(vx, vy); if (v < 1.2) break;
    const rem = l.p.some(r => GOLF.diDalam(r, x, y)) ? GOLF.REM_PASIR : GOLF.REM, w = Math.max(0, v - rem*dt)/v; vx *= w; vy *= w; x += vx*dt; y += vy*dt;
    if (x < R) { x = R; memantul(1, 0); } if (x > GOLF.L-R) { x = GOLF.L-R; memantul(-1, 0); }
    if (y < R) { y = R; memantul(0, 1); } if (y > GOLF.T-R) { y = GOLF.T-R; memantul(0, -1); }
    for (const t of l.t) {
      const px = Math.max(t[0], Math.min(x, t[0]+t[2])), py = Math.max(t[1], Math.min(y, t[1]+t[3])), dx = x-px, dy = y-py, j = Math.hypot(dx, dy);
      if (j < R && j > 0) { x = px + dx/j*R; y = py + dy/j*R; memantul(dx/j, dy/j); }
    }
    for (const g of l.g) { const dx = x-g[0], dy = y-g[1], j = Math.hypot(dx, dy); if (j < R+g[2] && j > 0) { x = g[0]+dx/j*(R+g[2]); y = g[1]+dy/j*(R+g[2]); memantul(dx/j, dy/j); const s = Math.hypot(vx, vy); if (s < 40) { vx = dx/j*40; vy = dy/j*40; } } }
    if (Math.hypot(x-l.h[0], y-l.h[1]) < GOLF.LUBANG && Math.hypot(vx, vy) < 62) { jalur.push([...l.h]); return { jalur, bola:[...l.h], masuk:true, air:false, pantul }; }
    if (l.a.some(r => GOLF.diDalam(r, x, y))) { jalur.push([bulat(x), bulat(y)]); return { jalur, bola:[...bola], masuk:false, air:true, pantul }; }
  }
  jalur.push([bulat(x), bulat(y)]);
  return { jalur, bola:[bulat(x), bulat(y)], masuk:false, air:false, pantul };
};
if (typeof module !== "undefined") module.exports = GOLF;
