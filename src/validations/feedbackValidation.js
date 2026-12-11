// Validasi kirim ulasan & rating (REQ-FDBK-03)
const validateCreateFeedback = (req, res, next) => {
  const { zone_id, rating, komentar } = req.body || {};

  if (!zone_id) {
    return res.status(400).json({
      success: false,
      message: 'Zona wajib dipilih'
    });
  }

  if (rating === undefined || rating === null || rating === '') {
    return res.status(400).json({
      success: false,
      message: 'Rating wajib dipilih'
    });
  }

  const nilaiRating = Number(rating);
  if (!Number.isInteger(nilaiRating) || nilaiRating < 1 || nilaiRating > 5) {
    return res.status(400).json({
      success: false,
      message: 'Rating harus berupa angka 1 sampai 5'
    });
  }

  if (typeof komentar !== 'string' || komentar.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Ulasan tidak boleh kosong'
    });
  }

  next();
};

// Validasi filter zona saat membaca ulasan
const validateFilterFeedback = (req, res, next) => {
  const { zone_id } = req.query;

  if (zone_id && !Number.isInteger(Number(zone_id))) {
    return res.status(400).json({
      success: false,
      message: 'zone_id harus berupa angka'
    });
  }

  next();
};

module.exports = {
  validateCreateFeedback,
  validateFilterFeedback
};