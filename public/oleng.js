/* ===== KAPAL OLENG: aturan main, dua orang di satu laptop. Tidak menyentuh layar, supaya bisa diuji sendiri. =====
   x: kiri (-) ke kanan (+), z: haluan (-) ke buritan (+). th: miring, -1 dan 1 berarti hampir terbalik. */
(function (akar) {
  const R = Math.random, jepit = (v, a, b) => Math.max(a, Math.min(b, v)), acak = L => L[R()*L.length|0], jarak = (a, b) => Math.hypot(a.x-b.x, a.z-b.z);
  const lebar = z => z >= -4 ? 23 : 23*Math.sqrt(Math.max(.05, 1-.85*((-4-z)/17)**2)), Z0 = -20, Z1 = 17;
  const TEMPAT = { papan:{ x:-10, z:14 }, bola:{ x:10, z:14 }, ember:{ x:0, z:-16.5 }, pompa:{ x:-8, z:1 }, kemudi:{ x:0, z:12 }, tiang:{ x:0, z:-5 } };
  const PEGANG = [{ x:0, z:-5 }, { x:-19.5, z:12 }, { x:19.5, z:12 }, { x:0, z:12 }];
  const PADAT = [[0,-5,1.7], [-10,14.4,2.6], [10,14.4,2.6], [0,-17,2], [-8,1,1.6], [0,13,1.6]];
  // tiap bahaya: [muncul pertama, jeda, goyangan jeda]
  const LEVEL = [
    { n:"Belajar Berlayar", ket:"Tambal bocor, pompa air, dan jaga kapal tetap rata.", lama:85, tema:0, tong:3, batas:3, bocor:[6,10,3], angin:[34,20,4] },
    { n:"Sarang Gurita", ket:"Gurita narik kapal dari samping. Isi meriam, bidik, tembak.", lama:110, tema:1, tong:3, batas:4, bocor:[12,14,4], gurita:[5,19,4], angin:[50,24,5] },
    { n:"Badai Petir", ket:"Petir bikin kebakaran, ombak besar nyapu geladak. Siapkan ember dan pegangan.", lama:120, badai:1, tema:2, tong:4, batas:4, bocor:[15,16,4], petir:[6,14,4], ombak:[24,29,4], angin:[14,20,5] },
    { n:"Selat Karang", ket:"Harus ada yang pegang kemudi. Awas bajak laut.", lama:125, tema:3, tong:3, batas:3, bocor:[20,20,5], karang:[6,20,3], bajak:[17,38,5], gurita:[62,50,6], angin:[32,34,5] },
    { n:"Raja Gurita", ket:"Kalahkan rajanya. Tembak sampai dia kapok.", lama:0, badai:1, tema:4, tong:3, batas:3, bocor:[16,24,5], petir:[38,34,6], ombak:[48,46,6], angin:[26,32,6], raja:12 },
    { n:"Laut Pagi", ket:"Tenang tapi anginnya nakal. Tongnya banyak, gotong ke sisi yang naik.", lama:115, tema:5, tong:4, batas:4, bocor:[7,8,3], angin:[10,13,3] },
    { n:"Dikejar Bajak", ket:"Kapal bajak datang terus. Meriam jangan sampai kosong.", lama:120, tema:6, tong:3, batas:4, bocor:[12,11,4], bajak:[6,24,4], angin:[30,28,5] },
    { n:"Malam Petir", ket:"Gelap, petir di mana-mana. Satu pegang ember, satu pegang papan.", lama:125, tema:7, tong:3, batas:4, bocor:[18,17,4], petir:[5,12,3], ombak:[34,32,5], angin:[20,26,5], badai:1 },
    { n:"Selat Gila", ket:"Karang, gurita, dan ombak sekaligus.", lama:130, tema:8, tong:3, batas:3, bocor:[18,19,5], karang:[7,18,3], gurita:[26,34,5], ombak:[44,42,6], angin:[34,36,6] },
    { n:"Raja Mengamuk", ket:"Rajanya balik lagi, bawa bajak laut dan badai.", lama:0, tema:9, tong:3, batas:3, bocor:[14,22,5], petir:[30,32,6], ombak:[52,44,6], bajak:[44,58,8], angin:[22,32,6], raja:15, badai:1 }
  ];
  const ada = (S, j) => S.ms.filter(m => m.j === j && !m.kabur).length;
  function baru(l, mudah = 0) {                    // mudah: berapa kali sudah gagal di sini (0-3)
    const L = LEVEL[l], S = { l, mudah:Math.min(3, mudah), t:0, fase:"main", sebab:null, th:0, vt:0, gawat:0, air:0, puncak:0, maju:0, id:0, ev:[], bk:[], ap:[], br:[], ms:[], pl:[], kl:[], tg:[], om:null, an:null, kx:0, vk:0, setir:0, jadwal:{}, hit:0, stat:{ tambal:0, tembak:0, siram:0, tolong:0 },
      p:[0,1].map(i => ({ x:i ? 6 : -6, z:6, a:-1.57, vx:0, vz:0, bawa:null, kerja:null, laut:null, st:0, b0:null, a0:false, kb:0 })), mr:[-1,1].map(s => ({ s, x:s*20, z:2, sd:0, isi:0, siap:0 })) };
    [[-17,-5],[-17,7],[15,-2],[8,6]].slice(0, L.tong).forEach(([x, z]) => S.br.push({ id:++S.id, j:"tong", x, z, h:0, vx:0, vz:0, vh:0, t:0 }));
    for (const k of ["bocor","angin","gurita","petir","ombak","karang","bajak"]) if (L[k]) S.jadwal[k] = L[k][0];
    if (L.raja) { S.raja = { hp:L.raja-S.mudah*2, maks:L.raja-S.mudah*2, s:R() < .5 ? -1 : 1, jeda:4 }; } return S;
  }
  const kabar = (S, j, x = 0, z = 0, k = 0) => S.ev.push([j, x, z, k]);
  function bocorkan(S, x, z) { if (S.bk.length >= 6) return; if (x === undefined) for (let n = 0; n < 12; n++) { z = -13+R()*22; x = (R()*2-1)*(lebar(z)-5); if (!PADAT.some(q => Math.hypot(q[0]-x, q[1]-z) < q[2]+3) && !S.bk.some(b => Math.hypot(b.x-x, b.z-z) < 6)) break; } z = jepit(z, -14, 13); x = jepit(x, 4-lebar(z), lebar(z)-4); for (const q of PADAT) { const d = Math.hypot(x-q[0], z-q[1]) || .01, m = q[2]+2.4; if (d < m) { x = q[0]+(x-q[0])/d*m; z = q[1]+(z-q[1])/d*m; } } S.bk.push({ id:++S.id, x, z, k:0 }); kabar(S, "bocor", x, z); }
  function nyalakan(S, x, z) { if (S.ap.length >= 5) return; z = jepit(z, -13, 12); x = jepit(x, 4-lebar(z), lebar(z)-4); S.ap.push({ id:++S.id, x, z, b:.35, t:0 }); }
  function pusingkan(S, p, l) { if (p.laut || p.st > 0 || p.kb > 0) return; p.st = l; p.kb = l+1; p.kerja = null; if (p.bawa) jatuhkan(S, p, 6); kabar(S, "pusing", p.x, p.z); }
  function jatuhkan(S, p, v, b) { const j = p.bawa; if (!j) return; p.bawa = null; const o = { id:++S.id, j, x:p.x+Math.cos(p.a)*2.2, z:p.z+Math.sin(p.a)*2.2, h:4, vx:Math.cos(p.a)*v+p.vx*.3, vz:Math.sin(p.a)*v+p.vz*.3, vh:v > 10 ? 15 : 5, t:0, dari:S.p.indexOf(p) }; if (b) { o.h = 0; o.vh = o.vx = o.vz = 0; o.x = p.x+Math.cos(p.a)*3.4; o.z = p.z+Math.sin(p.a)*3.4; } S.br.push(o); const L = S.br.filter(q => q.j !== "tong"); if (L.length > 9) S.br.splice(S.br.indexOf(L[0]), 1); }

  /* apa yang terjadi kalau orang ini menekan Aksi sekarang */
  function pilih(S, i) {
    const p = S.p[i], q = S.p[1-i], L = []; if (p.laut || p.st > 0) return null; const tb = (j, t, teks, x, z, r, o = {}) => { const d = Math.hypot(p.x-x, p.z-z); if (d < r) L.push({ j, tahan:t, teks, x, z, d:d+(o.u || 0), ...o }); };
    if (q.laut && p.bawa !== "tong" && Math.abs(p.x) > lebar(p.z)-7 && Math.sign(p.x) === q.laut.s) return { j:"tolong", tahan:1, teks:"Tarik", x:p.x, z:p.z, d:0 };
    if (S.om && S.om.z < 26) { for (const g of PEGANG) tb("pegang", 1, "Pegangan", g.x, g.z, 6, g); if (L.length) return L.sort((a, b) => a.d-b.d)[0]; }
    if (p.bawa === "tong") return { j:"taruh", teks:"Taruh", x:p.x, z:p.z, d:0 };
    if (p.bawa === "papan") for (const b of S.bk) tb("tambal", 1, "Tambal", b.x, b.z, 4.4, { id:b.id });
    if (p.bawa === "ember") for (const a of S.ap) tb("siram", 0, "Siram", a.x, a.z, 7, { id:a.id });
    S.mr.forEach((m, k) => { const o = S.p[1-i].kerja; if (m.isi) { if (!(o && o.j === "bidik" && o.id === k)) tb("bidik", 1, "Bidik", m.x-m.s*2, m.z, 5, { id:k }); } else if (p.bawa === "bola") tb("isi", 0, "Isi", m.x-m.s*2, m.z, 5.4, { id:k }); });
    if (!p.bawa) {
      for (const b of S.br) if (b.h < 1.5) tb("ambil", 0, b.j === "tong" ? "Angkat" : "Ambil", b.x, b.z, b.j === "tong" ? 4.2 : 3.4, { id:b.id });
      tb("sumber", 0, "Papan", TEMPAT.papan.x, TEMPAT.papan.z, 5.2, { b:"papan" }); if (S.ms.length || S.raja || LEVEL[S.l].gurita || LEVEL[S.l].bajak) tb("sumber", 0, "Bola", TEMPAT.bola.x, TEMPAT.bola.z, 5.2, { b:"bola" }); if (LEVEL[S.l].petir) tb("sumber", 0, "Isi ember", TEMPAT.ember.x, TEMPAT.ember.z, 5, { b:"ember" });
      if (S.air > .5) tb("pompa", 1, "Pompa", TEMPAT.pompa.x, TEMPAT.pompa.z, 4.6);
      if (LEVEL[S.l].karang && !(q.kerja && q.kerja.j === "kemudi")) tb("kemudi", 1, "Kemudi", TEMPAT.kemudi.x, TEMPAT.kemudi.z, 4.6); const k = q.kerja; if (k && k.j === "tambal") { const b = S.bk.find(b => b.id === k.id); if (b) tb("tambal", 1, "Bantu", b.x, b.z, 4.8, { id:b.id, u:-3 }); }
    }
    return L.sort((a, b) => a.d-b.d)[0] || null;
  }
  function tekan(S, i) {
    const p = S.p[i], k = pilih(S, i); if (!k) return; if (k.tahan) { p.kerja = { ...k, t:0 }; if (k.j === "bidik") S.mr[k.id].sd = jepit(S.mr[k.id].sd, -.95, .95); kabar(S, "pegang", p.x, p.z); return; }
    if (k.j === "taruh") { jatuhkan(S, p, 0, 1); kabar(S, "taruh", p.x, p.z); }
    if (k.j === "ambil") { const b = S.br.find(q => q.id === k.id); if (b) { S.br.splice(S.br.indexOf(b), 1); p.bawa = b.j; kabar(S, "ambil", p.x, p.z); } }
    if (k.j === "sumber") { p.bawa = k.b; kabar(S, k.b === "ember" ? "ciduk" : "ambil", p.x, p.z); }
    if (k.j === "isi") { S.mr[k.id].isi = 1; p.bawa = null; kabar(S, "isi", S.mr[k.id].x, S.mr[k.id].z); }
    if (k.j === "siram") { p.bawa = null; siram(S, k.x, k.z); }
  }
  function siram(S, x, z) { kabar(S, "siram", x, z); S.ap = S.ap.filter(a => { if (Math.hypot(a.x-x, a.z-z) > 6.5) return true; S.stat.siram++; kabar(S, "padam", a.x, a.z); return false; }); }
  function tembakan(S, k) { const m = S.mr[k]; m.isi = 0; m.siap = .5; S.pl.push({ id:++S.id, x:m.x+m.s*4, z:m.z+Math.sin(m.sd)*4, y:4, vx:Math.cos(m.sd)*m.s*62, vz:Math.sin(m.sd)*62, vy:9, dari:1 }); S.vt -= m.s*.16; kabar(S, "tembak", m.x+m.s*4, m.z, m.s); }
  function lukai(S, m) { m.hp--; m.kena = .5; S.hit++; S.stat.tembak++; kabar(S, "kena", m.x, m.z, m.j === "raja" ? 1 : 0); if (m.j === "raja") { S.raja.hp--; S.maju = 1-S.raja.hp/S.raja.maks; if (S.raja.hp <= 0) { m.kabur = 1; m.t = 0; } } if (m.hp <= 0 && !m.kabur) { m.kabur = 1; m.t = 0; kabar(S, "usir", m.x, m.z, m.j === "raja" ? 1 : 0); } }
  const ambang = (S, z) => S.tg.some(t => Math.abs(t.z-z) < 6);

  function musuh(S, dt) {
    for (const m of S.ms) {
      m.t += dt; m.kena = Math.max(0, (m.kena || 0)-dt); if (m.kabur) continue; const siap = m.t > 1.4;
      if (m.j === "bajak") { m.z = m.z0+Math.sin(m.t*.35)*9; if (m.t > 26) { m.kabur = 1; m.t = 0; kabar(S, "pergi", m.x, m.z); continue; } }
      if (siap && (m.cd -= dt) <= 0) {
        if (m.j === "bajak") { m.cd = 5.5+R()*2; const z = -10+R()*20, x = (R()*2-1)*15; S.tg.push({ id:++S.id, j:"bola", x, z, r:3.6, t:0, l:1.7, dx:m.x, dz:m.z }); kabar(S, "bajak", m.x, m.z, m.s); }
        else { const B = m.j === "raja", n = B ? 2 : 1; m.cd = B ? 6 : 5.6+R()*1.6; for (let k = 0; k < n; k++) { const z = jepit(m.z+(k ? (R() < .5 ? -1 : 1)*(8+R()*4) : (R()-.5)*9), -12, 12), p = acak(S.p.filter(p => !p.laut && Math.sign(p.x) === m.s)), x = p && !k ? jepit(p.x, -19, 19) : m.s*(7+R()*11); if (!ambang(S, z)) S.tg.push({ id:++S.id, j:"hantam", x, z, r:B ? 4.2 : 3.7, t:0, l:1.25, s:m.s, dx:m.x, dz:m.z, m:m.id }); } }
      }
      if (m.j === "raja" && (m.hp <= 0 || m.t > 24)) { m.kabur = 1; m.t = 0; }
    }
    S.ms = S.ms.filter(m => !(m.kabur && m.t > 1.6));
    if (S.raja && S.raja.hp > 0 && !ada(S, "raja") && (S.raja.jeda -= dt) <= 0) { S.raja.jeda = 3.2; S.raja.s *= -1; const s = S.raja.s; S.ms.push({ id:++S.id, j:"raja", s, x:s*35, z:-8+R()*14, hp:Math.min(2, S.raja.hp), t:0, cd:2 }); kabar(S, "raja", s*35, 0, s); }
    for (const t of S.tg) { t.t += dt; if (t.t < t.l) continue; t.mati = 1; if (t.m && !S.ms.some(m => m.id === t.m && !m.kabur)) continue; kabar(S, "hantam", t.x, t.z, t.j === "bola" ? 1 : 0); S.vt += Math.sign(t.x)*.2; for (const p of S.p) if (!p.laut && jarak(p, t) < t.r+1) pusingkan(S, p, 1.4); if (t.j === "bola" || R() < .4) bocorkan(S, t.x, t.z); }
    S.tg = S.tg.filter(t => !t.mati);
    for (const b of S.pl) { const xl = b.x; b.x += b.vx*dt; b.z += b.vz*dt; b.vy -= 26*dt; b.y += b.vy*dt; for (const m of S.ms) { if (m.kabur || Math.sign(b.x) !== m.s || (xl-m.x)*(b.x-m.x) > 0 && Math.abs(b.x-m.x) > 2) continue; if (Math.abs(b.z-m.z) < (m.j === "raja" ? 7.5 : 6)) { b.mati = 1; lukai(S, m); break; } } if (!b.mati && b.y < -7) { b.mati = 1; kabar(S, "cebur", b.x, b.z); } } S.pl = S.pl.filter(b => !b.mati);
  }
  function kejadian(S, dt) {
    const L = LEVEL[S.l], ribut = S.bk.length+S.ap.length+ada(S, "gurita")*1.5+ada(S, "bajak"), akhir = L.lama && S.t > L.lama-8;
    for (const k in S.jadwal) {
      if ((S.jadwal[k] -= dt) > 0 || akhir) continue; const [, j, g] = L[k]; if (k !== "angin" && k !== "karang" && ribut >= L.batas+(S.t > 60 ? 1 : 0)) { S.jadwal[k] = 2.5; continue; } S.jadwal[k] = (j+(R()*2-1)*g)*(1+S.mudah*.14);
      if (k === "bocor") bocorkan(S);
      if (k === "angin") { S.an = { s:S.an ? -S.an.s : acak([-1,1]), t:0, l:6.5 }; kabar(S, "angin", 0, 0, S.an.s); }
      if (k === "gurita") { const s = ada(S, "gurita") ? -S.ms.find(m => m.j === "gurita").s : acak([-1,1]); if (ada(S, "gurita") > 1 || S.ms.some(m => m.s === s && !m.kabur)) { S.jadwal[k] = 4; continue; } S.ms.push({ id:++S.id, j:"gurita", s, x:s*31.5, z:-9+R()*18, hp:2, t:0, cd:3.4 }); kabar(S, "gurita", s*31.5, 0, s); }
      if (k === "bajak") { const s = S.ms.some(m => m.s === 1) ? -1 : 1; if (S.ms.some(m => m.s === s)) { S.jadwal[k] = 5; continue; } S.ms.push({ id:++S.id, j:"bajak", s, x:s*38, z0:0, z:0, hp:2, t:0, cd:2 }); kabar(S, "layar", s*38, 0, s); }
      if (k === "petir") { let z = -9+R()*18, x = (R()*2-1)*16; S.kl.push({ id:++S.id, x, z, t:0 }); kabar(S, "awas", x, z); }
      if (k === "ombak") { if (S.om) continue; S.om = { z:-120 }; kabar(S, "ombak"); }
      if (k === "karang") { const d = S.ms.some(m => m.j === "bajak") ? 0 : (R()*2-1)*12; S.karang = (S.karang || []).concat({ id:++S.id, x:S.kx+d, z:-150, r:6.5 }); kabar(S, "karang", d); }
    }
    for (const k of S.kl) { k.t += dt; if (k.t > 1.3) { k.mati = 1; kabar(S, "petir", k.x, k.z); nyalakan(S, k.x, k.z); for (const p of S.p) if (!p.laut && jarak(p, k) < 3.6) pusingkan(S, p, 1.5); } } S.kl = S.kl.filter(k => !k.mati);
    if (S.an && (S.an.t += dt) > S.an.l) S.an = null;
    for (const a of S.ap) { a.t += dt; a.b = Math.min(1, a.b+dt*.075); if (a.t > 13 && !a.sebar) { a.sebar = 1; const h = R()*6.28; nyalakan(S, a.x+Math.cos(h)*6, a.z+Math.sin(h)*6); } if (a.t > 21) { a.mati = 1; bocorkan(S, a.x, a.z); } } S.ap = S.ap.filter(a => !a.mati);
    if (S.om) { const z0 = S.om.z; S.om.z += 27*dt; for (const [i, p] of S.p.entries()) if (!p.laut && z0 < p.z && S.om.z >= p.z) { if (p.kerja && p.kerja.j === "pegang") { kabar(S, "selamat", p.x, p.z, i); continue; } const s = p.x < 0 ? -1 : 1; if (p.bawa === "tong") jatuhkan(S, p, 3); p.bawa = null; p.kerja = null; p.st = 0; p.laut = { s, t:0, k:0, z:jepit(p.z, -4, 9) }; kabar(S, "hanyut", p.x, p.z, i); }
      if (z0 < 0 && S.om.z >= 0) { S.air += 7; S.ap.forEach(a => kabar(S, "padam", a.x, a.z)); S.ap = []; S.br = S.br.filter(b => b.j === "tong"); S.br.forEach(b => { b.vz += 12; b.vx += (R()-.5)*16; }); kabar(S, "sapu"); } if (S.om.z > 70) S.om = null; }
    if (S.karang) { for (const k of S.karang) { k.z += 17*dt; if (k.kena || k.z < -26 || k.z > 16) continue; const j = k.x-S.kx, w = lebar(jepit(k.z, Z0, Z1))+k.r-1; for (const m of S.ms) if (!m.kabur && Math.abs(j-m.x) < 9 && Math.abs(k.z-m.z) < 5) { m.hp = 0; m.kabur = 1; m.t = 0; kabar(S, "usir", m.x, m.z); } if (Math.abs(j) < w) { k.kena = 1; S.air += 5; S.vt += Math.sign(j || 1)*.9; kabar(S, "tabrak", j, k.z); const x = jepit(j, -14, 14); bocorkan(S, x-4, -11); bocorkan(S, x+5, -6); S.p.forEach(p => { if (!p.laut && !p.kerja) pusingkan(S, p, .7); }); } else if (k.z > 10 && !k.lewat) { k.lewat = 1; kabar(S, "lolos", j, 0); } } S.karang = S.karang.filter(k => k.z < 90); }
  }
  function orang(S, dt, M) {
    S.setir = 0; S.pompa = 0;
    S.p.forEach((p, i) => {
      const m = M[i] || {}, q = S.p[1-i]; p.kb = Math.max(0, p.kb-dt); const baruA = m.ka === undefined ? m.a && !p.a0 : p.k0 !== undefined && m.ka > p.k0; p.a0 = !!m.a; p.k0 = m.ka; const baruB = p.b0 !== null && (m.b || 0) > p.b0; p.b0 = m.b || 0; p.ds = Math.max(0, (p.ds || 0)-dt); p.cd = Math.max(0, (p.cd || 0)-dt);
      if (p.laut) { const l = p.laut; l.t += dt; p.x = l.s*(28+Math.sin(l.t*2)*.6); p.z = l.z; p.kerja = null; const batas = q.laut ? 4.5 : 9; if (l.k >= 1 || l.t > batas) { const s = l.s, cepat = l.k >= 1; p.laut = null; p.x = s*17; p.z = jepit(l.z, -4, 9); p.vx = p.vz = 0; p.st = cepat ? 0 : 1.2; p.kb = 2; if (cepat) S.stat.tolong++; kabar(S, "naik", p.x, p.z, i); } return; }
      let x = m.x || 0, z = m.z || 0; const n = Math.hypot(x, z); if (n > 1) { x /= n; z /= n; } if (p.st > 0) { p.st -= dt; x = z = 0; }
      if (baruA && p.st <= 0) tekan(S, i);
      if (p.kerja) {
        const k = p.kerja; k.t += dt; let lepas = !m.a || p.st > 0;
        if (k.j === "bidik") { const mr = S.mr[k.id]; if (!mr.isi) p.kerja = null; else if (!m.a) { if (k.t > .12) tembakan(S, k.id); p.kerja = null; } else { mr.sd = jepit(mr.sd+z*1.25*dt, -.95, .95); p.a = mr.s > 0 ? mr.sd : Math.PI-mr.sd; } lepas = false; }
        if (k.j === "pompa") { S.pompa++; if (S.air <= 0) lepas = true; }
        if (k.j === "kemudi") { S.setir = jepit(S.setir+x, -1, 1); p.a = -1.57; }
        if (k.j === "tolong") { if (!q.laut) lepas = true; else { q.laut.k += dt/1.1; p.a = p.x > 0 ? 0 : Math.PI; } }
        if (k.j === "pegang" && !S.om) lepas = true;
        if (k.j === "tambal") { const b = S.bk.find(b => b.id === k.id); if (!b) lepas = true; else { b.k += dt/1.9; b.d = 1; p.a = Math.atan2(b.z-p.z, b.x-p.x); if (b.k >= 1) { S.bk.splice(S.bk.indexOf(b), 1); S.stat.tambal++; for (const o of S.p) if (o.kerja && o.kerja.j === "tambal" && o.kerja.id === b.id) { o.kerja = null; } if (p.bawa === "papan") p.bawa = null; else if (q.bawa === "papan") q.bawa = null; kabar(S, "tambal", b.x, b.z); } } }
        if (lepas) p.kerja = null; if (p.kerja) { p.vx = p.vz = 0; return; }
      }
      if (baruB && p.st <= 0) { if (p.bawa) { const t = p.bawa === "tong"; jatuhkan(S, p, t ? 13 : 27); kabar(S, "lempar", p.x, p.z); } else if (p.cd <= 0) { p.ds = .2; p.cd = .8; kabar(S, "kebut", p.x, p.z); } }
      const V = (p.bawa === "tong" ? 10.5 : 17)*(p.ds > 0 ? 2.5 : 1); if (p.ds > 0 && !x && !z) { x = Math.cos(p.a); z = Math.sin(p.a); } const e = 1-Math.exp(-dt*13); p.vx += (x*V-p.vx)*e; p.vz += (z*V-p.vz)*e; if (x || z) p.a = Math.atan2(z, x);
      const licin = Math.abs(S.th) > .28 ? (Math.abs(S.th)-.28)*Math.sign(S.th)*11 : 0; p.x += (p.vx+licin)*dt; p.z += p.vz*dt; if (!p.bawa) for (const b of S.br) if (b.h > .8 && b.h < 6.5 && (b.dari !== i || b.t > .5) && b.t > .08 && jarak(b, p) < 3 && b.j !== "tong") { S.br.splice(S.br.indexOf(b), 1); p.bawa = b.j; kabar(S, "tangkap", p.x, p.z, i); break; }
    });
    const [a, b] = S.p; if (!a.laut && !b.laut) { const d = jarak(a, b) || .01, m = 3; if (d < m) { const u = (b.x-a.x)/d*(m-d)/2, v = (b.z-a.z)/d*(m-d)/2; if (!a.kerja) { a.x -= u; a.z -= v; } if (!b.kerja) { b.x += u; b.z += v; } } }
    for (const p of S.p) { if (p.laut) continue; for (const [x, z, r] of PADAT) { const d = Math.hypot(p.x-x, p.z-z) || .01, m = r+1.3; if (d < m) { p.x = x+(p.x-x)/d*m; p.z = z+(p.z-z)/d*m; } } for (const o of S.mr) { const d = Math.hypot(p.x-o.x, p.z-o.z) || .01; if (d < 3) { p.x = o.x+(p.x-o.x)/d*3; p.z = o.z+(p.z-o.z)/d*3; } } p.z = jepit(p.z, Z0+1.5, Z1-1.5); const w = lebar(p.z)-1.8; p.x = jepit(p.x, -w, w); for (const f of S.ap) if (jarak(p, f) < 1.4+f.b*1.4 && p.kb <= 0) { pusingkan(S, p, .6); const d = jarak(p, f) || .01; p.x += (p.x-f.x)/d*2.4; p.z += (p.z-f.z)/d*2.4; } }
  }
  function barang(S, dt) {
    for (const b of S.br) {
      b.t += dt; const T = b.j === "tong", gulir = T || b.j === "bola"; if (b.h > 0 || b.vh > 0) { b.vh -= 46*dt; b.h += b.vh*dt; if (b.h <= 0) { b.h = 0; b.vh = 0; b.vx *= .35; b.vz *= .35; kabar(S, b.j === "ember" ? "tumpah" : "jatuh", b.x, b.z, T ? 1 : 0); if (b.j === "ember") { b.mati = 1; siram(S, b.x, b.z); } if (b.j === "bola") S.mr.forEach(m => { if (!m.isi && !b.mati && Math.hypot(b.x-m.x, b.z-m.z) < 5) { m.isi = 1; b.mati = 1; kabar(S, "isi", m.x, m.z); } }); } }
      else { const g = Math.abs(S.th) > (T ? .3 : .2) ? S.th*(gulir ? 17 : 8) : 0; b.vx += g*dt; const r = Math.exp(-dt*(gulir ? .75 : 5)); b.vx *= r; b.vz *= Math.exp(-dt*2.4); if (!g && Math.abs(b.vx) < 1.6) b.vx *= Math.exp(-dt*7); }
      b.x += b.vx*dt; b.z += b.vz*dt; const rr = T ? 2 : 1, udara = b.h > 2.5 && !T; if (b.z < Z0+rr || b.z > Z1-rr || Math.abs(b.x) > lebar(b.z)-rr) { if (udara && b.t > .15) { if (Math.abs(b.x) > lebar(jepit(b.z, Z0, Z1))+2 || b.z > Z1+2 || b.z < Z0-2) { b.mati = 1; kabar(S, "cebur", b.x, b.z); } } else { b.z = jepit(b.z, Z0+rr, Z1-rr); const w = lebar(b.z)-rr; if (Math.abs(b.x) > w) { if (Math.abs(b.vx) > 6 && T) kabar(S, "bentur", b.x, b.z); b.x = Math.sign(b.x)*w; b.vx *= -.3; } } }
      if (T && b.h <= 0) { for (const [x, z, r] of PADAT) { const d = Math.hypot(b.x-x, b.z-z) || .01, m = r+2; if (d < m) { const nx = (b.x-x)/d, nz = (b.z-z)/d, v = b.vx*nx+b.vz*nz; b.x = x+nx*m; b.z = z+nz*m; if (v < 0) { b.vx -= v*1.3*nx; b.vz -= v*1.3*nz; } if (Math.abs(b.vz) < .5) b.vz += nz >= 0 ? 1 : -1; } } for (const p of S.p) { if (p.laut) continue; const d = jarak(b, p) || .01; if (d < 3.4) { if (Math.abs(b.vx) > 9) pusingkan(S, p, .7); const nx = (b.x-p.x)/d, nz = (b.z-p.z)/d; if (p.kerja) { b.x = p.x+nx*3.4; b.z = p.z+nz*3.4; b.vx *= -.2; } else { p.x -= nx*(3.4-d); p.z -= nz*(3.4-d); } } } }
    }
    const T = S.br.filter(b => b.j === "tong" && b.h <= 0); for (let i = 0; i < T.length; i++) for (let k = i+1; k < T.length; k++) { const a = T[i], b = T[k], d = jarak(a, b) || .01; if (d < 4) { const nx = (b.x-a.x)/d, nz = (b.z-a.z)/d, u = (4-d)/2; a.x -= nx*u; b.x += nx*u; a.z -= nz*u; b.z += nz*u; const v = (b.vx-a.vx)*nx+(b.vz-a.vz)*nz; if (v < 0) { a.vx += v*nx*.8; b.vx -= v*nx*.8; a.vz += v*nz*.8; b.vz -= v*nz*.8; } } }
    S.br = S.br.filter(b => !b.mati);
  }
  function beban(S) { let q = 0; for (const p of S.p) q += p.laut ? 0 : p.x/23*(p.bawa === "tong" ? .28 : .17); for (const b of S.br) if (b.j === "tong") q += b.x/23*.11; for (const m of S.ms) if (!m.kabur && m.t > 1 && m.j !== "bajak") q += m.s*(m.j === "raja" ? .19 : .21); if (S.an) q += S.an.s*.2*Math.min(1, S.an.t*.8, (S.an.l-S.an.t)*.8); return q*(1-S.mudah*.07)+S.setir*.1; }
  function tik(S, dt, M) {
    if (S.fase !== "main") return S; S.t += dt; const L = LEVEL[S.l]; orang(S, dt, M); barang(S, dt); musuh(S, dt); kejadian(S, dt);
    S.mr.forEach(m => m.siap = Math.max(0, m.siap-dt)); S.vk += (S.setir*13-S.vk)*Math.min(1, dt*2.2); S.kx += S.vk*dt;
    const tuju = beban(S)/(1-.28*Math.min(1, S.air/100))+Math.sin(S.t*.55)*.05; S.vt += ((tuju-S.th)*2.6-S.vt*1.9)*dt; S.th = jepit(S.th+S.vt*dt, -1.25, 1.25);
    S.air = jepit(S.air+(S.bk.length*(.95-S.mudah*.1)+(Math.abs(S.th) > .75 ? 1.6 : 0)-(S.pompa ? S.pompa > 1 ? 8 : 4.6 : 0))*dt, 0, 100); S.puncak = Math.max(S.puncak, S.air);
    S.gawat = jepit(S.gawat+(Math.abs(S.th) >= .92 ? dt/(3.4+S.mudah*.6) : -dt/1.2), 0, 1); if (L.lama) S.maju = Math.min(1, S.t/L.lama);
    if (S.air >= 100 || S.gawat >= 1) { S.fase = "kalah"; S.sebab = S.gawat >= 1 ? "terbalik" : "tenggelam"; S.tl = S.t; kabar(S, "kalah"); }
    else if (L.lama ? S.maju >= 1 : S.raja.hp <= 0) { S.fase = "menang"; S.maju = 1; S.bintang = S.puncak < 40 ? 3 : S.puncak < 70 ? 2 : 1; kabar(S, "menang"); } return S;
  }
  const OLENG = { LEVEL, TEMPAT, PEGANG, PADAT, lebar, Z0, Z1, baru, tik, pilih, beban }; if (typeof module !== "undefined") module.exports = OLENG; else akar.OLENG = OLENG;
})(typeof window !== "undefined" ? window : globalThis);
