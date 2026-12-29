const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const formatTelepon = /^[0-9]{1,15}$/;
const formatNama = /^[A-Za-z ]+$/;
const MIN_PASSWORD = 3;

// Validasi data registrasi pengunjung 
const validateRegister = (req, res, next) => {
  const { nama, email, no_telepon, password } = req.body || {};

  if (!nama || !email || !no_telepon || !password) {
    return res.status(400).json({
      success: false,
      message: 'Nama, email, nomor telepon, dan password wajib diisi'
    });
  }

  if (!formatNama.test(nama)) {
    return res.status(400).json({
      success: false,
      message: 'Nama hanya boleh berisi huruf dan spasi'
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

  if (password.length < MIN_PASSWORD) {
    return res.status(400).json({
      success: false,
      message: 'Password minimal 3 karakter'
    });
  }

  next();
};

// Validasi data login 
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

// Validasi data refresh token 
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


const validateUpdateProfile = (req, res, next) => {
  const { nama, email, no_telepon, password } = req.body || {};
  const { role } = req.user;

  if (role === 'Pengunjung') {
    // Pengunjung hanya boleh mengubah nama, nomor telepon, dan password
    if (email !== undefined) {
      return res.status(403).json({
        success: false,
        message: 'Pengunjung hanya dapat mengubah nama, nomor telepon, dan password'
      });
    }

    if (!nama && !no_telepon && !password) {
      return res.status(400).json({
        success: false,
        message: 'Isi minimal satu data: nama, nomor telepon, atau password'
      });
    }

    if (nama && !formatNama.test(nama)) {
      return res.status(400).json({
        success: false,
        message: 'Nama hanya boleh berisi huruf dan spasi'
      });
    }

    if (no_telepon && !formatTelepon.test(no_telepon)) {
      return res.status(400).json({
        success: false,
        message: 'Nomor telepon hanya boleh berisi angka (maksimal 15 digit)'
      });
    }
  }

  if (role === 'Admin') {
    // Admin hanya boleh mengubah email dan password
    if (nama !== undefined || no_telepon !== undefined) {
      return res.status(403).json({
        success: false,
        message: 'Admin hanya dapat mengubah email dan password'
      });
    }

    if (!email && !password) {
      return res.status(400).json({
        success: false,
        message: 'Isi minimal satu data: email atau password'
      });
    }

    if (email && !formatEmail.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Format email tidak valid'
      });
    }
  }

  // Password baru (kedua role) minimal 3 karakter
  if (password && password.length < MIN_PASSWORD) {
    return res.status(400).json({
      success: false,
      message: 'Password minimal 3 karakter'
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateRefreshToken,
  validateUpdateProfile
};