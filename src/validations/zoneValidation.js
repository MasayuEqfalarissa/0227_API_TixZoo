const formatNama = /^[A-Za-z ]+$/;
const formatJam = /^[0-9]{2}\.[0-9]{2} - [0-9]{2}\.[0-9]{2}$/;

const validateZone = (req, res, next) => {
  const { nama_zona, deskripsi, jam_operasional, satwa } = req.body || {};

  if (!nama_zona || !deskripsi || !jam_operasional) {
    return res.status(400).json({
      success: false,
      message: 'Nama zona, deskripsi, dan jam operasional wajib diisi'
    });
  }

  if (!formatNama.test(nama_zona)) {
    return res.status(400).json({
      success: false,
      message: 'Nama zona, nama satwa, dan jenis satwa hanya boleh berisi huruf dan spasi'
    });
  }

  if (!formatJam.test(jam_operasional)) {
    return res.status(400).json({
      success: false,
      message: 'Format jam operasional harus seperti 08.00 - 16.00'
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

    const satwaTidakValid = satwa.some((s) =>
      !formatNama.test(s.nama_satwa) || !formatNama.test(s.jenis_satwa)
    );
    if (satwaTidakValid) {
      return res.status(400).json({
        success: false,
        message: 'Nama zona, nama satwa, dan jenis satwa hanya boleh berisi huruf dan spasi'
      });
    }
  }

  next();
};

module.exports = {
  validateZone
};