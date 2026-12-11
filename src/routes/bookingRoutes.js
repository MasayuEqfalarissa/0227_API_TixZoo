const express = require('express');
const router = express.Router();

const bookingController = require('../controllers/bookingController');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const {
  validateCreateBooking,
  validateReschedule,
  validateFilterTransaksi
} = require('../validations/bookingValidation');

// Khusus Pengunjung
router.post('/', verifyToken, checkRole('Pengunjung'), validateCreateBooking, bookingController.createBooking);
router.get('/me', verifyToken, checkRole('Pengunjung'), bookingController.getMyBookings);
router.put('/:id/pay', verifyToken, checkRole('Pengunjung'), bookingController.payBooking);
router.put('/:id/reschedule', verifyToken, checkRole('Pengunjung'), validateReschedule, bookingController.rescheduleBooking);
router.put('/:id/cancel', verifyToken, checkRole('Pengunjung'), bookingController.cancelBooking);

// Khusus Admin: pantau seluruh transaksi
router.get('/', verifyToken, checkRole('Admin'), validateFilterTransaksi, bookingController.getAllBookings);

// Pengunjung (pesanan miliknya) dan Admin (semua pesanan)
router.get('/:id', verifyToken, bookingController.getBookingDetail);

module.exports = router;