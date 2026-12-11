const { formatTanggalValid, dalamRentangH10 } = require('../utils/tanggal');

// Validasi tanggal kunjungan untuk cek ketersediaan tiket (REQ-TIX-02)
const validateTanggalTiket = (req, res, next) => {
  const { tanggal } = req.query;

  // Tanggal boleh tidak diisi (otomatis memakai hari ini)
  if (!tanggal) {
    return next();
  }

  if (!formatTanggalValid(tanggal)) {
    return res.status(400).json({
      success: false,
      message: 'Format tanggal harus YYYY-MM-DD'
    });
  }

  if (!dalamRentangH10(tanggal)) {
    return res.status(400).json({
      success: false,
      message: 'Tanggal kunjungan hanya bisa dipilih dari hari ini sampai H+10'
    });
  }

  next();
};

// Mengecek harga: wajib angka lebih dari 0
const hargaValid = (harga) => {
  const nilai = Number(harga);
  return harga !== '' && harga !== null && Number.isFinite(nilai) && nilai > 0;
};

// Mengecek kuota harian: wajib bilangan bulat lebih dari 0
const kuotaValid = (kuota) => {
  const nilai = Number(kuota);
  return kuota !== '' && kuota !== null && Number.isInteger(nilai) && nilai > 0;
};

// Validasi tambah jenis tiket (REQ-TIX-04)
const validateCreateTicket = (req, res, next) => {
  const { jenis_tiket, harga, kuota_harian } = req.body || {};

  if (!jenis_tiket || harga === undefined || kuota_harian === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Jenis tiket, harga, dan kuota harian wajib diisi'
    });
  }

  if (!['Anak', 'Dewasa'].includes(jenis_tiket)) {
    return res.status(400).json({
      success: false,
      message: 'Jenis tiket hanya boleh Anak atau Dewasa'
    });
  }

  if (!hargaValid(harga) || !kuotaValid(kuota_harian)) {
    return res.status(400).json({
      success: false,
      message: 'Harga dan kuota harian harus berupa angka lebih dari 0'
    });
  }

  next();
};

// Validasi ubah jenis tiket: hanya harga dan/atau kuota harian (REQ-TIX-04)
const validateUpdateTicket = (req, res, next) => {
  const { jenis_tiket, harga, kuota_harian } = req.body || {};

  if (jenis_tiket !== undefined) {
    return res.status(400).json({
      success: false,
      message: 'Jenis tiket tidak dapat diubah, hanya harga dan kuota harian'
    });
  }

  if (harga === undefined && kuota_harian === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Isi minimal satu data: harga atau kuota harian'
    });
  }

  if ((harga !== undefined && !hargaValid(harga)) ||
      (kuota_harian !== undefined && !kuotaValid(kuota_harian))) {
    return res.status(400).json({
      success: false,
      message: 'Harga dan kuota harian harus berupa angka lebih dari 0'
    });
  }

  next();
};

module.exports = {
  validateTanggalTiket,
  validateCreateTicket,
  validateUpdateTicket
};