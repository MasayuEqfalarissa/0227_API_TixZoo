const express = require('express');
const cors = require('cors');

const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');
const zoneRoutes = require('./routes/zoneRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware bawaan
app.use(cors());
app.use(express.json());
app.use('/api/zones', zoneRoutes);

// Route percobaan untuk mengecek server berjalan
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API TixZoo berjalan'
  });
});

// Daftar route API
app.use('/api/auth', authRoutes);
app.use('/api/zones', zoneRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/feedbacks', feedbackRoutes);

// Cek koneksi database, buat tabel, lalu jalankan server
const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Koneksi ke database berhasil');

    await sequelize.sync();
    console.log('Tabel database berhasil disinkronkan');

    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Gagal menjalankan server:', error.message);
  }
};

startServer();