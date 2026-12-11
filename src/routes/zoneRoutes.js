const express = require('express');
const router = express.Router();

const zoneController = require('../controllers/zoneController');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const { validateZone } = require('../validations/zoneValidation');

// Pengunjung dan Admin (wajib login)
router.get('/', verifyToken, zoneController.getAllZones);
router.get('/:id', verifyToken, zoneController.getZoneById);

// Khusus Admin
router.post('/', verifyToken, checkRole('Admin'), validateZone, zoneController.createZone);
router.put('/:id', verifyToken, checkRole('Admin'), validateZone, zoneController.updateZone);
router.delete('/:id', verifyToken, checkRole('Admin'), zoneController.deleteZone);

module.exports = router;