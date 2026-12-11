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

module.exports = {
  validateTanggalTiket
};