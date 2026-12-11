const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const {
  validateRegister,
  validateLogin,
  validateRefreshToken
} = require('../validations/authValidation');

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/refresh-token', validateRefreshToken, authController.refreshToken);
router.post('/logout', validateRefreshToken, authController.logout);

module.exports = router;