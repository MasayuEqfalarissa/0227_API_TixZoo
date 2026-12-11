const bcrypt = require('bcryptjs');
const { User } = require('../models');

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

module.exports = {
  register
};