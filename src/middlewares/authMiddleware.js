const jwt = require('jsonwebtoken');

// Mengecek access token di header Authorization: Bearer <token>
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access token tidak ditemukan, silakan login'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = {
      user_id: payload.user_id,
      role: payload.role
    };
    next();
  } catch (error) {
    const message = error.name === 'TokenExpiredError'
      ? 'Access token sudah kedaluwarsa'
      : 'Access token tidak valid';

    return res.status(401).json({
      success: false,
      message
    });
  }
};

// Membatasi akses berdasarkan role (dipakai mulai fitur Zona & Satwa)
const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses ke fitur ini'
      });
    }
    next();
  };
};

module.exports = {
  verifyToken,
  checkRole
};