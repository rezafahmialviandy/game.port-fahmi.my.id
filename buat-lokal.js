// Membuat public/lokal.js dari games5/7/8 untuk mode satu laptop. Jalankan ulang tiap aturan game berubah: node buat-lokal.js
const fs = require("fs"), baca = f => fs.readFileSync(__dirname+"/"+f, "utf8");
function ganti(nama, s, L) { for (const [a, b] of L) { const n = s.split(a).length-1; if (n !== 1) throw new Error(nama+": ketemu "+n+"x -> "+String(a).slice(0, 90)); s = s.split(a).join(b); } return s; }
const buang = (s, awal, akhir) => { const a = s.indexOf(awal), b = s.indexOf(akhir, a+1); if (a < 0 || b < 0) throw new Error("buang "+awal); return s.slice(0, a)+s.slice(b); };
const potong = (nama, s, awal, akhir, baru = "") => { const a = s.indexOf(awal), b = s.indexOf(akhir, a); if (a < 0 || b < 0) throw new Error(nama+": "+awal); return s.slice(0, a)+baru+s.slice(b+akhir.length); };
let g5 = baca("games5.js"), g7 = baca("games7.js"), g8 = baca("games8.js");
g5 = buang(g5, "/* ===== PERANG MERIAM", "module.exports"); g5 = buang(g5, "function umurJejak", "const jejak");
g5 = ganti("g5", g5, [
  ['const crypto = require("crypto"), { ARENA, MERIAM }', "const { ARENA }"], ["crypto.randomInt(n)", "Math.floor(Math.random()*n)"], ["mujur = h => h > 0 && Math.random() < h, ", ""],
  ["b1 = v => Math.round(v*10)/10, b2 = v => Math.round(v*100)/100", "b1 = v => Math.round(v*1000)/1000, b2 = b1"], ["3.9*(1-.13*hoki[i])", "3.9"], [", aman = 1-.3*hoki[i];", ";"], ["tepi = .9*aman", "tepi = .9"], ["1.55*aman", "1.55"], ["{ zombi, tank, jejak, meriam, alat", "{ zombi, tank, jejak, alat"]
]).split("tik(d, dt, m, hoki)").join("tik(d, dt, m)");
g5 = potong("g5", g5, "const l = w.b[1-p.o]; if (hoki", ".34*hoki[p.o]*dt); }"); g5 = potong("g5", g5, "if (hoki[i] > 0 && b.hantu", "belok = x; break; } }"); 
g7 = buang(g7, "/* ===== BALAP MOBIL", "/* ===== SEPAK BOLA");
g7 = ganti("g7", g7, [
  ["bidik(d, p, arah, hoki)", "bidik(d, p, arah)"], ["s*(.42+.45*hoki)+(R()-.5)*.24*(1-.75*hoki)", "s*.42+(R()-.5)*.24"], ["bola.bidik(d, p, p.a, hoki[T])", "bola.bidik(d, p, p.a)"], ["*(1-.3*hoki[1-T])", ""], [", bs = q.o === undefined ? 0 : hoki[q.o]", ""],
  ["v > 76-9*bs || v > 62-8*bs && R() < .22+.2*bs", "v > 76 || v > 62 && R() < .117"], ["s*(.35+.3*hoki[i])", "s*.35"], ["1.25*(1-.14*hoki[1-i])", "1.25"], ["*(1+.14*hoki[i]-.12*hoki[1-i])", ""], ["{ balap, bola, pulau", "{ bola, pulau"], ["{ BALAP, BOLA,", "{ BOLA,"]
]).split("tik(d, dt, m, hoki)").join("tik(d, dt, m)");
g8 = ganti("g8", g8, [
  ["raja ? 42 : 58, .4+.25*hoki[i]", "raja ? 42 : 58, .4"], ["g, 58, .4+.25*hoki[i]", "g, 58, .4"], ["9.4+hoki[i]*.6", "9.4"], ["2.7+hoki[i]*.45", "2.7"], ["const c = hoki[0]-hoki[1]; if (c && R() < .25*Math.abs(c) && (s[0]-s[1])*c > 0) continue; ", ""], 
  [".9+hoki[i]*.035-jepit(", ".9-jepit("], ["1+hoki[i]*.012", "1"], ["5.6+hoki[i]*.9", "5.6"], ["-hoki[i]*.8, i]", ", i]"]
]).split("tik(d, dt, m, hoki)").join("tik(d, dt, m)");
const bersih = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/ ?.*$/gm, "").replace(/[ \t]+$/gm, "").replace(/\n{2,}/g, "\n").trim();
const isi = `/* Aturan game buat mode satu laptop berdua. Dibuat otomatis dari aturan game yang biasa. */
(function () {
  const M = {}, require = n => n === "./public/arena.js" ? { ARENA } : n.startsWith("./public/") ? window : M[n];
  const paket = (n, f) => { const m = { exports:{} }; f(m); M[n] = m.exports; };
  paket("./games5.js", function (module) {\n${bersih(g5)}\n  });
  paket("./games7.js", function (module) {\n${bersih(g7)}\n  });
  paket("./games8.js", function (module) {\n${bersih(g8)}\n  });
  const { zombi, tank, jejak } = M["./games5.js"], { bola, pulau, dapur } = M["./games7.js"];
  window.LOKAL = { zombi, tank, jejak, bola, pulau, dapur, ...M["./games8.js"] };
})();
`;
if (/hoki|mujur|cheat|curang|umurJejak|crypto/i.test(isi)) throw new Error("masih ada sisa: "+isi.match(/.{40}(hoki|mujur|cheat|curang|umurJejak|crypto).{40}/i)[0]);
new Function(isi); fs.writeFileSync(__dirname+"/public/lokal.js", isi); console.log("lokal.js", isi.length);
