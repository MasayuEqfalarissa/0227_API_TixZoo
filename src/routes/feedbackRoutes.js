const express = require('express');
const router = express.Router();

const feedbackController = require('../controllers/feedbackController');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const { validateCreateFeedback, validateFilterFeedback } = require('../validations/feedbackValidation');

// Pengunjung dan Admin: membaca ulasan (Admin hanya membaca, tanpa ubah/hapus)
router.get('/', verifyToken, validateFilterFeedback, feedbackController.getAllFeedbacks);

// Khusus Pengunjung: mengirim ulasan & rating
router.post('/', verifyToken, checkRole('Pengunjung'), validateCreateFeedback, feedbackController.createFeedback);

module.exports = router;