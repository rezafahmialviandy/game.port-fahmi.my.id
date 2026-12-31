// Petak papan Juragan, dipakai server dan halaman. h = harga kota.
const PETAK = [{n:"Mulai",j:"mulai"},{n:"Solo",h:100},{n:"Kejutan",j:"kejutan"},{n:"Malang",h:120},{n:"Pajak",j:"pajak",p:100},{n:"Yogya",h:140},{n:"Rehat",j:"rehat"},
  {n:"Bogor",h:160},{n:"Semarang",h:180},{n:"Kejutan",j:"kejutan"},{n:"Bandung",h:200},{n:"Medan",h:220},{n:"Kencan",j:"kencan"},
  {n:"Makassar",h:240},{n:"Kejutan",j:"kejutan"},{n:"Manado",h:260},{n:"Lombok",h:280},{n:"Pajak",j:"pajak",p:150},{n:"Nyasar",j:"nyasar"},
  {n:"Surabaya",h:300},{n:"Kejutan",j:"kejutan"},{n:"Bajo",h:340},{n:"Jakarta",h:360},{n:"Bali",h:400}];
const SEWA = [.25, .6, 1.1, 1.8], sewaPetak = (i, t) => Math.round(PETAK[i].h*SEWA[t]/5)*5;
if (typeof module !== "undefined") module.exports = { PETAK, sewaPetak };
