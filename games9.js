// Teka-teki kita: aturannya di public/teka.js karena dipakai juga oleh halaman main sendiri. Kata buatan pemain hanya ada di server sampai dibuka.
const TEKA = require("./public/teka.js");
module.exports = { teka:{ baru:l => TEKA.baru(l), aksi:(d, a, i) => TEKA.aksi(d, a, i), lihat:(d, i) => TEKA.lihat(d, i) } };
