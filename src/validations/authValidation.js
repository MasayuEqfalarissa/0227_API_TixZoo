const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const formatTelepon = /^[0-9]{1,15}$/;

// Validasi data registrasi pengunjung (REQ-AUTH-01)
const validateRegister = (req, res, next) => {
  const { nama, email, no_telepon, password } = req.body || {};

  if (!nama || !email || !no_telepon || !password) {
    return res.status(400).json({
      success: false,
      message: 'Nama, email, nomor telepon, dan password wajib diisi'
    });
  }

  if (!formatEmail.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Format email tidak valid'
    });
  }

  if (!formatTelepon.test(no_telepon)) {
    return res.status(400).json({
      success: false,
      message: 'Nomor telepon hanya boleh berisi angka (maksimal 15 digit)'
    });
  }

  next();
};

// Validasi data login (REQ-AUTH-04)
const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email dan password wajib diisi'
    });
  }

  next();
};

// Validasi data refresh token (REQ-AUTH-05)
const validateRefreshToken = (req, res, next) => {
  const { refresh_token } = req.body || {};

  if (!refresh_token) {
    return res.status(400).json({
      success: false,
      message: 'Refresh token wajib diisi'
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateRefreshToken
};