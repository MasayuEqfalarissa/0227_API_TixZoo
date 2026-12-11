const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Membuat access token (masa berlaku pendek)
const buatAccessToken = (user) => {
  return jwt.sign(
    { user_id: user.user_id, role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES }
  );
};

// Membuat refresh token (masa berlaku panjang)
const buatRefreshToken = (user) => {
  return jwt.sign(
    { user_id: user.user_id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES }
  );
};

// Registrasi pengunjung baru
const register = async ({ nama, email, no_telepon, password }) => {
  // Pastikan email belum pernah terdaftar (REQ-AUTH-02)
  const emailSudahAda = await User.findOne({ where: { email } });
  if (emailSudahAda) {
    const error = new Error('Email sudah terdaftar');
    error.statusCode = 409;
    throw error;
  }

  // Enkripsi password sebelum disimpan (REQ-AUTH-03)
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await User.create({
    nama,
    email,
    no_telepon,
    password: passwordHash,
    role: 'Pengunjung'
  });

  return {
    user_id: user.user_id,
    nama: user.nama,
    email: user.email,
    no_telepon: user.no_telepon,
    role: user.role
  };
};

// Login pengunjung dan admin (REQ-AUTH-04, REQ-AUTH-05)
const login = async ({ email, password }) => {
  const user = await User.findOne({ where: { email } });

  // Email tidak ditemukan atau password salah
  const passwordCocok = user ? await bcrypt.compare(password, user.password) : false;
  if (!passwordCocok) {
    const error = new Error('Email atau password salah');
    error.statusCode = 401;
    throw error;
  }

  const accessToken = buatAccessToken(user);
  const refreshToken = buatRefreshToken(user);

  // Simpan refresh token ke database
  user.refresh_token = refreshToken;
  await user.save();

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    user: {
      user_id: user.user_id,
      nama: user.nama,
      email: user.email,
      no_telepon: user.no_telepon,
      role: user.role
    }
  };
};

// Membuat access token baru dari refresh token (REQ-AUTH-05)
const refreshToken = async ({ refresh_token }) => {
  // Cek apakah refresh token asli dan belum kedaluwarsa
  let payload;
  try {
    payload = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    const error = new Error('Refresh token tidak valid atau sudah kedaluwarsa');
    error.statusCode = 401;
    throw error;
  }

  // Cek apakah refresh token masih aktif di database (belum logout)
  const user = await User.findByPk(payload.user_id);
  if (!user || user.refresh_token !== refresh_token) {
    const error = new Error('Refresh token tidak valid atau sudah kedaluwarsa');
    error.statusCode = 401;
    throw error;
  }

  return {
    access_token: buatAccessToken(user)
  };
};

// Logout: menonaktifkan refresh token di server (REQ-AUTH-09)
const logout = async ({ refresh_token }) => {
  const user = await User.findOne({ where: { refresh_token } });
  if (!user) {
    const error = new Error('Refresh token tidak valid atau sudah tidak aktif');
    error.statusCode = 401;
    throw error;
  }

  // Kosongkan refresh token agar tidak bisa dipakai lagi
  user.refresh_token = null;
  await user.save();
};


module.exports = {
  register,
  login,
  refreshToken,
  logout
};