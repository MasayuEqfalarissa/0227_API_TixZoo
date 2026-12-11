const express = require('express');
const router = express.Router();

const ticketController = require('../controllers/ticketController');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const {
  validateTanggalTiket,
  validateCreateTicket,
  validateUpdateTicket
} = require('../validations/ticketValidation');

// Pengunjung dan Admin: lihat tiket + cek ketersediaan per tanggal
router.get('/', verifyToken, validateTanggalTiket, ticketController.getAllTickets);

// Khusus Admin
router.post('/', verifyToken, checkRole('Admin'), validateCreateTicket, ticketController.createTicket);
router.put('/:id', verifyToken, checkRole('Admin'), validateUpdateTicket, ticketController.updateTicket);
router.delete('/:id', verifyToken, checkRole('Admin'), ticketController.deleteTicket);

module.exports = router;