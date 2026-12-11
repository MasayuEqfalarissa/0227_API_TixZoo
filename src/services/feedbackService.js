const { Feedback, User, Zone } = require('../models');

// Membaca daftar ulasan, bisa disaring per zona (REQ-FDBK-01, REQ-FDBK-05)
const getAllFeedbacks = async (zoneId) => {
  const where = {};
  if (zoneId) where.zone_id = zoneId;

  return Feedback.findAll({
    where,
    include: [
      { model: User, as: 'user', attributes: ['nama'] },
      { model: Zone, as: 'zone', attributes: ['nama_zona'] }
    ],
    order: [['feedback_id', 'DESC']]
  });
};

// Pengunjung mengirim ulasan & rating untuk sebuah zona (REQ-FDBK-02)
const createFeedback = async (userId, { zone_id, rating, komentar }) => {
  const zone = await Zone.findByPk(zone_id);
  if (!zone) {
    const error = new Error('Zona tidak ditemukan');
    error.statusCode = 404;
    throw error;
  }

  const feedback = await Feedback.create({
    user_id: userId,
    zone_id,
    rating: Number(rating),
    komentar: komentar.trim()
  });

  return Feedback.findByPk(feedback.feedback_id, {
    include: [
      { model: User, as: 'user', attributes: ['nama'] },
      { model: Zone, as: 'zone', attributes: ['nama_zona'] }
    ]
  });
};

module.exports = {
  getAllFeedbacks,
  createFeedback
};