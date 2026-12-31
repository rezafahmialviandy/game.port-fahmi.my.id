/* ===== GAME SATU LAPTOP, bagian aturan: voli, petasan, cakram, panjat, geser, bata, sofa. Pesta ada di pesta.js ===== */
(function (luar) {
  const R = Math.random, jp = (v, a, b) => Math.max(a, Math.min(b, v)), jr = (x, y) => Math.sqrt(x*x+y*y), dekat = (a, b, k) => a+(b-a)*Math.min(1, k), acak = n => Math.floor(R()*n);
  const kabar = (S, j, x = 0, y = 0, z = 0, k = 0) => { S.ev.push([j, x, y, z, k]); if (S.ev.length > 60) S.ev.shift(); }, menang = (S, k, nilai = 1) => { if (S.menang !== undefined) return; S.menang = k; S.nilai = nilai; S.akhir = 0; kabar(S, "ronde", 0, 0, 0, k); };
  const tamat = (S, ok, bintang = 0, catat = []) => { if (S.menang !== undefined) return; S.menang = ok ? 1 : 0; S.bintang = bintang; S.catat = catat; S.akhir = 0; kabar(S, ok ? "lewat" : "gagal"); };
  const G = {};

  /* ----- VOLI: tampak samping, bola jatuh di sisimu berarti poin dia ----- */
  G.voli = {
    target:[5,7,11], bawaan:7, tahan:2, B:33, NET:12.5,
    peta:[
      { n:"Pantai Siang", ket:"Maksimal tiga sentuhan, lalu seberangkan." }, { n:"Lapangan Es", ket:"Licin! Ngeremnya dari jauh.", licin:1 }, { n:"Di Bulan", ket:"Semuanya melayang pelan.", g:17, gp:42, lompat:33 }, { n:"Badai Pasir", ket:"Anginnya bolak-balik, lihat bendera.", angin:19 },
      { n:"Net Naik Turun", ket:"Tunggu netnya turun baru pukul.", net:1 }, { n:"Dua Bola", ket:"Dua bola sekaligus. Satu jatuh, selesai.", bola:2 }, { n:"Bola Raksasa", ket:"Bolanya gede dan lambat.", r:6, g:27 }, { n:"Trampolin", ket:"Lompatnya jadi tinggi banget.", lompat:60 },
      { n:"Bola Bom", ket:"Sumbunya jalan. Jangan meledak di sisimu!", bom:1 }, { n:"Balon Nakal", ket:"Balon di atas net mantulin bola.", balon:1 }
    ],
    baru(m, lalu) { const P = this.peta[m], s = lalu === 1 || lalu === 0 ? lalu : acak(2), r = P.r || 3; return { r, net:this.NET, ag:0, bom:P.bom ? 9+R()*6 : 0, bl:{ x:0, y:27 }, tc:[0,0], sisi:s, p:[-1,1].map(k => ({ x:k*17, y:0, vx:0, vy:0, a:k < 0 ? 0 : Math.PI, sw:0, cd:0, tj:9, bf:9 })), q:Array.from({ length:P.bola || 1 }, (_, n) => ({ id:n, x:(n ? -1 : 1)*(s ? 1 : -1)*16, y:25+n*7, vx:0, vy:0, s:0, tk:-1, api:0 })) }; },
    tik(S, dt, M) {
      const P = this.peta[S.m], g = P.g || 40, NT = S.net = P.net ? this.NET+Math.sin(S.t*1.5)*6 : this.NET; S.ag = P.angin ? Math.sin(S.t*.8+1)*P.angin : 0; if (P.balon) S.bl.x = Math.sin(S.t*1.1)*9;
      S.p.forEach((p, i) => {
        const s = i ? 1 : -1, m = M[i], tanah = p.y <= 0; p.vx = dekat(p.vx, m.x*31, dt*(P.licin ? 2.2 : 13)); p.x += p.vx*dt; const a = s < 0 ? -this.B+3 : 4.3, b = s < 0 ? -4.3 : this.B-3; if (p.x < a || p.x > b) { p.x = jp(p.x, a, b); p.vx *= -.2; }
        p.bf += dt; p.tj = tanah ? 0 : p.tj+dt; const naik = m.pa || m.z < 0 && !p.nz; p.nz = m.z < 0; if (naik) p.bf = 0; if (p.bf < .12 && p.tj < .1) { p.vy = P.lompat || 42; p.tj = 9; p.bf = 9; kabar(S, "lompat", p.x, 0, 0, i); } p.vy -= (P.gp || 98)*dt*(m.z > 0 && p.y > 0 ? 1.8 : 1); p.y += p.vy*dt; if (p.y < 0) { p.y = 0; p.vy = 0; }
        p.sw = Math.max(0, p.sw-dt); p.cd = Math.max(0, p.cd-dt); if (m.pb && p.cd <= 0) { p.sw = .22; p.cd = .55; kabar(S, "ayun", p.x, p.y, 0, i); }
      });
      for (const q of S.q) {
        q.s = Math.max(0, q.s-dt); q.api = Math.max(0, q.api-dt); q.vy -= g*dt*(1+Math.max(0, S.t-25)*.02); q.vx += S.ag*dt; const v = jr(q.vx, q.vy); if (v > 70) { q.vx *= 70/v; q.vy *= 70/v; } q.x += q.vx*dt; q.y += q.vy*dt; const r = S.r;
        if (Math.abs(q.x) > this.B+3-r) { q.x = Math.sign(q.x)*(this.B+3-r); q.vx *= -.8; kabar(S, "pantul", q.x, q.y); } if (q.tk >= 0 && (q.x < 0) !== (q.tk === 0)) { S.tc[q.tk] = 0; q.tk = -1; }
        { const cy = jp(q.y, 0, NT), dx = q.x, dy = q.y-cy, d = jr(dx, dy), e = r+.5; if (d < e) { const nx = d ? dx/d : 1, ny = d ? dy/d : 0, l = q.vx*nx+q.vy*ny; q.x = nx*e; q.y = cy+ny*e; if (l < 0) { q.vx -= 1.7*l*nx; q.vy -= 1.7*l*ny; kabar(S, "net", 0, q.y); } if (ny > .9 && Math.abs(q.vx) < 3) q.vx += (R()-.5)*10; } }
        if (P.balon) { const dx = q.x-S.bl.x, dy = q.y-S.bl.y, d = jr(dx, dy) || 1, e = r+3.6; if (d < e) { q.x = S.bl.x+dx/d*e; q.y = S.bl.y+dy/d*e; q.vx = dx/d*34; q.vy = dy/d*34; kabar(S, "balon", S.bl.x, S.bl.y); } }
        S.p.forEach((p, i) => {
          const s = i ? -1 : 1; if (p.sw > 0 && q.s <= 0 && jr(q.x-p.x-s*1.5, q.y-p.y-8.5) < r+6.5) {
            const udara = p.y > 2 && q.y > NT-3, w = udara ? 54 : 24, tx = s*(udara ? 13+R()*13 : 20+R()*8), t = Math.max(.18, Math.abs(tx-q.x)/w), tn = Math.max(.02, Math.abs(q.x)/w); let vy = (-q.y+.5*g*t*t)/t; if (!udara) { vy = Math.max(vy, 31); } const perlu = (NT+r+1.2-q.y+.5*g*tn*tn)/tn; vy = Math.max(vy, Math.min(perlu, 46)); q.vx = s*w; q.vy = vy; q.api = udara ? .7 : 0; p.sw = 0; this.sentuh(S, q, i, udara ? "smes" : "pukul"); return;
          }
          for (const [cy, cr] of [[8.2,3.6],[3.6,3.6]]) { const dx = q.x-p.x, dy = q.y-p.y-cy, d = jr(dx, dy) || .01, e = r+cr; if (d >= e) continue; const nx = dx/d, ny = dy/d; q.x = p.x+nx*e; q.y = p.y+cy+ny*e; if (q.s > 0) break; const w = 33*Math.sqrt(g/40)+Math.max(0, p.vy)*.12; q.vx = nx*w+p.vx*.3+s*3.5+(S.tc[i] >= 2 ? s*6 : 0); q.vy = ny > .1 ? Math.max(ny*w, w*.8) : ny*w; this.sentuh(S, q, i, "sundul"); break; }
        });
        if (q.y < r) { q.y = r; const k = q.x < 0 ? 0 : 1; kabar(S, "jatuh", q.x, 0, 0, k); q.vy = Math.abs(q.vy)*.5; menang(S, 1-k); }
      }
      if (S.q.length > 1) { const [a, b] = S.q, dx = b.x-a.x, dy = b.y-a.y, d = jr(dx, dy) || 1; if (d < S.r*2) { const o = (S.r*2-d)/2, l = ((b.vx-a.vx)*dx+(b.vy-a.vy)*dy)/d; a.x -= dx/d*o; a.y -= dy/d*o; b.x += dx/d*o; b.y += dy/d*o; if (l < 0) { a.vx += l*dx/d; a.vy += l*dy/d; b.vx -= l*dx/d; b.vy -= l*dy/d; } } }
      if (S.bom) { S.bom -= dt; if (S.bom <= 0) { S.bom = 0; const q = S.q[0], k = q.x < 0 ? 0 : 1; S.duar = 1; kabar(S, "duar", q.x, q.y, 0, k); menang(S, 1-k); } }
    },
    sentuh(S, q, i, j) { q.s = .2; if (q.tk !== i) { if (q.tk >= 0) S.tc[q.tk] = 0; q.tk = i; if (S.q.length < 2) S.tc[i] = 0; } S.tc[i]++; kabar(S, j, q.x, q.y, 0, i); if (S.q.length < 2 && S.tc[i] > 3) { kabar(S, "lebih", q.x, q.y, 0, i); menang(S, 1-i); } },
    sesudah(S, dt) { for (const q of S.q) { q.vy -= 60*dt; q.x += q.vx*dt*.6; q.y += q.vy*dt; if (q.y < S.r) { q.y = S.r; q.vy *= -.5; q.vx *= .6; } } S.p.forEach(p => { p.vy -= 98*dt; p.y = Math.max(0, p.y+p.vy*dt); }); }
  };

  /* ----- PETASAN: petak 13 x 11, ledakan menyilang ----- */
  const PL = 13, PT = 11, ARAH = [[1,0],[-1,0],[0,1],[0,-1]];
  G.petasan = {
    target:[3,5,7], bawaan:3, tahan:1, L:PL, T:PT, SEMPIT:55,
    peta:[
      { n:"Kebun Belakang", ket:"Ledakkan petinya, ambil isinya.", peti:.72 }, { n:"Gudang Penuh", ket:"Petinya di mana-mana.", peti:.95 }, { n:"Kolam Beku", ket:"Licin. Jangan kepeleset ke petasan sendiri.", peti:.6, licin:1 }, { n:"Pintu Ajaib", ket:"Masuk pintu, keluar di pintu lain.", peti:.6, pintu:[[6,1],[6,9],[1,5],[11,5]] },
      { n:"Ban Berjalan", ket:"Lantainya geser orang dan petasan.", peti:.5, ban:{ 2:1, 8:-1 } }, { n:"Tanpa Peti", ket:"Langsung perang, senjatanya sudah lengkap.", peti:0, awal:[4,3] }, { n:"Petasan Raksasa", ket:"Sekali meledak, selorong kena semua.", peti:.6, awal:[9,1] }, { n:"Sumbu Pendek", ket:"Meledaknya cepat banget. Taruh, langsung lari.", peti:.65, sumbu:1.25 },
      { n:"Benteng Kota", ket:"Lorongnya sempit, jebak dia di dalam.", peti:.55, tembok:["....#.#.#....",".##.......##.",".#..##.##..#.","...#.....#...",".#...#.#...#.","...#.....#...",".#...#.#...#.","...#.....#...",".#..##.##..#.",".##.......##.","....#.#.#...."] }, { n:"Hujan Petasan", ket:"Dari langit juga jatuh petasan.", peti:.5, hujan:1 }
    ],
    baru(m) {
      const P = this.peta[m], j = Array(PL*PT).fill(0), aman = (x, z) => x+z < 3 || (PL-1-x)+(PT-1-z) < 3, pt = (P.pintu || []).map(([x, z]) => z*PL+x);
      for (let z = 0; z < PT; z++) for (let x = 0; x < PL; x++) { const n = z*PL+x; if (P.tembok ? P.tembok[z][x] === "#" : x%2 && z%2) j[n] = 1; if (pt.includes(n) || P.ban && P.ban[z]) j[n] = 0; else if (!j[n] && !aman(x, z) && R() < P.peti) j[n] = 2; }
      const [api, bom] = P.awal || [2,1]; return { j, pt, p:[[0,0,0],[PL-1,PT-1,Math.PI]].map(([x, z, a]) => ({ x, z, a, vx:0, vz:0, api, bom, laju:4.7, tm:0, kb:0, tp:0, mati:0 })), b:[], f:[], it:[], id:0, tutup:0, urut:this.spiral(), sela:0, hj:4, ban:0 };
    },
    spiral() { const U = []; for (let k = 0; k < 4; k++) { for (let x = k; x < PL-k; x++) U.push(k*PL+x); for (let z = k+1; z < PT-k; z++) U.push(z*PL+PL-1-k); for (let x = PL-2-k; x >= k; x--) U.push((PT-1-k)*PL+x); for (let z = PT-2-k; z > k; z--) U.push(z*PL+k); } return U; },
    padat(S, x, z, i) { if (x < 0 || z < 0 || x >= PL || z >= PT) return true; const n = z*PL+x; if (S.j[n]) return true; return S.b.some(b => Math.round(b.x) === x && Math.round(b.z) === z && !(i !== undefined && b.lw[i])); },
    tik(S, dt, M) {
      const P = this.peta[S.m]; S.ban += dt;
      S.p.forEach((p, i) => {
        const m = M[i], u = jr(m.x, m.z) || 1; if (m.x || m.z) p.a = Math.atan2(m.z, m.x); p.kb = Math.max(0, p.kb-dt); p.tp = Math.max(0, p.tp-dt); const k = P.licin ? 3 : 20; p.vx = dekat(p.vx, m.x/u*p.laju, dt*k); p.vz = dekat(p.vz, m.z/u*p.laju, dt*k);
        this.gerak(S, p, i, p.vx*dt, 0, m); this.gerak(S, p, i, 0, p.vz*dt, m); const cz = Math.round(p.z), cx = Math.round(p.x), n = cz*PL+cx; if (P.ban && P.ban[cz]) this.gerak(S, p, i, P.ban[cz]*1.7*dt, 0, m); for (const b of S.b) if (b.lw[i] && (Math.abs(b.x-p.x) > .84 || Math.abs(b.z-p.z) > .84)) b.lw[i] = false;
        if (S.pt.includes(n) && p.tp <= 0 && Math.abs(p.x-cx)+Math.abs(p.z-cz) < .5) { const L = S.pt.filter(q => q !== n && !S.b.some(b => Math.round(b.z)*PL+Math.round(b.x) === q)); if (L.length) { const q = L[acak(L.length)]; kabar(S, "pindah", p.x, 0, p.z, i); p.x = q%PL; p.z = q/PL|0; p.tp = 1.2; kabar(S, "pindah", p.x, 0, p.z, i); } }
        if (m.pa && S.b.filter(b => b.i === i).length < p.bom && !S.j[n] && !S.b.some(b => Math.round(b.x) === cx && Math.round(b.z) === cz)) { S.b.push({ id:++S.id, x:cx, z:cz, vx:0, vz:0, t:P.sumbu || 2.3, r:p.api, i, lw:S.p.map(q => Math.abs(q.x-cx) < .85 && Math.abs(q.z-cz) < .85) }); kabar(S, "taruh", cx, 0, cz, i); }
        if (m.pb) { const ax = Math.abs(Math.cos(p.a)) >= Math.abs(Math.sin(p.a)) ? Math.sign(Math.cos(p.a)) : 0, az = ax ? 0 : Math.sign(Math.sin(p.a)), b = S.b.filter(b => { const dx = b.x-p.x, dz = b.z-p.z, f = dx*ax+dz*az, l = Math.abs(dx*az)+Math.abs(dz*ax); return f > -.4 && f < 1.7 && l < .7; }).sort((a, b) => jr(a.x-p.x, a.z-p.z)-jr(b.x-p.x, b.z-p.z))[0]; if (b) { b.vx = ax*10; b.vz = az*10; b.x = az ? Math.round(b.x) : b.x; b.z = ax ? Math.round(b.z) : b.z; b.lw = [true,true]; kabar(S, "tendang", b.x, 0, b.z, i); } else kabar(S, "luput", p.x, 0, p.z, i); }
        const it = S.it.findIndex(o => o.n === n); if (it >= 0) { const o = S.it.splice(it, 1)[0]; if (o.j === "api") p.api = Math.min(9, p.api+1); if (o.j === "bom") p.bom = Math.min(6, p.bom+1); if (o.j === "sepatu") p.laju = Math.min(7.6, p.laju+.65); if (o.j === "tameng") p.tm = 1; kabar(S, "ambil", p.x, 0, p.z, i); }
      });
      for (const b of S.b) {
        b.t -= dt; const bz = Math.round(b.z); if (!b.vx && !b.vz && P.ban && P.ban[bz]) { const h = P.ban[bz], nx = Math.floor(b.x*h+1e-6+1)*h; if (!this.padatB(S, b, Math.round(nx), bz)) b.x += h*1.7*dt; }
        if (b.vx || b.vz) { const nx = b.x+b.vx*dt, nz = b.z+b.vz*dt, dx = Math.sign(b.vx), dz = Math.sign(b.vz), tx = dx ? (dx > 0 ? Math.ceil(nx-1e-6) : Math.floor(nx+1e-6)) : Math.round(nx), tz = dz ? (dz > 0 ? Math.ceil(nz-1e-6) : Math.floor(nz+1e-6)) : Math.round(nz); if (this.padatB(S, b, tx, tz)) { b.x = Math.round(b.x); b.z = Math.round(b.z); b.vx = b.vz = 0; b.lw = S.p.map(q => Math.abs(q.x-b.x) < .85 && Math.abs(q.z-b.z) < .85); kabar(S, "mentok", b.x, 0, b.z); } else { b.x = nx; b.z = nz; } }
      }
      for (let k = 0; k < 20; k++) { const b = S.b.find(b => b.t <= 0); if (!b) break; this.ledak(S, b); }
      S.f = S.f.filter(f => (f.t -= dt) > 0); for (const p of S.p) p.kena = !p.mati && p.kb <= 0 && S.f.some(f => f.t > .12 && f.n === Math.round(p.z)*PL+Math.round(p.x));
      if (P.hujan && (S.hj -= dt) <= 0) { S.hj = Math.max(1.1, 3-S.t*.03); const L = S.j.map((v, n) => n).filter(n => !S.j[n] && !S.b.some(b => Math.round(b.z)*PL+Math.round(b.x) === n)); if (L.length) { const n = L[acak(L.length)]; S.b.push({ id:++S.id, x:n%PL, z:n/PL|0, vx:0, vz:0, t:2.6, r:2, i:-1, lt:1, lw:[true,true] }); } }
      if (S.t > this.SEMPIT && S.tutup < S.urut.length) { if (!S.tutup) kabar(S, "sempit"); if ((S.sela -= dt) <= 0) { S.sela = .3; const n = S.urut[S.tutup++]; S.j[n] = 1; S.pt = S.pt.filter(q => q !== n); S.it = S.it.filter(o => o.n !== n); S.b = S.b.filter(b => Math.round(b.z)*PL+Math.round(b.x) !== n); kabar(S, "tembok", n%PL, 0, n/PL|0); for (const p of S.p) if (Math.round(p.z)*PL+Math.round(p.x) === n) { p.kena = true; p.tm = 0; } } }
      S.p.forEach((p, i) => { if (!p.kena) return; if (p.tm) { p.tm = 0; p.kb = 1.4; kabar(S, "tameng", p.x, 0, p.z, i); } else { p.mati = 1; kabar(S, "gosong", p.x, 0, p.z, i); } }); const [a, b] = S.p; if (a.mati || b.mati) menang(S, a.mati && b.mati ? -1 : a.mati ? 1 : 0);
    },
    padatB(S, b, x, z) { return x < 0 || z < 0 || x >= PL || z >= PT || !!S.j[z*PL+x] || S.b.some(q => q !== b && Math.round(q.x) === x && Math.round(q.z) === z) || S.p.some(p => !b.lw.every(Boolean) && Math.round(p.x) === x && Math.round(p.z) === z); },
    gerak(S, p, i, dx, dz, m) {
      const r = .38, nx = p.x+dx, nz = p.z+dz, kena = (x, z) => { for (const sx of [-r,r]) for (const sz of [-r,r]) if (this.padat(S, Math.round(x+sx), Math.round(z+sz), i)) return true; return false; }; if (!kena(nx, nz)) { p.x = nx; p.z = nz; return; }
      if (dx) { p.vx *= .5; const c = Math.round(p.z), o = c-p.z, h = Math.sign(dx); if (!m.z && Math.abs(o) > .02 && !this.padat(S, Math.round(p.x)+h, c, i)) { const q = Math.sign(o)*Math.min(Math.abs(o), Math.abs(dx)); if (!kena(p.x, p.z+q)) p.z += q; } } if (dz) { p.vz *= .5; const c = Math.round(p.x), o = c-p.x, h = Math.sign(dz); if (!m.x && Math.abs(o) > .02 && !this.padat(S, c, Math.round(p.z)+h, i)) { const q = Math.sign(o)*Math.min(Math.abs(o), Math.abs(dz)); if (!kena(p.x+q, p.z)) p.x += q; } }
    },
    ledak(S, b) {
      S.b = S.b.filter(q => q !== b); const x = Math.round(b.x), z = Math.round(b.z), api = (a, c) => { const n = c*PL+a, f = S.f.find(q => q.n === n); if (f) f.t = .5; else S.f.push({ id:++S.id, n, t:.5 }); for (const q of S.b) if (Math.round(q.x) === a && Math.round(q.z) === c) q.t = Math.min(q.t, 0); S.it = S.it.filter(o => o.n !== n || o.baru); }; S.it.forEach(o => o.baru = 0); api(x, z); kabar(S, "duar", x, 0, z, b.r);
      for (const [dx, dz] of ARAH) for (let k = 1; k <= b.r; k++) { const a = x+dx*k, c = z+dz*k, n = c*PL+a; if (a < 0 || c < 0 || a >= PL || c >= PT || S.j[n] === 1) break; if (S.j[n] === 2) { S.j[n] = 0; kabar(S, "peti", a, 0, c); if (R() < .42) { const u = R(); S.it.push({ id:++S.id, n, j:u < .33 ? "api" : u < .64 ? "bom" : u < .88 ? "sepatu" : "tameng", baru:1 }); } S.f.push({ id:++S.id, n, t:.5 }); break; } api(a, c); }
    },
    sesudah(S, dt) { S.f = S.f.filter(f => (f.t -= dt) > 0); }
  };

  /* ----- CAKRAM: meja angin, kiri lawan kanan ----- */
  G.cakram = {
    target:[5,7,10], bawaan:7, tahan:2, L:40, T:23, RP:4.3, RC:2.7,
    peta:[
      { n:"Meja Hiburan", ket:"Dorong cakramnya ke gawang dia." }, { n:"Paku Karet", ket:"Tiang karet mantulin cakram ke mana-mana.", karet:[[0,-13,3],[0,13,3],[-15,0,2.4],[15,0,2.4]] }, { n:"Dua Cakram", ket:"Dua cakram, dua kali panik.", n0:2 }, { n:"Gawang Lari", ket:"Gawangnya jalan-jalan.", lari:1 }, { n:"Lubang Hitam", ket:"Tengahnya nyedot cakram, jalannya jadi bengkok.", sedot:1 },
      { n:"Baling-baling", ket:"Palang di tengah muter terus.", palang:15 }, { n:"Cakram Raksasa", ket:"Gede dan berat, gawangnya ikut lebar.", rc:5, gw:12 }, { n:"Membelah Diri", ket:"Tiap 5 detik cakramnya nambah satu.", belah:5 }, { n:"Meja Miring", ket:"Mejanya goyang, cakramnya ikut meluncur.", miring:1 }, { n:"Gawang Melar", ket:"Makin lama gawangnya makin lebar.", melar:1 }
    ],
    baru(m, lalu) { const P = this.peta[m], s = lalu === 0 || lalu === 1 ? (lalu ? 1 : -1) : R() < .5 ? -1 : 1; return { rc:P.rc || this.RC, gw:P.gw || 7.2, gz:[0,0], sd:0, mz:0, mx:0, blh:P.belah || 0, id:9, p:[-1,1].map(k => ({ x:k*26, z:0, vx:0, vz:0, r:this.RP, ds:0, cd:0, bs:0, cb:0, dx:0, dz:0 })), c:Array.from({ length:P.n0 || 1 }, (_, n) => ({ id:n, x:s*9*(n ? -1 : 1), z:n ? 8 : 0, vx:0, vz:0, dm:0, k:-1 })) }; },
    tik(S, dt, M) {
      const P = this.peta[S.m], L = this.L, T = this.T; if (!P.melar && S.t > 20) S.gw = Math.min(17, S.gw+dt*.22); if (P.lari) S.gz = [Math.sin(S.t*1.3)*11, Math.sin(S.t*1.3+Math.PI)*11]; if (P.melar) S.gw = Math.min(19, 7+S.t*.6); if (P.palang) S.sd += dt*1.5; if (P.miring) { S.mz = Math.sin(S.t*.9)*24; S.mx = Math.sin(S.t*.63+1)*10; }
      S.p.forEach((p, i) => {
        const m = M[i], u = jr(m.x, m.z) || 1, s = i ? 1 : -1; p.ds = Math.max(0, p.ds-dt); p.cd = Math.max(0, p.cd-dt); p.bs = Math.max(0, p.bs-dt); p.cb = Math.max(0, p.cb-dt); if (m.pa && p.cd <= 0) { p.ds = .15; p.cd = .8; p.dx = m.x || m.z ? m.x/u : -s; p.dz = m.z/u; kabar(S, "sentak", p.x, 0, p.z, i); } if (m.pb && p.cb <= 0) { p.bs = 1.6; p.cb = 6; kabar(S, "besar", p.x, 0, p.z, i); }
        p.r = dekat(p.r, p.bs > 0 ? 7.4 : this.RP, dt*14); if (p.ds > 0) { p.vx = p.dx*100; p.vz = p.dz*100; } else { p.vx = dekat(p.vx, m.x/u*50, dt*16); p.vz = dekat(p.vz, m.z/u*50, dt*16); } const a = s < 0 ? -L+p.r : 1, b = s < 0 ? -1 : L-p.r, ox = p.x, oz = p.z; p.x = jp(p.x+p.vx*dt, a, b); p.z = jp(p.z+p.vz*dt, -T+p.r, T-p.r); p.nx = (p.x-ox)/dt; p.nz = (p.z-oz)/dt;
      });
      for (const c of S.c) {
        const r = S.rc; if (P.sedot) { const d = Math.max(4, jr(c.x, c.z)), f = Math.min(60, 700/d/d*8); c.vx -= c.x/d*f*dt; c.vz -= c.z/d*f*dt; } c.vx += S.mx*dt; c.vz += S.mz*dt; const re = Math.exp(-dt*(P.rc ? .3 : .16)); c.vx *= re; c.vz *= re; let v = jr(c.vx, c.vz); const mk = P.rc ? 60 : 76; if (v > mk) { c.vx *= mk/v; c.vz *= mk/v; v = mk; } c.dm = v < 5 ? c.dm+dt : 0; if (c.dm > 3.5) { c.dm = 0; c.vx = (c.x < 0 ? -1 : 1)*20*(Math.abs(c.x) > 20 ? -1 : 1); c.vz = (R()-.5)*26; }
        c.x += c.vx*dt; c.z += c.vz*dt;
        for (const [x, z, k] of P.karet || []) { const dx = c.x-x, dz = c.z-z, d = jr(dx, dz) || 1, e = r+k; if (d < e) { c.x = x+dx/d*e; c.z = z+dz/d*e; const l = c.vx*dx/d+c.vz*dz/d; if (l < 0) { c.vx -= 2*l*dx/d; c.vz -= 2*l*dz/d; const q = Math.max(38, jr(c.vx, c.vz)*1.06)/(jr(c.vx, c.vz) || 1); c.vx *= q; c.vz *= q; kabar(S, "karet", x, 0, z); } } }
        if (P.palang) { const ax = Math.cos(S.sd), az = Math.sin(S.sd), f = jp(c.x*ax+c.z*az, -P.palang, P.palang), dx = c.x-ax*f, dz = c.z-az*f, d = jr(dx, dz) || 1, e = r+1.1; if (d < e) { c.x = ax*f+dx/d*e; c.z = az*f+dz/d*e; const wx = -az*f*1.5, wz = ax*f*1.5, l = (c.vx-wx)*dx/d+(c.vz-wz)*dz/d; if (l < 0) { c.vx -= 1.9*l*dx/d; c.vz -= 1.9*l*dz/d; kabar(S, "dinding", c.x, 0, c.z); } } }
        S.p.forEach((p, i) => { const dx = c.x-p.x, dz = c.z-p.z, d = jr(dx, dz) || .01, e = r+p.r; if (d >= e) return; const nx = dx/d, nz = dz/d, l = (c.vx-p.nx)*nx+(c.vz-p.nz)*nz; c.x = p.x+nx*e; c.z = p.z+nz*e; if (l < 0) { c.vx -= 1.62*l*nx; c.vz -= 1.62*l*nz; c.k = i; kabar(S, "tok", c.x, 0, c.z, Math.min(1, -l/80)); } });
        if (Math.abs(c.z) > T-r) { const s = Math.sign(c.z); c.z = s*(T-r); if (c.vz*s > 0) { if (Math.abs(c.vz) > 6) kabar(S, "dinding", c.x, 0, c.z); c.vz *= -.92; } }
        if (Math.abs(c.x) > L-r) { const s = Math.sign(c.x), k = s < 0 ? 0 : 1; if (Math.abs(c.z-S.gz[k]) < S.gw-r*.35) { if (Math.abs(c.x) > L+r*.6) { kabar(S, "gol", c.x, 0, c.z, 1-k); menang(S, 1-k); } } else { c.x = s*(L-r); if (c.vx*s > 0) { if (Math.abs(c.vx) > 6) kabar(S, "dinding", c.x, 0, c.z); c.vx *= -.92; } } }
      }
      for (let i = 0; i < S.c.length; i++) for (let q = 0; q < i; q++) { const a = S.c[i], b = S.c[q], dx = b.x-a.x, dz = b.z-a.z, d = jr(dx, dz) || 1; if (d >= S.rc*2) continue; const o = (S.rc*2-d)/2, l = ((b.vx-a.vx)*dx+(b.vz-a.vz)*dz)/d; a.x -= dx/d*o; a.z -= dz/d*o; b.x += dx/d*o; b.z += dz/d*o; if (l < 0) { a.vx += l*dx/d; a.vz += l*dz/d; b.vx -= l*dx/d; b.vz -= l*dz/d; } }
      if (P.belah && S.c.length < 5 && (S.blh -= dt) <= 0) { S.blh = P.belah; const c = S.c[acak(S.c.length)]; S.c.push({ id:++S.id, x:c.x, z:c.z+(c.z > 0 ? -1 : 1)*S.rc*2, vx:-c.vx*.8, vz:-c.vz+8, dm:0, k:c.k }); kabar(S, "belah", c.x, 0, c.z); }
    },
    sesudah(S, dt) { for (const c of S.c) { c.x += c.vx*dt*.5; c.z += c.vz*dt*.3; c.vx *= .97; c.x = jp(c.x, -50, 50); } }
  };

  /* ----- PANJAT: naik terus, yang ketinggalan di bawah kalah ----- */
  G.panjat = {
    target:[3,5,7], bawaan:3, tahan:1, L:24, JR:6.7,
    peta:[
      { n:"Menara Batu", ket:"Naik terus, jangan sampai ketinggalan layar.", j:{} }, { n:"Tangga Awan", ket:"Awannya buyar kalau kelamaan diinjak.", j:{ retak:.6 } }, { n:"Pabrik Mainan", ket:"Pijakannya geser kiri kanan.", j:{ gerak:.65 } }, { n:"Tumpukan Kasur", ket:"Kasur merah mentalin kamu tinggi.", j:{ pegas:.35 } },
      { n:"Gunung Es", ket:"Licin, ngeremnya susah.", j:{ licin:.8 } }, { n:"Kawah Lava", ket:"Lavanya naik cepat!", laju:1.45, j:{ retak:.2 } }, { n:"Puncak Badai", ket:"Anginnya dorong ke samping.", angin:26, j:{ gerak:.15 } }, { n:"Menara Gila", ket:"Semuanya jadi satu.", laju:1.12, j:{ retak:.24, gerak:.24, pegas:.14, licin:.18 } }
    ],
    baru(m) { const S = { k:-11, ag:0, id:1, atas:0, px:0, f:[{ id:1, x:0, y:0, w:44, j:"biasa" }], p:[-1,1].map(k => ({ x:k*7, y:0, vx:0, vy:0, a:k < 0 ? 0 : Math.PI, di:0, tj:0, bf:9, ds:0, cd:0, dd:1, tn:1 })), m }; this.isi(S, 60); return S; },
    isi(S, h) { const P = this.peta[S.m]; while (S.atas < h) { S.atas += this.JR; const n = R() < .5 ? 2 : 1, x = jp(S.px+(R()*2-1)*15, -this.L+6, this.L-6); S.px = x; for (let i = 0; i < n; i++) { let q = i ? x+(x > 0 ? -1 : 1)*(15+R()*9) : x; if (Math.abs(q) > this.L-4) continue; let u = R(), j = "biasa"; for (const k in P.j) { if (u < P.j[k]) { j = k; break; } u -= P.j[k]; } const w = 12-Math.min(4, S.atas*.012)+R()*3; S.f.push({ id:++S.id, x:q, y:S.atas+(i ? (R()-.5)*1.6 : 0), w, j, x0:q, ph:R()*6.28, t:0 }); } } },
    tik(S, dt, M) {
      const P = this.peta[S.m], v = (S.t < 1.4 ? 0 : Math.min(14, 3.6+S.t*.12))*(P.laju || 1); S.k += v*dt; const tinggi = Math.max(S.p[0].y, S.p[1].y); if (tinggi > S.k+27) S.k = dekat(S.k, tinggi-27, dt*4); this.isi(S, S.k+60); S.ag = P.angin ? Math.sin(S.t*.9)*P.angin : 0;
      for (const f of S.f) { f.dx = 0; if (f.j === "gerak") { const x = jp(f.x0+Math.sin(S.t*1.4+f.ph)*8, -this.L+5, this.L-5); f.dx = x-f.x; f.x = x; } if (f.t > 0) { f.t += dt; if (f.t > .62) { f.vy = (f.vy || 0)-90*dt; f.y += f.vy*dt; f.jt = 1; } } } S.f = S.f.filter(f => f.y > S.k-14);
      S.p.forEach((p, i) => {
        const m = M[i], di = S.f.find(f => f.id === p.di && !f.jt), licin = di && di.j === "licin"; if (m.x) { p.dd = m.x; p.a = m.x > 0 ? 0 : Math.PI; } p.ds = Math.max(0, p.ds-dt); p.cd = Math.max(0, p.cd-dt); p.st = Math.max(0, (p.st || 0)-dt); p.vx = p.ds > 0 ? p.dd*64 : dekat(p.vx, p.st > 0 ? p.vx : m.x*25, dt*(licin ? 1.8 : di ? 14 : 7)); if (!di) p.vx += S.ag*dt; else if (P.angin) p.vx += S.ag*.35*dt; if (m.pb && p.cd <= 0) { p.ds = .15; p.cd = 1; kabar(S, "sentak", p.x, p.y, 0, i); }
        p.x += p.vx*dt+(di ? di.dx : 0); if (Math.abs(p.x) > this.L) { p.x = Math.sign(p.x)*this.L; p.vx *= -.3; } p.bf += dt; p.tj = di ? 0 : p.tj+dt; const naik = m.pa || m.z < 0 && !p.nz; p.nz = m.z < 0; if (naik) p.bf = 0; if (p.bf < .13 && p.tj < .1) { p.vy = 43; p.di = 0; p.tj = 9; p.bf = 9; kabar(S, "lompat", p.x, p.y, 0, i); }
        const y0 = p.y; p.vy = Math.max(-62, p.vy-96*dt); p.y += p.vy*dt; p.di = 0; if (p.vy <= 0) for (const f of S.f) { if (f.jt || Math.abs(p.x-f.x) > f.w/2+1 || y0 < f.y-.35 || p.y > f.y) continue; const keras = p.vy < -30; p.y = f.y; if (f.j === "pegas") { p.vy = 66; f.pg = 1; kabar(S, "pegas", p.x, p.y, 0, i); break; } p.vy = 0; p.di = f.id; if (keras) kabar(S, "mendarat", p.x, p.y, 0, i); if (f.j === "retak" && !f.t) { f.t = .01; kabar(S, "retak", f.x, f.y); } break; }
      });
      const [a, b] = S.p, dx = b.x-a.x, dy = b.y-a.y; if (Math.abs(dx) < 4 && Math.abs(dy) < 6.5) {
        const at = dy > 0 ? 1 : 0, u = S.p[at], l = S.p[1-at]; if (Math.abs(dy) > 4 && u.vy-l.vy < -4) { u.vy = 40; u.y = l.y+6.6; l.vy = Math.min(l.vy, -12); kabar(S, "injak", u.x, u.y, 0, at); }
        else if (Math.abs(dy) < 5) { const s = dx >= 0 ? 1 : -1, o = (4-Math.abs(dx))/2; for (const [p, q, h] of [[a,b,s],[b,a,-s]]) if (p.ds > 0 && p.dd === h && !(q.kb > S.t)) { q.vx = h*52; q.vy = Math.max(q.vy, 17); q.di = 0; q.st = .3; q.kb = S.t+.5; p.ds = 0; p.vx = 0; kabar(S, "kena", q.x, q.y+4, 0, q === a ? 0 : 1); } a.x -= s*o; b.x += s*o; }
      }
      const J = S.p.map(p => p.y < S.k-5); J.forEach((j, i) => j && kabar(S, "kecebur", S.p[i].x, S.k-5, 0, i)); if (J[0] || J[1]) menang(S, J[0] && J[1] ? (a.y === b.y ? -1 : a.y > b.y ? 0 : 1) : J[0] ? 1 : 0);
    },
    sesudah(S, dt) { S.p.forEach((p, i) => { if (i === S.menang) return; p.vy -= 60*dt; p.y = Math.max(S.k-30, p.y+p.vy*dt); }); }
  };

  /* ----- GESER: gantian meluncurkan puding, yang paling dekat tengah dapat poin ----- */
  G.geser = {
    target:[3,5,8], bawaan:5, tahan:1, hitung:1.4, L:12.5, Z0:36, ZT:-25, RUMAH:11, R:2.7, KALI:4,
    peta:[
      { n:"Meja Makan", ket:"Empat puding tiap orang. Paling dekat tengah yang dihitung." }, { n:"Meja Es", ket:"Licin banget, dorong pelan-pelan.", licin:.55 }, { n:"Pinggir Karet", ket:"Pinggirnya mantul, bisa dipakai buat belok.", karet:1 }, { n:"Tiang Garam", ket:"Ada tiang di tengah jalan. Pantulin!", tiang:[[-5.5,2,1.8],[5.5,2,1.8],[0,-9,1.8]] },
      { n:"Meja Miring", ket:"Mejanya miring ke kanan, bidik lebih ke kiri.", miring:5 }, { n:"Meja Bolong", ket:"Jangan masuk lubang.", lubang:[[-7,-4,2.9],[7,8,2.9]] }, { n:"Kipas Angin", ket:"Anginnya bolak-balik, tunggu waktu yang pas.", angin:9 }, { n:"Tumpahan Sirup", ket:"Sirupnya lengket, dorong lebih kuat.", sirup:[-6,8] }, { n:"Sasaran Kabur", ket:"Sasarannya jalan-jalan terus.", lari:1 }
    ],
    baru(m, lalu) { return { q:[], id:0, ke:0, mulai:lalu === 0 || lalu === 1 ? 1-lalu : acak(2), fase:"bidik", x:0, ar:0, kt:-1, w:0, tx:0, ag:0, sp:0, pemenang:-1 }; },
    giliran:S => (S.ke+S.mulai)%2,
    hitungan(S) { const D = S.q.filter(q => !q.jt).map(q => ({ i:q.i, d:jr(q.x-S.tx, q.z-this.ZT) })).filter(q => q.d < this.RUMAH+this.R).sort((a, b) => a.d-b.d); if (!D.length) return [-1,0]; const s = D[0].i; let n = 0; for (const q of D) { if (q.i !== s) break; n++; } return [s, n]; },
    tik(S, dt, M) {
      const P = this.peta[S.m], i = this.giliran(S), m = M[i]; if (P.lari) S.tx = Math.sin(S.t*.7)*6; if (P.angin) S.ag = Math.sin(S.t*.9)*P.angin; S.w += dt;
      if (S.fase === "bidik") { S.ar = jp(S.ar+m.x*dt*.32, -.34, .34); S.x = jp(S.x+(m.z ? -m.z : 0)*dt*9, -8, 8); if (m.a && S.kt < 0 && S.w > .25) S.kt = 0; if (S.kt >= 0) { S.kt += dt/1.35; if (!m.a || S.w > 25) { const k = this.kuat(S), v = 15+k*50; S.q.push({ id:++S.id, i, x:S.x, z:this.Z0, vx:Math.sin(S.ar)*v, vz:-Math.cos(S.ar)*v, r:R()*6, baru:1 }); S.fase = "luncur"; S.w = 0; S.kt = -1; kabar(S, "luncur", S.x, 0, this.Z0, k); } } else if (S.w > 22) { S.kt = .45; } return; }
      let gerak = false; const sp = m.b; S.sp = sp ? 1 : 0; for (const q of S.q) {
        if (q.jt) { q.jt += dt; q.y = (q.y || 0)-60*dt*q.jt; q.x += q.vx*dt; q.z += q.vz*dt; if (q.jt < .8) gerak = true; continue; } let v = jr(q.vx, q.vz); if (v < .01) continue; gerak = true; let f = 13.5*(P.licin || 1); if (P.sirup && q.z > P.sirup[0] && q.z < P.sirup[1]) f *= 2.6; if (q.baru && sp) f *= .68; const n = Math.max(0, v-f*dt); q.vx *= n/v; q.vz *= n/v; if (v > 2.5) { q.vx += ((P.miring || 0)+S.ag)*dt; } else if (n < .4) q.vx = q.vz = 0; q.x += q.vx*dt; q.z += q.vz*dt; q.r += q.vx*dt*.2;
        for (const [x, z, k] of P.tiang || []) { const dx = q.x-x, dz = q.z-z, d = jr(dx, dz) || 1; if (d < k+this.R) { q.x = x+dx/d*(k+this.R); q.z = z+dz/d*(k+this.R); const l = q.vx*dx/d+q.vz*dz/d; if (l < 0) { q.vx -= 1.8*l*dx/d; q.vz -= 1.8*l*dz/d; kabar(S, "tok", q.x, 0, q.z, .6); } } }
        for (const [x, z, k] of P.lubang || []) if (jr(q.x-x, q.z-z) < k) { q.jt = .01; kabar(S, "masuk", q.x, 0, q.z, q.i); } if (Math.abs(q.x) > this.L-(P.karet ? this.R : 0)) { if (P.karet) { q.x = Math.sign(q.x)*(this.L-this.R); q.vx *= -.85; kabar(S, "karet", q.x, 0, q.z); } else { q.jt = .01; kabar(S, "masuk", q.x, 0, q.z, q.i); } } if (q.z < -40) { q.jt = .01; kabar(S, "masuk", q.x, 0, q.z, q.i); }
      }
      const A = S.q.filter(q => !q.jt); for (let a = 0; a < A.length; a++) for (let b = 0; b < a; b++) { const p = A[a], q = A[b], dx = q.x-p.x, dz = q.z-p.z, d = jr(dx, dz) || 1; if (d >= this.R*2) continue; const o = (this.R*2-d)/2, l = ((q.vx-p.vx)*dx+(q.vz-p.vz)*dz)/d; p.x -= dx/d*o; p.z -= dz/d*o; q.x += dx/d*o; q.z += dz/d*o; if (l < 0) { const e = l*.95; p.vx += e*dx/d; p.vz += e*dz/d; q.vx -= e*dx/d; q.vz -= e*dz/d; kabar(S, "tok", (p.x+q.x)/2, 0, (p.z+q.z)/2, Math.min(1, -l/40)); } }
      if (!gerak && S.w > .4 || S.w > 14) { S.q.forEach(q => { q.vx = q.vz = 0; q.baru = 0; }); S.ke++; S.sp = 0; if (S.ke >= this.KALI*2) { const [s, n] = this.hitungan(S); menang(S, s, Math.max(1, n)); } else { S.fase = "bidik"; S.w = 0; S.kt = -1; S.x = 0; S.ar = 0; kabar(S, "ganti", 0, 0, 0, this.giliran(S)); } }
    },
    kuat:S => { const k = S.kt%2; return S.kt < 0 ? 0 : k > 1 ? 2-k : k; }, sesudah() {}
  };

  /* ----- BATA: kerja sama. Satu jaga bawah, satu jaga atas ----- */
  G.bata = {
    bareng:1, L:30, Z:31, PL:6.2, UL:5.4, UT:3.5,
    peta:[
      { n:"Pemanasan", ket:"Satu jaga bawah, satu jaga atas. Pecahin semua batanya.", p:["1111111111","1111111111","1111111111"] }, { n:"Papan Catur", ket:"Batanya selang-seling.", p:["1.2.1.2.1.","." + "1.2.1.2.1","1.2.1.2.1.",".1.2.1.2.1"] }, { n:"Hati", ket:"Buat kalian berdua.", p:[".11....11.","1221..1221","1222222221",".12222221.","..122221..","....11...."] }, { n:"Bata Meledak", ket:"Yang merah meledak kena sekitarnya.", p:["2222222222","21*2112*12","2112**2112","21*2112*12","2222222222"] },
      { n:"Tembok Besi", ket:"Yang abu-abu nggak bisa pecah. Cari celahnya.", p:["#22.22.22#","#11111111#","..*1##1*..","#11111111#","#22.22.22#"] }, { n:"Bata Goyang", ket:"Seluruh batanya geser kiri kanan.", geser:7, p:["..222222..","..1*11*1..","..222222..","..1*11*1..","..222222.."] }, { n:"Dua Bola", ket:"Langsung dua bola. Jaga sisi masing-masing!", bola:2, p:["1212121212","2121212121","1212**2121","2121212121","1212121212"] }, { n:"Benteng", ket:"Isinya keras, bobol temboknya dulu.", p:["3333333333","3........3","3.*2222*.3","3.*2222*.3","3........3","3333333333"] },
      { n:"Muter Terus", ket:"Batanya berputar pelan.", putar:.35, p:["...2222...","..211112..",".21*22*12.",".21*22*12.","..211112..","...2222..."] }, { n:"Bola Ngebut", ket:"Bolanya kencang dari awal.", laju:1.3, p:["1231231231","2*11111*22","1.######.1","22*11111*2","1321321321"] }, { n:"Ular Besi", ket:"Lorongnya berliku.", p:["2222222222","###2####2#","2222222222","#2####2###","2222222222"] }, { n:"Bos Bata", ket:"Semuanya digabung. Napas dulu.", geser:5, laju:1.15, p:["3#322223#3","2*211112*2","3132**2313","3132**2313","2*211112*2","3#322223#3"] }
    ],
    baru(m) { const P = this.peta[m], u = []; P.p.forEach((b, z) => [...b].forEach((c, x) => { if (c !== ".") u.push({ id:u.length+1, x:(x-4.5)*this.UL, z:(z-(P.p.length-1)/2)*this.UT, h:c === "#" ? 99 : c === "*" ? 1 : +c, j:c === "#" ? "besi" : c === "*" ? "bom" : "bata", h0:c === "#" ? 99 : +c || 1 }); })); const S = { u, gx:0, sd:0, nyawa:4, hilang:0, id:500, it:[], p:[0,1].map(i => ({ x:0, vx:0, w:this.PL, lb:0, cd:0, sl:0 })), b:[], total:u.filter(q => q.j !== "besi").length, m }; for (let n = 0; n < (P.bola || 1); n++) this.bola(S, n%2); return S; },
    bola(S, i) { S.b.push({ id:++S.id, x:0, z:0, vx:0, vz:0, tp:i, tw:0, api:0, k:i }); }, laju(S) { return Math.min(58, (33+S.t*.12)*(this.peta[S.m].laju || 1)); },
    tik(S, dt, M) {
      const P = this.peta[S.m]; if (P.geser) S.gx = Math.sin(S.t*.8)*P.geser; if (P.putar) S.sd = S.t*P.putar;
      S.p.forEach((p, i) => { const m = M[i]; p.vx = dekat(p.vx, m.x*58, dt*16); p.lb = Math.max(0, p.lb-dt); p.cd = Math.max(0, p.cd-dt); p.sl = Math.max(0, p.sl-dt); p.w = dekat(p.w, p.lb > 0 ? 10.5 : this.PL, dt*9); p.x = jp(p.x+p.vx*dt, -this.L+p.w, this.L-p.w); if (m.pa) { p.sl = .24; kabar(S, "ayun", p.x, 0, i ? -this.Z : this.Z, i); } if (m.pb && p.cd <= 0) { p.lb = 3; p.cd = 9; kabar(S, "besar", p.x, 0, i ? -this.Z : this.Z, i); } });
      const v = this.laju(S); for (const b of S.b) {
        if (b.tp >= 0) { const p = S.p[b.tp], s = b.tp ? 1 : -1; b.tw += dt; b.x = p.x; b.z = (b.tp ? -1 : 1)*(this.Z-2.7); if (M[b.tp].pa || b.tw > 3) { const a = (R()-.5)*.9+p.vx*.008; b.vx = Math.sin(a)*v; b.vz = s*Math.cos(a)*v; b.k = b.tp; b.tp = -1; kabar(S, "lepas", b.x, 0, b.z); } continue; }
        b.api = Math.max(0, b.api-dt); const l = jr(b.vx, b.vz) || 1, q = v*(b.api > 0 ? 1.45 : 1)/l; b.vx *= q; b.vz *= q; if (Math.abs(b.vz) < v*.34) { b.vz = (b.vz < 0 ? -1 : 1)*v*.36; } b.x += b.vx*dt; b.z += b.vz*dt; if (Math.abs(b.x) > this.L-1.5) { b.x = Math.sign(b.x)*(this.L-1.5); b.vx = -Math.sign(b.x)*Math.abs(b.vx); kabar(S, "dinding", b.x, 0, b.z); }
        S.p.forEach((p, i) => { const pz = i ? -this.Z : this.Z, s = i ? -1 : 1; if (b.vz*s > 0 && Math.abs(b.z-pz) < 2.6 && Math.abs(b.x-p.x) < p.w+1.4) { const o = (b.x-p.x)/(p.w+1.4), a = o*1.05; b.vx = Math.sin(a)*v; b.vz = -s*Math.cos(a)*v; b.z = pz-s*2.6; b.k = i; if (p.sl > 0) { b.api = 1.3; kabar(S, "smes", b.x, 0, b.z, i); } else kabar(S, "tok", b.x, 0, b.z, .5); } });
        const c = Math.cos(S.sd), s = Math.sin(S.sd), X = b.x-S.gx, lx = X*c+b.z*s, lz = -X*s+b.z*c; for (const u of S.u) { const qx = jp(lx, u.x-this.UL/2+.1, u.x+this.UL/2-.1), qz = jp(lz, u.z-this.UT/2+.1, u.z+this.UT/2-.1), dx = lx-qx, dz = lz-qz; if (dx*dx+dz*dz > 1.5*1.5) continue; const d = jr(dx, dz); let nx, nz; if (d > .001) { nx = dx/d; nz = dz/d; } else { nx = 0; nz = lz > u.z ? 1 : -1; } const wx = nx*c-nz*s, wz = nx*s+nz*c, e = b.vx*wx+b.vz*wz, tembus = b.api > 0 && u.j !== "besi"; if (!tembus) { b.x += wx*(1.52-d); b.z += wz*(1.52-d); if (e < 0) { b.vx -= 2*e*wx; b.vz -= 2*e*wz; } } this.pukul(S, u, tembus ? 3 : 1, b.k); break; }
      }
      S.b = S.b.filter(b => { if (Math.abs(b.z) < this.Z+6) return true; kabar(S, "kecebur", b.x, 0, b.z, b.z > 0 ? 0 : 1); return false; }); if (!S.b.length) { S.nyawa--; S.hilang++; if (S.nyawa <= 0) return tamat(S, false, 0, [[S.total-S.u.filter(u => u.j !== "besi").length+"/"+S.total, "bata pecah"]]); this.bola(S, S.hilang%2); kabar(S, "nyawa"); }
      S.it = S.it.filter(o => { o.z += o.s*13*dt; const p = S.p[o.s > 0 ? 0 : 1]; if (Math.abs(Math.abs(o.z)-this.Z) < 2.4 && Math.abs(o.x-p.x) < p.w+2) { if (o.j === "bola") for (const b of S.b.filter(b => b.tp < 0).slice(0, 2)) if (S.b.length < 6) S.b.push({ ...b, id:++S.id, vx:-b.vx+6 }); if (o.j === "lebar") p.lb = 8; if (o.j === "api") S.b.forEach(b => b.api = 4); if (o.j === "nyawa") S.nyawa = Math.min(5, S.nyawa+1); kabar(S, "ambil", o.x, 0, o.z, o.s > 0 ? 0 : 1); return false; } return Math.abs(o.z) < this.Z+5; });
      const sisa = S.u.filter(u => u.j !== "besi"); if (!sisa.length) return tamat(S, true, S.hilang === 0 ? 3 : S.hilang < 3 ? 2 : 1, [[S.hilang, "bola hilang"], [Math.round(S.t)+" dtk", "waktunya"]]); if (sisa.length <= 3 && S.t > 40 && (S.bt = (S.bt || 0)+dt) > 14) { S.bt = 0; S.b.filter(b => b.tp < 0).forEach(b => { b.api = 2.5; const u = sisa[0], c = Math.cos(S.sd), s = Math.sin(S.sd), tx = u.x*c-u.z*s+S.gx, tz = u.x*s+u.z*c, l = jr(tx-b.x, tz-b.z) || 1; b.vx = (tx-b.x)/l*v; b.vz = (tz-b.z)/l*v; }); kabar(S, "bantu"); }
    },
    pukul(S, u, n, k) { const c = Math.cos(S.sd), s = Math.sin(S.sd), x = u.x*c-u.z*s+S.gx, z = u.x*s+u.z*c; if (u.j === "besi") { kabar(S, "besi", x, 0, z); return; } u.h -= n; u.kn = 1; if (u.h > 0) { kabar(S, "retak", x, 0, z, u.h); return; } if (!S.u.includes(u)) return; S.u = S.u.filter(q => q !== u); kabar(S, u.j === "bom" ? "duar" : "pecah", x, 0, z, u.h0); if (u.j === "bom") S.u.filter(q => Math.abs(q.x-u.x) < this.UL*1.4 && Math.abs(q.z-u.z) < this.UT*1.4 && q.j !== "besi").forEach(q => this.pukul(S, q, 2, k)); else if (R() < .13 && S.it.length < 3) { const r = R(); S.it.push({ id:++S.id, x, z, s:k ? -1 : 1, j:r < .42 ? "bola" : r < .7 ? "lebar" : r < .92 ? "api" : "nyawa" }); } },
    sesudah() {}
  };

  /* ----- SOFA: kerja sama. Angkut perabot dari kamar sampai ke truk tanpa penyok ----- */
  const B = { sofa:[13,6], lemari:[15,5], piano:[14,8.5], kasur:[19,5], meja:[10,8] };
  G.sofa = {
    bareng:1, L:46, T:31, BARANG:B, LAJU:19,
    peta:[   // w tembok, r barang rendah (bisa dilewati kalau diangkat tinggi) [x,z,lebar,panjang] dari pojok; k kucing; es licin; pt pintu geser; bn lantai berjalan
      { n:"Dari Kamar", ket:"Satu orang pegang satu ujung. Bawa ke truk.", b:"sofa", m:[-34,0,1.57], g:[29,-11,17,22], w:[[-6,-31,4,22],[-6,9,4,22]], waktu:25 },
      { n:"Belok Dua Kali", ket:"Putar dulu sebelum nyangkut.", b:"sofa", m:[-36,-16,0], g:[28,-31,18,20], w:[[-18,-31,4,40],[8,-9,4,40]], waktu:35 },
      { n:"Karpet Mainan", ket:"Mainannya di lantai. Tahan Angkat berdua buat lewat di atasnya.", b:"sofa", m:[-35,0,1.57], g:[30,-12,16,24], w:[[-14,-31,4,20],[-14,11,4,20],[12,-31,4,16],[12,7,4,24]], r:[[-22,-11,5,22],[3,-15,5,24]], waktu:30 },
      { n:"Lorong Sempit", ket:"Lorongnya pas-pasan. Pelan aja.", b:"lemari", m:[-34,-21,0], g:[27,11,19,20], w:[[-46,-10,52,5],[19,-31,27,5],[-14,-5,4,20],[19,-9,4,20]], waktu:35 },
      { n:"Kucing Lewat", ket:"Kucingnya mondar-mandir. Tunggu, atau angkat tinggi.", b:"sofa", m:[-36,0,1.57], g:[30,-11,16,22], w:[[-20,-31,4,18],[-20,13,4,18],[8,-31,4,20],[8,9,4,22]], k:[[-8,-24,-8,24,5],[20,24,20,-24,4]], waktu:32 },
      { n:"Habis Dipel", ket:"Lantainya basah, badan kalian ikut meluncur.", b:"meja", m:[-36,-18,0], g:[28,12,18,19], w:[[-20,-31,4,36],[4,-6,4,37]], es:[[-46,-31,92,62]], waktu:38 },
      { n:"Pintu Otomatis", ket:"Pintunya buka tutup sendiri. Lihat waktunya.", b:"sofa", m:[-36,0,1.57], g:[30,-11,16,22], w:[[-16,-31,4,21],[-16,10,4,21],[12,-31,4,21],[12,10,4,21]], pt:[[-16,-10,4,20,0],[12,-10,4,20,2.2]], waktu:34 },
      { n:"Piano Nenek", ket:"Berat dan lebar. Jangan sampai kebentur, ini antik.", b:"piano", berat:1.7, m:[-34,18,0], g:[27,-31,19,21], w:[[-18,-7,4,38],[6,-31,4,38]], r:[[-13,-5,18,5]], waktu:55 },
      { n:"Lantai Berjalan", ket:"Lantainya geser. Lawan arusnya barengan.", b:"sofa", m:[-36,0,1.57], g:[30,10,16,21], w:[[-20,-31,4,20],[-20,9,4,22],[14,-31,4,42]], bn:[[-15,-31,28,30,0,-7],[-15,1,28,30,0,7]], waktu:34 },
      { n:"Kasur Pengantin", ket:"Panjang banget. Masuknya harus lurus.", b:"kasur", m:[-34,-10,1.57], g:[25,-13,21,26], w:[[-20,-31,4,40],[-20,24,4,7],[2,-31,4,14],[2,-1,4,32]], waktu:42 },
      { n:"Rumah Kucing", ket:"Kucingnya empat, mainannya banyak.", b:"meja", m:[-37,20,0], g:[30,-31,16,20], w:[[-22,-14,4,45],[0,-31,4,40]], r:[[-46,-4,24,5],[-18,-16,18,5],[4,4,18,5]], k:[[-11,-26,-11,26,6],[12,26,12,-26,5],[-34,-26,-26,-10,4],[22,20,22,-24,5]], waktu:52 },
      { n:"Pindahan Terakhir", ket:"Semuanya digabung. Kompak ya!", b:"sofa", m:[-35,-20,0], g:[30,11,16,20], w:[[-24,-31,4,38],[-4,-9,4,40],[16,-31,4,40]], r:[[-46,-2,22,5]], pt:[[16,9,4,22,0]], k:[[-12,26,-12,-24,5]], es:[[0,-31,16,62]], waktu:50 }
    ],
    baru(m) { const P = this.peta[m], [x, z, h] = P.m; return { x, z, h, vx:0, vz:0, vh:0, tg:0, kon:100, bt:0, kb:0, waktu:P.waktu*2.6, p:[-1,1].map(s => ({ a:0, ub:0, x:0, z:0 })), k:(P.k || []).map(() => ({ x:0, z:0, a:0, tk:0 })), pt:(P.pt || []).map(() => 0), di:0 }; },
    titik(S, b = B[this.peta[S.m].b]) { const [L, W] = b, c = Math.cos(S.h), s = Math.sin(S.h), T = [], n = 4; for (let i = 0; i <= n; i++) for (const w of [-1,1]) T.push([(i/n-.5)*L, w*W/2]); T.push([-L/2,0], [L/2,0]); for (const e of [-1,1]) for (const q of [[e*(L/2+3.4),0],[e*(L/2+2),1.6],[e*(L/2+2),-1.6]]) T.push(q); return T.map(([u, v]) => [S.x+u*c-v*s, S.z+u*s+v*c]); },
    tembok(S) { const P = this.peta[S.m], L = this.L, T = this.T, H = [[-L-9,-T-9,9,T*2+18],[L,-T-9,9,T*2+18],[-L,-T-9,L*2,9],[-L,T,L*2,9], ...P.w]; (P.pt || []).forEach((p, i) => { const b = S.pt[i]*(p[3]/2); if (p[3]/2-b > .3) H.push([p[0], p[1], p[2], p[3]/2-b], [p[0], p[1]+p[3]/2+b, p[2], p[3]/2-b]); }); if (S.tg < .8) H.push(...(P.r || []).map(q => [...q, 1])); return H; },
    tik(S, dt, M) {
      const P = this.peta[S.m], [L, W] = B[P.b], br = P.berat || 1, u = [Math.cos(S.h), Math.sin(S.h)]; S.waktu -= dt; S.kb = Math.max(0, S.kb-dt); (P.pt || []).forEach((p, i) => { const f = Math.sin((S.t+p[4])*1.05); S.pt[i] = jp(f*1.9+.75, 0, 1); });
      S.tg = jp(S.tg+(M[0].b && M[1].b ? 3.4 : -4)*dt, 0, 1); const es = (P.es || []).some(([x, z, l, t]) => S.x > x && S.x < x+l && S.z > z && S.z < z+t), v = this.LAJU*(1-S.tg*.45)/br, U = M.map(m => { const d = jr(m.x, m.z) || 1, k = v*(m.a ? 1.55 : 1); return [m.x/d*k, m.z/d*k]; }), k = dt*(es ? 1.1 : 7/br); S.vx = dekat(S.vx, (U[0][0]+U[1][0])/2, k); S.vz = dekat(S.vz, (U[0][1]+U[1][1])/2, k); const l = L+4, w = ((U[1][1]-U[0][1])*u[0]-(U[1][0]-U[0][0])*u[1])/l; S.vh = dekat(S.vh, w, k*1.3);
      let bx = 0, bz = 0; for (const [x, z, a, b, vx, vz] of P.bn || []) if (S.x > x && S.x < x+a && S.z > z && S.z < z+b) { bx = vx; bz = vz; } S.x += (S.vx+bx)*dt; S.z += (S.vz+bz)*dt; S.h += S.vh*dt;
      const H = this.tembok(S); let kena = 0, tx = 0, tz = 0, rd = 0; for (let n = 0; n < 5; n++) { let ada = false; for (const [x, z] of this.titik(S)) for (const [a, b, c, d, r] of H) { if (x <= a || x >= a+c || z <= b || z >= b+d) continue; const e = [x-a, a+c-x, z-b, b+d-z], m = Math.min(...e), j = e.indexOf(m), nx = j === 0 ? -1 : j === 1 ? 1 : 0, nz = j === 2 ? -1 : j === 3 ? 1 : 0, rx = x-S.x, rz = z-S.z, vn = (S.vx-S.vh*rz)*nx+(S.vz+S.vh*rx)*nz; ada = true; S.x += nx*m*.6; S.z += nz*m*.6; S.h += (rx*nz-rz*nx)*m*.007; if (vn < 0) { if (-vn > kena) { kena = -vn; tx = x; tz = z; rd = r; } S.vx -= nx*vn*.7; S.vz -= nz*vn*.7; S.vh -= (rx*nz-rz*nx)*vn*.006; } } if (!ada) break; }
      if (kena > 7.5 && S.kb <= 0) { S.kb = .45; S.bt++; const r = Math.min(20, (kena-4)*.75); S.kon -= r; kabar(S, rd ? "mainan" : "bentur", tx, 2, tz, r/20); }
      (P.k || []).forEach(([x0, z0, x1, z1, lm], i) => { const c = S.k[i], f = (1-Math.cos((S.t+i*1.7)/lm*Math.PI))/2, ox = c.x, oz = c.z; c.x = x0+(x1-x0)*f; c.z = z0+(z1-z0)*f; if (jr(c.x-ox, c.z-oz) > .001) c.a = Math.atan2(c.z-oz, c.x-ox); c.tk = Math.max(0, c.tk-dt); const dx = c.x-S.x, dz = c.z-S.z, a = Math.abs(dx*u[0]+dz*u[1])-L/2-3, b = Math.abs(-dx*u[1]+dz*u[0])-W/2; if (a < 1.4 && b < 1.4 && S.tg < .7 && c.tk <= 0) { c.tk = 1.6; S.kon -= 12; S.bt++; kabar(S, "meong", c.x, 2, c.z); } });
      S.p.forEach((p, i) => { const s = i ? 1 : -1, m = M[i]; p.x = S.x+u[0]*s*(L/2+2.2); p.z = S.z+u[1]*s*(L/2+2.2); p.a = Math.atan2(-u[1]*s, -u[0]*s); p.ub = dekat(p.ub, m.b ? 1 : 0, dt*10); });
      const g = P.g, dalam = this.titik(S).every(([x, z]) => x > g[0]-.5 && x < g[0]+g[2]+.5 && z > g[1]-.5 && z < g[1]+g[3]+.5); S.di = dalam ? S.di+dt : 0; const catat = [[Math.max(0, Math.round(S.kon))+"%", "masih mulus"], [Math.round(S.t)+" dtk", "waktunya"], [S.bt, "kali nyenggol"]]; if (S.di > .5) return tamat(S, true, 1+(S.kon >= 60 ? 1 : 0)+(S.t <= P.waktu && S.kon >= 30 ? 1 : 0), catat); if (S.kon <= 0) { S.kon = 0; kabar(S, "hancur", S.x, 3, S.z); tamat(S, false, 0, catat); } else if (S.waktu <= 0) tamat(S, false, 0, catat);
    },
    sesudah() {}
  };

  const RAMAI = { G, menang, kabar, tamat, alat:{ R, jp, jr, dekat, acak },
    baru(g, m, lalu) { const S = G[g].baru(m, lalu); Object.assign(S, { g, m, ev:[], t:0, hitung:G[g].hitung || 2.1, menang:undefined, akhir:0 }); return S; },
    tik(S, dt, M) { const g = G[S.g]; if (S.hitung > 0) { const a = Math.ceil(S.hitung/.7); S.hitung -= dt; const b = Math.ceil(S.hitung/.7); if (S.hitung <= 0) kabar(S, "mulai"); else if (a !== b || !S.hb) { S.hb = 1; kabar(S, "hitung"); } return; } S.t += dt; if (S.menang === undefined) g.tik(S, dt, M); else { S.akhir += dt; if (g.sesudah) g.sesudah(S, dt); } }
  };
  if (typeof module !== "undefined") module.exports = RAMAI; else luar.RAMAI = RAMAI;
})(typeof window !== "undefined" ? window : globalThis);
