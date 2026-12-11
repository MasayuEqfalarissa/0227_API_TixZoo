const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Zone = sequelize.define('Zone', {
  zone_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nama_zona: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  deskripsi: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  jam_operasional: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  jadwal_atraksi: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'zone',
  timestamps: false
});

module.exports = Zone;