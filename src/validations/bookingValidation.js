const { formatTanggalValid, dalamRentangH10 } = require('../utils/tanggal');

// Validasi tanggal kunjungan: format YYYY-MM-DD dan rentang hari ini s.d. H+10
const cekTanggalKunjungan = (tanggal) => {
  if (!tanggal) return 'Tanggal kunjungan wajib diisi';
  if (!formatTanggalValid(tanggal)) return 'Format tanggal harus YYYY-MM-DD';
  if (!dalamRentangH10(tanggal)) return 'Tanggal kunjungan hanya bisa dipilih dari hari ini sampai H+10';
  return null;
};

// Validasi pemesanan tiket (REQ-BOOK-01, REQ-BOOK-06)
const validateCreateBooking = (req, res, next) => {
  const { tanggal_kunjungan, tiket } = req.body || {};

  const pesanTanggal = cekTanggalKunjungan(tanggal_kunjungan);
  if (pesanTanggal) {
    return res.status(400).json({ success: false, message: pesanTanggal });
  }

  if (!Array.isArray(tiket) || tiket.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Daftar tiket wajib diisi'
    });
  }

  const formatSalah = tiket.some((t) =>
    !t || !t.ticket_id || !Number.isInteger(Number(t.jumlah_tiket)) || Number(t.jumlah_tiket) < 0
  );
  if (formatSalah) {
    return res.status(400).json({
      success: false,
      message: 'Setiap tiket wajib memiliki ticket_id dan jumlah_tiket berupa bilangan bulat'
    });
  }

  const idTiket = tiket.map((t) => Number(t.ticket_id));
  if (new Set(idTiket).size !== idTiket.length) {
    return res.status(400).json({
      success: false,
      message: 'Jenis tiket yang sama tidak boleh diisi dua kali'
    });
  }

  const totalTiket = tiket.reduce((jumlah, t) => jumlah + Number(t.jumlah_tiket), 0);
  if (totalTiket < 1) {
    return res.status(400).json({
      success: false,
      message: 'Minimal pesan 1 tiket'
    });
  }

  next();
};

// Validasi tanggal baru untuk reschedule (REQ-BOOK-05)
const validateReschedule = (req, res, next) => {
  const { tanggal_kunjungan } = req.body || {};

  const pesanTanggal = cekTanggalKunjungan(tanggal_kunjungan);
  if (pesanTanggal) {
    return res.status(400).json({ success: false, message: pesanTanggal });
  }

  next();
};

// Validasi filter pantau transaksi Admin (REQ-BOOK-07)
const validateFilterTransaksi = (req, res, next) => {
  const { tanggal, status } = req.query;

  if (tanggal && !formatTanggalValid(tanggal)) {
    return res.status(400).json({
      success: false,
      message: 'Format tanggal harus YYYY-MM-DD'
    });
  }

  if (status && !['Aktif', 'Reschedule', 'Dibatalkan'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Status pesanan hanya boleh Aktif, Reschedule, atau Dibatalkan'
    });
  }

  next();
};

module.exports = {
  cekTanggalKunjungan,
  validateCreateBooking,
  validateReschedule,
  validateFilterTransaksi
};