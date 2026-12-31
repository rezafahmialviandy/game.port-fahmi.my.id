// Boling berdua: aturan dan geraknya di public/boling.js, wasitnya di sini.
const BOLING = require("./public/boling.js");
// pemain yang punya hoki kadang dipilihkan yang terbaik dari beberapa lemparan yang sangat mirip
const wasit = hoki => (l, pin, t) => {
  let h = BOLING.lempar(l, pin, t); if (!(hoki > 0 && Math.random() < hoki*.75)) return h;
  for (let c = 0; c < 9 && h.jatuh.length < pin.length; c++) { const g = .4+c*.12, q = BOLING.lempar(l, pin, { ...t, x:Math.max(1.5, Math.min(BOLING.L-1.5, t.x+(Math.random()-.5)*.5*g)), s:t.s+(Math.random()-.5)*.05*g }); if (q.jatuh.length > h.jatuh.length) h = q; }
  return h;
};
module.exports = { boling:{ baru:l => BOLING.baru(l), aksi:(d, a, i, nama, hoki = [0,0]) => BOLING.aksi(d, a, i, wasit(hoki[i])), lihat:d => BOLING.lihat(d) } };
