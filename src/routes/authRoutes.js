const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');
const {
  validateRegister,
  validateLogin,
  validateRefreshToken,
  validateUpdateProfile
} = require('../validations/authValidation');

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/refresh-token', validateRefreshToken, authController.refreshToken);
router.post('/logout', validateRefreshToken, authController.logout);
router.put('/profile', verifyToken, validateUpdateProfile, authController.updateProfile);

module.exports = router;