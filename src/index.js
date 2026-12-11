const express = require('express');
const cors = require('cors');

const sequelize = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware bawaan
app.use(cors());
app.use(express.json());

// Route percobaan untuk mengecek server berjalan
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API TixZoo berjalan'
  });
});

// Cek koneksi database, lalu jalankan server
const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Koneksi ke database berhasil');

    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Gagal terhubung ke database:', error.message);
  }
};

startServer();