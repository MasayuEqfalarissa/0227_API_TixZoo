const express = require('express');
const router = express.Router();

const ticketController = require('../controllers/ticketController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { validateTanggalTiket } = require('../validations/ticketValidation');

// Pengunjung dan Admin: lihat tiket + cek ketersediaan per tanggal
router.get('/', verifyToken, validateTanggalTiket, ticketController.getAllTickets);

module.exports = router;