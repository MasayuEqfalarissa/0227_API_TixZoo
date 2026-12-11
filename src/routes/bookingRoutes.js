const express = require('express');
const router = express.Router();

const bookingController = require('../controllers/bookingController');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const { validateCreateBooking } = require('../validations/bookingValidation');

// Khusus Pengunjung
router.post('/', verifyToken, checkRole('Pengunjung'), validateCreateBooking, bookingController.createBooking);
router.put('/:id/pay', verifyToken, checkRole('Pengunjung'), bookingController.payBooking);

module.exports = router;