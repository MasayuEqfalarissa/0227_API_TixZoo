const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Booking = sequelize.define('Booking', {
  booking_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  tanggal_kunjungan: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  total_harga: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status_pembayaran: {
    type: DataTypes.ENUM('Menunggu Pembayaran', 'Lunas', 'Gagal'),
    allowNull: false
  },
  status_pesanan: {
    type: DataTypes.ENUM('Aktif', 'Reschedule', 'Dibatalkan'),
    allowNull: false
  },
  qr_code: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  }
}, {
  tableName: 'booking',
  timestamps: false
});

module.exports = Booking;