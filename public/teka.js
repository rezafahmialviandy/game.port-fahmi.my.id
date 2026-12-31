/* ===== TEKA-TEKI KITA: bank soal dan aturan. Dipakai server (room) dan halaman main sendiri ===== */
(function (luar) {
  const MAKS = 6, BANYAK = 8, KAT = [   // jawaban | petunjuk satu | petunjuk dua. Tiap petunjuk sendirian belum cukup.
    ["Makanan", `RENDANG|Dimasak berjam-jam sampai kering|Kebanggaan orang Minang
KERAK TELOR|Wajannya sengaja dibalik ke arah bara|Dijual di Pekan Raya Jakarta
PEMPEK|Digoreng, terus disiram kuah hitam|Asalnya dari kota yang punya Jembatan Ampera
KLEPON|Bulat, hijau, bertabur kelapa|Awas, isinya bisa nyembur
MARTABAK|Ada versi manis, ada versi asin|Biasanya dibeli malam-malam buat oleh-oleh rumah
BAKSO|Abangnya sering mukul mangkok|Bulat, tapi bukan buat ditendang
GUDEG|Bahannya nangka muda|Rasanya manis, kayak kotanya
ES CENDOL|Isinya hijau dan licin|Paling enak pas matahari lagi terik
TAHU BULAT|Digoreng dadakan|Dijual dari mobil bak
SEBLAK|Bahannya kerupuk, tapi malah basah|Aromanya kencur, pedasnya bikin nangis
NASI UDUK|Dimasak pakai santan|Menu sarapan orang Betawi
KETUPAT|Rumahnya dianyam dari janur|Muncul setahun sekali bareng opor
RUJAK|Isinya buah, tapi makannya pakai cabai|Katanya dicari ibu hamil
PECEL LELE|Dijual di tenda pinggir jalan|Ikannya punya kumis
BUBUR AYAM|Bikin orang berantem: diaduk atau nggak|Teman setia orang sakit
LEMPER|Dibungkus daun, dari ketan|Tamu tetap di kotak snack rapat
TERASI|Baunya bikin satu rumah tahu|Tanpa dia, sambal terasa kurang
DURIAN|Ada yang cinta mati, ada yang kabur|Dilarang masuk hotel
KOPI TUBRUK|Jangan diminum sampai dasarnya|Bubuknya langsung diseduh di gelas
INDOMIE|Penyelamat akhir bulan|Namanya sering dipakai buat semua merek`],
    ["Tempat", `BOROBUDUR|Batunya disusun tanpa semen|Orang datang subuh buat lihat matahari terbit
MONAS|Puncaknya dilapisi emas|Berdiri di tengah ibu kota
WARTEG|Tinggal tunjuk, langsung diambilin|Kursinya panjang, kacanya penuh lauk
STASIUN|Tempat orang berpelukan lalu berpisah|Ada peron dan jadwal
PERPUSTAKAAN|Semua orang bisik-bisik|Telat balikin, kena denda
BIOSKOP|Lampunya sengaja dimatikan|Berondongnya lebih mahal dari tiketnya
BANDARA|Koper ditimbang, sepatu kadang dilepas|Banyak yang nangis di pintu keberangkatan
RAJA AMPAT|Surganya penyelam|Ada di ujung timur Indonesia
GUNUNG BROMO|Dikelilingi lautan pasir|Naik jip pas masih gelap
POS RONDA|Ramai justru tengah malam|Ada kentongan, kartu, dan kopi
PASAR MALAM|Ada bianglala yang bunyinya mencurigakan|Muncul beberapa minggu, terus pindah
KANTOR POS|Warnanya oranye|Dulu jadi tujuan orang yang lagi rindu
KEBUN BINATANG|Penghuninya nggak bayar sewa|Pengunjungnya malah foto-foto sama mereka
RUMAH SAKIT|Bajunya banyak yang putih|Jam besuknya dibatasi
WARUNG KOPI|Pesan satu, duduknya empat jam|Tempat masalah negara diselesaikan
JALAN TOL|Bayar biar cepat, tetap macet|Motor dilarang masuk
DANAU TOBA|Ada pulau di tengahnya|Bekas letusan raksasa di Sumatra
MALIOBORO|Penuh andong dan pedagang batik|Jalan paling terkenal di Jogja
TERMINAL|Kernetnya teriak nama kota|Banyak yang nawarin tisu dan tahu
HALTE|Tempat orang menunggu yang bukan jodoh|Ada atapnya, di pinggir jalan`],
    ["Di rumah", `GAYUNG|Bentuk aslinya ada hatinya|Sahabat bak mandi
RICE COOKER|Kerjanya cuma masak dan jaga hangat|Klik, tandanya selesai
KIPAS ANGIN|Geleng-geleng terus padahal nggak ditanya|Pahlawan orang yang belum punya AC
JEMURAN|Panik kalau langit gelap|Penuh baju yang bergelantungan
SANDAL JEPIT|Sering hilang di masjid|Punya tali yang bisa putus
CERMIN|Jujur, tapi nggak pernah bicara|Kiri jadi kanan
KULKAS|Sering dibuka padahal nggak lapar|Lampunya nyala cuma kalau dilihat
GUNTING|Punya dua mata, tapi tajam|Kalah sama batu
BANTAL|Tempat menyimpan air mata|Pasangannya guling
SAPU|Tangannya satu, rambutnya di bawah|Kendaraan penyihir
JAM DINDING|Punya tangan, nggak bisa tepuk tangan|Lari terus, nggak pindah tempat
KUNCI|Kecil, tapi bisa bikin kamu tidur di luar|Dicari pas lagi buru-buru
PAYUNG|Dibuka kalau lagi sedih langitnya|Sering ketinggalan di mana-mana
KALENDER|Tiap tahun ganti|Yang dicari duluan warna merahnya
REMOTE|Hilangnya selalu di sela sofa|Yang pegang, dia yang berkuasa
SELIMUT|Biasanya direbut tengah malam|Pelindung dari dingin dan hantu
SENDOK|Bisa bikin wajahmu terbalik|Pasangannya garpu
LILIN|Makin lama hidup, makin pendek|Dicari waktu listrik padam
KEMOCENG|Bulunya banyak, tapi bukan ayam|Musuh debu, kenangan anak nakal
OBAT NYAMUK|Bentuknya muter, dibakar ujungnya|Bikin yang suka gigit kabur`],
    ["Hewan dan alam", `KUCING|Tidurnya belasan jam sehari|Merasa dia yang punya rumah
PELANGI|Datang setelah hujan|Warnanya tujuh
KUNANG KUNANG|Bawa lampu sendiri|Muncul malam-malam di sawah
KOMODO|Naga yang benar-benar ada|Punya pulau dengan namanya sendiri
BUNGLON|Ahli menyamar|Matanya bisa lihat dua arah
PENGUIN|Pakai jas tiap hari|Burung, tapi berenangnya jago
LUMBA LUMBA|Pintar, ramah, suka lompat|Bukan ikan walau tinggal di laut
KEPITING|Jalannya miring|Tangannya capit
ULAT|Rakus daun, calon cantik|Nanti pindah ke kepompong
GERHANA|Matahari atau bulan yang ngumpet|Jangan dilihat langsung tanpa alat
BAYANGAN|Ikut ke mana kamu pergi|Hilang waktu gelap
OMBAK|Datang dan pergi, nggak pernah capek|Dikejar peselancar
KURA KURA|Bawa rumah ke mana-mana|Pernah menang lawan kelinci
JERAPAH|Lehernya bikin susah pakai syal|Makan daun paling atas
EMBUN|Ada pagi, hilang siang|Nempel di daun
KATAK|Penyanyi waktu hujan|Dulunya berekor
GAJAH|Hidungnya serbaguna|Ingatannya katanya kuat banget
KELELAWAR|Tidurnya terbalik|Terbang pakai pendengaran
BINTANG JATUH|Orang langsung minta sesuatu|Lewatnya cuma sedetik
BUNGA MATAHARI|Selalu cari cahaya|Bijinya jadi camilan`],
    ["Soal uang", `CELENGAN|Bentuknya sering ayam atau babi|Harus dipecah dulu baru kaya
GAJIAN|Ditunggu sebulan, habis seminggu|Hari paling bahagia orang kantoran
CICILAN|Datang tiap bulan tanpa diundang|Mahal, tapi dibagi kecil-kecil
DOMPET|Tebalnya karena struk|Tinggalnya di saku belakang
DISKON|Bikin beli yang nggak perlu|Angkanya pakai persen
TABUNGAN|Sedikit-sedikit lama-lama jadi|Niatnya ditambah, seringnya diambil
UTANG|Yang punya sering lebih galak|Katanya harus dibayar sampai mati
ARISAN|Kumpul, ngobrol, kocok nama|Menang belum tentu untung, uangnya sendiri
PAJAK|Dipungut negara|Lapornya paling lambat akhir Maret
ONGKIR|Kadang lebih mahal dari barangnya|Kalau gratis, orang langsung checkout
DANA DARURAT|Disimpan, berharap nggak pernah dipakai|Idealnya cukup buat beberapa bulan
KEMBALIAN|Kadang diganti permen|Didapat kalau uangnya kebesaran
KANTONG KERING|Bukan soal cuaca|Gejalanya muncul tanggal dua puluhan
INVESTASI|Uang disuruh kerja|Untungnya nanti, sabarnya sekarang
RECEH|Bunyinya gemerincing|Juga sebutan buat lelucon garing
TANGGAL TUA|Bukan umur, tapi bikin ngenes|Mi instan laku keras
STRUK|Panjang, langsung dibuang|Bukti habis belanja
ANGGARAN|Dibuat rapi, dilanggar besoknya|Rencana uang masuk dan keluar
PATUNGAN|Makan bareng, bayarnya juga bareng|Selalu ada yang kurang dua ribu
TUNJANGAN HARI RAYA|Bikin karyawan semangat puasa|Cair menjelang Lebaran`],
    ["Berdua", `KENCAN PERTAMA|Bajunya diganti tiga kali|Dua-duanya gugup, pura-pura santai
CEMBURU|Tanda sayang, kalau nggak kebanyakan|Bilangnya nggak, mukanya iya
TERSERAH|Jawaban yang sebenarnya jebakan|Sering keluar waktu ditanya mau makan apa
KANGEN|Obatnya cuma ketemu|Bisa muncul lima menit setelah pulang
PELUKAN|Gratis, tapi menenangkan|Butuh empat tangan
GEBETAN|Belum pacar, sudah bikin senyum sendiri|Chatnya dibaca berulang-ulang
COKELAT|Laris bulan Februari|Manis, bikin luluh
MANTAN|Namanya sebaiknya nggak disebut|Dulu sayang, sekarang jangan dibuka fotonya
CINCIN|Kecil, tapi pertanyaannya besar|Tempatnya di jari manis
SURAT CINTA|Ditulis tangan, dibaca sambil senyum|Kalah populer sama chat
JARAK JAUH|Ujiannya zona waktu dan sinyal|Tiket jadi barang paling berharga
SELAMAT PAGI|Kalimat pendek yang ditunggu tiap bangun|Lawannya diucapkan sebelum tidur
SALAH PAHAM|Awal dari banyak pertengkaran|Obatnya ngobrol baik-baik
MASA DEPAN|Belum datang, sudah sering dibahas|Isinya rumah, mimpi, dan kita
HARI JADI|Lupa sekali, diingat selamanya|Dirayakan tiap tahun
NGAMBEK|Diam seribu bahasa|Minta dibujuk, tapi nggak mau bilang
GOMBAL|Bapak kamu tukang apa ya|Bikin geli tapi senang
BUNGA|Sering dikasih waktu minta maaf|Harum, cepat layu
JODOH|Katanya nggak akan ke mana|Rahasia yang di atas
FOTO BERDUA|Diambil sepuluh kali, dipilih satu|Biasanya jadi layar kunci`]
  ].map(([n, t]) => ({ n, isi:t.split("\n").map(b => { const [k, a, c] = b.split("|"); return { k, p:[a, c] }; }) }));
  const acak = n => Math.floor(Math.random()*n), kocok = a => { for (let i = a.length-1; i > 0; i--) { const j = acak(i+1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bersih = s => String(s ?? "").toUpperCase().replace(/[^A-Z]+/g, " ").trim(), petunjukB = s => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, 120), sisa = q => [...new Set(q.k.replace(/ /g, ""))].filter(h => !q.h.includes(h));
  // pesan kesalahan untuk satu teka-teki buatan sendiri, "" kalau sah
  function periksa({ k, p }) { const t = bersih(k), c = petunjukB(p), h = t.replace(/ /g, ""); return h.length < 3 ? "Jawabannya minimal tiga huruf." : t.length > 24 ? "Jawabannya kepanjangan, maksimal 24 huruf." : t.split(" ").some(x => x.length > 13) ? "Ada kata yang lebih dari 13 huruf." : new Set(h).size < 2 ? "Hurufnya jangan sama semua." : c.length < 3 ? "Tulis petunjuknya dulu." : (" "+bersih(c)+" ").includes(" "+t+" ") ? "Jawabannya kebaca di petunjuk." : ""; }
  const rapikan = L => { if (!Array.isArray(L) || L.length < 1 || L.length > 10 || L.some(q => !q || periksa(q))) return null; return L.map(q => ({ k:bersih(q.k), p:[petunjukB(q.p)] })); };
  const TEKA = { MAKS, BANYAK, TULIS:3, KAT, bersih, periksa, rapikan,
    baru(l) { return { bekas:l && l.bekas || [], mode:null, kat:l && l.kat !== undefined ? l.kat : -1, fase:"pilih", tulis:[null,null], soal:[], ke:0, n:0, usai:false, menang:null }; },
    mulai(d, S) { d.soal = S.map(q => ({ ...q, h:[], salah:0, bantu:0, bintang:null })); d.ke = 0; d.fase = "main"; d.akhir = null; d.n++; },
    aksi(d, a, i, solo) {
      if (a.tipe === "mode" && d.fase === "pilih") {
        if (a.mode === "bikin" && !solo) { d.mode = "bikin"; d.fase = "tulis"; d.tulis = [null,null]; d.n++; return true; }
        if (a.mode !== "bareng" || !Number.isInteger(a.kat) || a.kat < -1 || a.kat >= KAT.length) return; d.mode = "bareng"; d.kat = a.kat;
        const semua = KAT.flatMap((g, x) => a.kat < 0 || a.kat === x ? g.isi.map((_, y) => x*100+y) : []); let L = semua.filter(x => !d.bekas.includes(x)); if (L.length < BANYAK) { d.bekas = d.bekas.filter(x => !semua.includes(x)); L = semua; }
        L = kocok([...L]).slice(0, BANYAK); d.bekas.push(...L); TEKA.mulai(d, L.map(x => { const q = KAT[x/100|0].isi[x%100], b = acak(2); return { k:q.k, p:b ? [q.p[1], q.p[0]] : [...q.p], g:KAT[x/100|0].n }; })); return true;
      }
      if (d.fase === "tulis") {
        if (a.tipe === "batal" && !d.tulis[0] && !d.tulis[1]) { d.fase = "pilih"; d.mode = null; d.n++; return true; }
        if (a.tipe !== "tulis" || d.tulis[i]) return; const L = rapikan(a.isi); if (!L || L.length !== TEKA.TULIS) return; d.tulis[i] = L; d.n++;
        if (d.tulis[1-i]) TEKA.mulai(d, L.flatMap((_, x) => [0,1].map(o => ({ ...d.tulis[o][x], o })))); return true;
      }
      const q = d.soal[d.ke]; if (!q || a.ke !== d.ke) return;
      if (a.tipe === "lanjut" && d.fase === "buka") { d.akhir = null; d.n++; if (d.ke === d.soal.length-1) { d.fase = "usai"; d.usai = true; } else { d.ke++; d.fase = "main"; } return true; }
      if (d.fase !== "main") return;
      if (a.tipe === "bantu") { const s = sisa(q); if (s.length < 2) return; const h = s[acak(s.length)]; q.h.push(h); q.bantu++; d.akhir = { pemain:i, h, ada:true, bantu:true }; }
      else if (a.tipe === "huruf") { const h = String(a.h ?? ""); if (!/^[A-Z]$/.test(h) || q.h.includes(h) || q.o === i && !solo) return; q.h.push(h); const ada = q.k.includes(h); if (!ada) q.salah++; d.akhir = { pemain:i, h, ada }; } else return;
      d.n++; if (!sisa(q).length) { q.bintang = Math.max(1, 3-((q.salah+q.bantu)>>1)); d.fase = "buka"; } else if (q.salah >= MAKS) { q.bintang = 0; d.fase = "buka"; } return true;
    },
    lihat(d, i, solo) {
      const q = d.soal[d.ke], buka = d.fase !== "main", punya = q && q.o === i && !solo, r = { fase:d.fase, mode:d.mode, kat:d.kat, usai:d.usai, menang:null, n:d.n, ke:d.ke, total:d.soal.length, tulis:d.tulis.map(t => !!t), bintang:d.soal.map(s => s.bintang), akhir:d.akhir };
      if (q && !d.usai) Object.assign(r, { huruf:[...q.k].map(h => h === " " ? " " : buka || punya || q.h.includes(h) ? h : null), kebuka:[...q.k].map(h => q.h.includes(h) ? 1 : 0), dipakai:q.h.map(h => [h, q.k.includes(h) ? 1 : 0]), salah:q.salah, bantu:q.bantu, bisaBantu:!buka && sisa(q).length > 1, gol:q.g, pemilik:q.o === undefined || solo ? null : q.o, petunjuk:q.p.length < 2 || solo || buka ? q.p : [q.p[i]], beda:q.p.length > 1 && !solo });
      if (d.usai) r.catat = d.soal.map(s => ({ k:s.k, b:s.bintang })); return r;
    }
  };
  if (typeof module !== "undefined") module.exports = TEKA; else luar.TEKA = TEKA;
})(typeof window !== "undefined" ? window : globalThis);
