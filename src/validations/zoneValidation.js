// Validasi data tambah/ubah zona (Skenario Admin Menambah & Mengubah Zona)
const validateZone = (req, res, next) => {
  const { nama_zona, deskripsi, jam_operasional, satwa } = req.body || {};

  if (!nama_zona || !deskripsi || !jam_operasional) {
    return res.status(400).json({
      success: false,
      message: 'Nama zona, deskripsi, dan jam operasional wajib diisi'
    });
  }

  // Daftar satwa boleh tidak dikirim, tapi kalau dikirim harus berupa array
  if (satwa !== undefined) {
    if (!Array.isArray(satwa)) {
      return res.status(400).json({
        success: false,
        message: 'Daftar satwa harus berupa array'
      });
    }

    const satwaTidakLengkap = satwa.some((s) => !s || !s.nama_satwa || !s.jenis_satwa);
    if (satwaTidakLengkap) {
      return res.status(400).json({
        success: false,
        message: 'Setiap satwa wajib memiliki nama satwa dan jenis satwa'
      });
    }
  }

  next();
};

module.exports = {
  validateZone
};