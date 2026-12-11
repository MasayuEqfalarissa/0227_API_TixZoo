const express = require('express');
const router = express.Router();

const bookingController = require('../controllers/bookingController');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const { validateCreateBooking } = require('../validations/bookingValidation');

// Khusus Pengunjung
router.post('/', verifyToken, checkRole('Pengunjung'), validateCreateBooking, bookingController.createBooking);
router.get('/me', verifyToken, checkRole('Pengunjung'), bookingController.getMyBookings);
router.put('/:id/pay', verifyToken, checkRole('Pengunjung'), bookingController.payBooking);

// Pengunjung (pesanan miliknya) dan Admin (semua pesanan)
router.get('/:id', verifyToken, bookingController.getBookingDetail);

module.exports = router;