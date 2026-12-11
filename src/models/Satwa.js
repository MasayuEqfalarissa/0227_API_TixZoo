const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Satwa = sequelize.define('Satwa', {
  satwa_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  zone_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  nama_satwa: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  jenis_satwa: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  deskripsi_satwa: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'satwa',
  timestamps: false
});

module.exports = Satwa;