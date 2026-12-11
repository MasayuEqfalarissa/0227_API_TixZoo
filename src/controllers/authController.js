const authService = require('../services/authService');

const register = async (req, res) => {
  try {
    const user = await authService.register(req.body);

    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil, silakan login',
      data: user
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const login = async (req, res) => {
  try {
    const hasil = await authService.login(req.body);

    res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: hasil
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const refreshToken = async (req, res) => {
  try {
    const hasil = await authService.refreshToken(req.body);

    res.status(200).json({
      success: true,
      message: 'Access token berhasil diperbarui',
      data: hasil
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const logout = async (req, res) => {
  try {
    await authService.logout(req.body);

    res.status(200).json({
      success: true,
      message: 'Logout berhasil'
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await authService.updateProfile(req.user.user_id, req.body);

    res.status(200).json({
      success: true,
      message: 'Profil berhasil diperbarui',
      data: user
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  updateProfile
};