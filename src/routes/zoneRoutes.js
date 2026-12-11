const express = require('express');
const router = express.Router();

const zoneController = require('../controllers/zoneController');
const { verifyToken } = require('../middlewares/authMiddleware');

// Pengunjung dan Admin (wajib login)
router.get('/', verifyToken, zoneController.getAllZones);
router.get('/:id', verifyToken, zoneController.getZoneById);

module.exports = router;