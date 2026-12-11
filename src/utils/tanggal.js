// Mengambil tanggal hari ini (zona waktu WIB) dalam format YYYY-MM-DD
const hariIni = () => {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
};

// Menambah sejumlah hari ke tanggal berformat YYYY-MM-DD
const tambahHari = (tanggal, jumlahHari) => {
  const date = new Date(`${tanggal}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + jumlahHari);
  return date.toISOString().slice(0, 10);
};

// Mengecek apakah teks berformat YYYY-MM-DD dan tanggalnya benar-benar ada
const formatTanggalValid = (tanggal) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return false;
  const date = new Date(`${tanggal}T00:00:00Z`);
  return !isNaN(date) && date.toISOString().slice(0, 10) === tanggal;
};

// Mengecek apakah tanggal berada di rentang hari ini sampai H+10
const dalamRentangH10 = (tanggal) => {
  const awal = hariIni();
  const akhir = tambahHari(awal, 10);
  return tanggal >= awal && tanggal <= akhir;
};

module.exports = {
  hariIni,
  tambahHari,
  formatTanggalValid,
  dalamRentangH10
};