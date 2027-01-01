// Boling berdua: daftar lantai, gerak bola dan pin, serta aturan giliran. Dipakai server (wasit) dan halaman satu laptop.
(function () {
  const L = 20, P = 84, PR = .95, JEDA = 1/240, REK = 8;
  // susunan sepuluh pin: [x, y], y kecil berarti makin belakang
  const SUSUN = {
    biasa:[[10,17],[7.9,13.4],[12.1,13.4],[5.8,9.8],[10,9.8],[14.2,9.8],[3.7,6.2],[7.9,6.2],[12.1,6.2],[16.3,6.2]],
    hati:[[10,18],[7.4,15.4],[12.6,15.4],[4.9,12.6],[15.1,12.6],[3.9,9],[16.1,9],[6.6,6.4],[13.4,6.4],[10,9.6]],
    kubu:[[4.2,16],[2.6,12.4],[5.8,12.4],[4.2,8.8],[2.6,5.4],[15.8,16],[14.2,12.4],[17.4,12.4],[15.8,8.8],[17.4,5.4]],
    baris:[[10,20],[10,17],[10,14],[10,11],[10,8],[6.4,14],[13.6,14],[2.9,8],[17.1,8],[10,5]],
    senyum:[[6.4,7],[13.6,7],[3,12.4],[17,12.4],[4.8,15.2],[15.2,15.2],[7.2,17.2],[12.8,17.2],[10,18],[10,11.4]]
  };
  // pg pagar; pt pintu geser [y, lebar, cepat, fase]; pl pegas [x,y,r]; lb lubang [x,y,r]; tb turbo [x,y,l,t]; pr portal [x1,y1,x2,y2]; mr miring [y0,y1,dorong]; gy pin goyang [jauh, cepat]; br jari-jari bola
  const LANTAI = [
    { n:"Klasik" },
    { n:"Ada Pagarnya", pg:1, s:"baris" },
    { n:"Hati", s:"hati", pg:1 },
    { n:"Bola Raksasa", br:2.9 },
    { n:"Lantai Miring", mr:[[24,72,8]] },
    { n:"Jalur Turbo", tb:[[7.5,34,5,22]], s:"biasa", pg:1 },
    { n:"Pintu Geser", pt:[[46,7,1.7,0]] },
    { n:"Pin Goyang", gy:[2.6,1.8] },
    { n:"Hutan Pegas", pg:1, pl:[[5,52,1.5],[15,52,1.5],[10,38,1.5]] },
    { n:"Dua Kubu", s:"kubu" },
    { n:"Awas Lubang", lb:[[10,50,2.3]] },
    { n:"Belok Belok", mr:[[52,74,13],[26,50,-17]], pg:1 },
    { n:"Portal", pr:[[10,56,4.5,34]], pg:1 },
    { n:"Dua Pintu", pt:[[56,6,1.5,0],[36,6,2.1,2]] },
    { n:"Bola Mini", br:1.15, s:"senyum", pg:1 },
    { n:"Kebun Lubang", lb:[[4.6,56,1.7],[15.4,56,1.7],[10,38,1.7]] },
    { n:"Pegas Goyang", gy:[2.4,2.2], pg:1, pl:[[4.6,44,1.5],[15.4,44,1.5]] },
    { n:"Semuanya", gy:[1.8,1.6], pt:[[58,5.5,1.6,1]], tb:[[7.5,26,5,14]], lb:[[3.6,42,1.6],[16.4,42,1.6]] },
    { n:"Mesin Pinball", pg:1, pl:[[1.6,60,1.4],[18.4,52,1.4],[10,46,1.1],[1.6,40,1.4],[18.4,32,1.4]] },
    { n:"Portal Silang", pg:1, s:"kubu", pr:[[4.5,58,15.8,34],[15.5,58,4.2,34]] },
    { n:"Angin Zigzag", pg:1, mr:[[58,76,15],[40,58,-19],[24,40,15]] },
    { n:"Tiga Pintu", pt:[[60,4,1.3,0],[46,4,1.7,2],[32,4,2.1,4]] },
    { n:"Raksasa Ngebut", br:2.9, gy:[2.2,2], s:"senyum", tb:[[7,40,6,20]] },
    { n:"Taman Bermain", pg:1, s:"hati", gy:[1.6,1.8], pl:[[10,46,1.6]], pr:[[4,54,10,32]], mr:[[60,76,9]] }
  ].map((l, i) => ({ s:"biasa", ...l, tema:i < 18 ? Math.floor(i/6) : i%3 }));
  const PAKET = [["Santai", [0,1,2,3,4,5]], ["Aneh", [6,7,8,9,10,11]], ["Gila", [12,13,14,15,16,17]], ["Pesta", [18,19,20,21,22,23]]], BOLA = ["Biasa","Bom","Raksasa","Belah tiga"], CAMPUR = 8;
  const pintuX = (p, t) => L/2+Math.sin(t*p[2]+p[3])*(L/2-p[1]/2), goyangX = (l, t) => l.gy ? Math.sin(t*l.gy[1])*l.gy[0] : 0, jepit = (v, a, b) => Math.max(a, Math.min(b, v));

  // Satu lemparan. pin: daftar pin yang masih berdiri. t: { x, s sudut, k kuat, p putaran, j jenis bola, w jam lantai }
  function lempar(l, pin, t, R = Math.random) {
    const g = t.k > .93 ? .03 : .005, s = t.s+(R()-.5)*g, v0 = 44+54*t.k, r0 = t.j === 2 ? 3 : l.br || 1.75, m0 = 4*(r0/1.75)**2, J = SUSUN[l.s], gerakan = {}, B = [{ x:t.x, y:P, vx:Math.sin(s)*v0, vy:-Math.cos(s)*v0, r:r0, m:m0, st:0, tl:-9, jl:[], f:0 }], K = [], roboh = [];
    let beku = null, belah = t.j !== 3, bom = t.j !== 1, n = 0; const Q = pin.map(i => ({ i, x:J[i][0], y:J[i][1], vx:0, vy:0, up:true, m:1, t:0 })), bul = v => Math.round(v*10), catat = (j, q) => { if (K.length < 60) K.push([Math.floor(n/REK), j, q]); };
    const tumbang = q => { if (q.up) { q.up = false; q.t = n; roboh.push(q.i); gerakan[q.i] = [Math.floor(n/REK), []]; } };
    const adu = (a, b, ra, rb, e) => { const dx = b.x-a.x, dy = b.y-a.y, j = Math.hypot(dx, dy); if (j >= ra+rb || !j) return 0; const nx = dx/j, ny = dy/j, rel = (b.vx-a.vx)*nx+(b.vy-a.vy)*ny, sisa = ra+rb-j, W = a.m+b.m; if (rel >= 0) return 0; const I = -(1+e)*rel/(1/a.m+1/b.m); a.vx -= I/a.m*nx; a.vy -= I/a.m*ny; b.vx += I/b.m*nx; b.vy += I/b.m*ny; a.x -= nx*sisa*b.m/W; a.y -= ny*sisa*b.m/W; b.x += nx*sisa*a.m/W; b.y += ny*sisa*a.m/W; return I; };
    const pantul = (b, nx, ny, e) => { const q = b.vx*nx+b.vy*ny; if (q >= 0) return false; b.vx -= (1+e)*q*nx; b.vy -= (1+e)*q*ny; catat("pantul"); return true; };
    for (; n < 240*5.5; n++) {
      const jam = t.w+n*JEDA, gx = beku === null ? goyangX(l, jam) : beku;
      if (beku === null) for (const q of Q) q.x = J[q.i][0]+gx;
      if (n%REK === 0) { B.forEach(b => b.jl.push(bul(b.x), bul(b.y), b.st)); Q.forEach(q => { const g = gerakan[q.i]; if (g && !(q.diam && g[1].length)) g[1].push(bul(q.x), bul(q.y)); q.diam = !q.up && !q.vx && !q.vy; }); }
      if (!belah && B[0].st === 0 && B[0].y < 40) { belah = true; const a = B[0]; a.r = Math.min(a.r, 1.4); a.m = 3; for (const k of [-1,1]) B.push({ ...a, x:a.x+k*.6, vx:a.vx+k*Math.abs(a.vy)*.085, jl:[], f:Math.floor(n/REK)+1 }); catat("belah"); }
      let hidup = false;
      for (const b of B) {
        if (b.st > 1) continue; b.x += b.vx*JEDA; b.y += b.vy*JEDA;
        if (b.y < -6) { b.st = 3; continue; } if (b.y > P+4) { b.st = 4; continue; } hidup = true; if (b.st === 1) continue;
        const v = Math.hypot(b.vx, b.vy), maju = jepit((P-b.y)/60, 0, 1); if (v > 26) { b.vx -= b.vx/v*3*JEDA; b.vy -= b.vy/v*3*JEDA; } b.vx += t.p*30*maju*JEDA; for (const q of l.mr || []) if (b.y > q[0] && b.y < q[1]) b.vx += q[2]*JEDA;
        for (const q of l.tb || []) if (b.x > q[0] && b.x < q[0]+q[2] && b.y > q[1] && b.y < q[1]+q[3] && b.vy < 0) { if (!b.tb) { b.tb = 1; catat("turbo"); } b.vy = Math.max(-135, b.vy-170*JEDA); b.vx *= 1-2.5*JEDA; }
        if (b.y > 20) for (const q of l.pl || []) { const dx = b.x-q[0], dy = b.y-q[1], j = Math.hypot(dx, dy); if (j < b.r+q[2] && j > 0) { b.x = q[0]+dx/j*(b.r+q[2]); b.y = q[1]+dy/j*(b.r+q[2]); pantul(b, dx/j, dy/j, .75); } }
        for (const q of l.pt || []) { const cx = pintuX(q, jam), px = jepit(b.x, cx-q[1]/2, cx+q[1]/2), py = jepit(b.y, q[0]-1.1, q[0]+1.1), dx = b.x-px, dy = b.y-py, j = Math.hypot(dx, dy); if (j < b.r && j > 0) { b.x = px+dx/j*b.r; b.y = py+dy/j*b.r; pantul(b, dx/j, dy/j, .45); } }
        for (const q of l.lb || []) if (Math.hypot(b.x-q[0], b.y-q[1]) < q[2]) { b.st = 2; b.x = q[0]; b.y = q[1]; catat("lubang"); }
        for (const q of l.pr || []) if (!b.pr && Math.hypot(b.x-q[0], b.y-q[1]) < 2.4) { b.pr = 1; b.x = q[2]+(b.x-q[0]); b.y = q[3]; catat("portal"); }
        if (b.st) continue;
        if (l.pg) { if (b.x < b.r) { b.x = b.r; pantul(b, 1, 0, .8); } if (b.x > L-b.r) { b.x = L-b.r; pantul(b, -1, 0, .8); } } else if (b.x < -.2 || b.x > L+.2) { b.st = 1; b.x = b.x < 0 ? -2 : L+2; b.vx = 0; b.vy = -Math.max(30, Math.abs(b.vy)); catat("got"); continue; }
        for (const q of Q) { if (q.jauh) continue; const I = adu(b, q, b.r, PR, .55); if (!I) continue; if (beku === null) beku = gx; if (I > 3) { tumbang(q); catat("kena", Math.min(9, Math.round(I/12))); } else { q.vx = q.vy = 0; } if (!bom) { bom = true; catat("bom"); for (const o of Q) { const dx = o.x-b.x, dy = o.y-b.y, j = Math.hypot(dx, dy) || .1; if (j < 7.6) { tumbang(o); const u = 62*(1-j/10); o.vx += dx/j*u; o.vy += dy/j*u; } } b.st = 5; } }
      }
      let gerak = false;
      for (const q of Q) if (!q.up && !q.jauh) { const v = Math.hypot(q.vx, q.vy); if (v > 1) { gerak = true; const w = Math.max(0, v-44*JEDA)/v; q.vx *= w; q.vy *= w; q.x += q.vx*JEDA; q.y += q.vy*JEDA; } else q.vx = q.vy = 0; if (q.y < -4) { q.y = -4; q.vx = q.vy = 0; q.jauh = 1; } if (l.pg) { if (q.x < 1) { q.x = 1; q.vx = Math.abs(q.vx)*.5; } if (q.x > L-1) { q.x = L-1; q.vx = -Math.abs(q.vx)*.5; } } else if (q.x < -1.8 || q.x > L+1.8) { q.x = jepit(q.x, -2, L+2); q.vx = 0; q.jauh = 1; } }
      for (let i = 0; i < Q.length; i++) for (let k = i+1; k < Q.length; k++) { const a = Q[i], b = Q[k]; if (a.up && b.up || a.jauh || b.jauh || a.vx === 0 && a.vy === 0 && b.vx === 0 && b.vy === 0) continue; const ra = a.up || n-a.t < 14 ? PR : 1.45, rb = b.up || n-b.t < 14 ? PR : 1.45, I = adu(a, b, ra, rb, .6); if (I > 2.6) { if (a.up || b.up) catat("kena", Math.min(5, Math.round(I/8))); tumbang(a); tumbang(b); } else if (I) { if (a.up) a.vx = a.vy = 0; if (b.up) b.vx = b.vy = 0; } }
      if (!hidup && !gerak && n > 60) break;
    }
    return { jatuh:roboh, rek:{ n:B[0].jl.length/3, b:B.map(b => [b.f, b.r, b.jl]), p:gerakan, e:K, gx:beku || 0 }, got:B.every(b => b.st === 1 || b.jl.some((v, i) => i%3 === 2 && v === 1)) && !roboh.length, lubang:B.some(b => b.st === 2) && !roboh.length };
  }

  /* ----- giliran dan nilai: tiap pin 1 poin, strike tambah 10, spare tambah 5 ----- */
  const semua = () => [0,1,2,3,4,5,6,7,8,9], kocok = a => { for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, total = S => S.reduce((s, f) => s+f.n, 0), bersih = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
  const BL = { L, P, PR, SUSUN, LANTAI, PAKET, BOLA, CAMPUR, pintuX, goyangX, lempar, total,
    baru(l) { return { fase:"pilih", mulai:l ? 1-l.mulai : 0, paket:null, lantai:[], ke:0, giliran:0, lempar:0, pin:semua(), skor:[[],[]], alat:[[1,1,1],[1,1,1]], n:l ? l.n+1 : 0, akhir:null, usai:false, menang:null }; },
    aksi(d, a, i, wasit = lempar) {
      if (a.tipe === "paket" && d.fase === "pilih") { const p = PAKET[a.p]; if (!p && a.p !== -1) return; d.paket = a.p; d.lantai = p ? [...p[1]] : kocok(LANTAI.map((_, x) => x)).slice(0, CAMPUR).sort((x, y) => x-y); d.fase = "main"; d.giliran = d.mulai; d.n++; return true; }
      if (a.tipe !== "lempar" || d.fase !== "main" || d.giliran !== i || a.n !== d.n) return;
      if (!bersih(a.x, 1.5, L-1.5) || !bersih(a.s, -.25, .25) || !bersih(a.k, 0, 1) || ![-1,0,1].includes(a.p) || ![0,1,2,3].includes(a.j) || !bersih(a.w, 0, 1e6) || a.j && !d.alat[i][a.j-1]) return;
      if (a.j) d.alat[i][a.j-1] = 0; const awal = [...d.pin], h = wasit(LANTAI[d.lantai[d.ke]], awal, { x:a.x, s:a.s, k:a.k, p:a.p, j:a.j, w:a.w }); d.pin = awal.filter(x => !h.jatuh.includes(x));
      const S = d.skor[i]; if (!d.lempar) S.push({ a:h.jatuh.length, b:null, n:h.jatuh.length }); else { const f = S[S.length-1]; f.b = h.jatuh.length; f.n += h.jatuh.length; } const f = S[S.length-1], bersihP = !d.pin.length, hasil = bersihP ? d.lempar ? "spare" : "strike" : h.jatuh.length ? "kena" : h.got ? "got" : h.lubang ? "lubang" : "luput"; if (bersihP) f.n += d.lempar ? 5 : 10;
      d.akhir = { pemain:i, awal, lantai:d.lantai[d.ke], ke:d.ke, w:a.w, j:a.j, rek:h.rek, jatuh:h.jatuh.length, hasil }; d.n++;
      if (bersihP || d.lempar) { d.lempar = 0; d.pin = semua(); if (d.skor[1-i].length > d.ke) { d.ke++; if (d.ke >= d.lantai.length) { d.ke--; d.fase = "usai"; d.usai = true; const x = total(d.skor[0]), y = total(d.skor[1]); d.menang = x === y ? null : x > y ? 0 : 1; } else d.giliran = (d.mulai+d.ke)%2; } else d.giliran = 1-i; } else d.lempar = 1;
      return true;
    },
    lihat:d => ({ fase:d.fase, paket:d.paket, lantai:d.lantai, ke:d.ke, giliran:d.giliran, lempar:d.lempar, pin:d.pin, skor:d.skor, alat:d.alat, n:d.n, akhir:d.akhir, usai:d.usai, menang:d.menang })
  };
  if (typeof module !== "undefined") module.exports = BL; else window.BOLING = BL;
})();
