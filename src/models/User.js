const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  user_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nama: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  no_telepon: {
    type: DataTypes.STRING(15),
    allowNull: true
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('Pengunjung', 'Admin'),
    allowNull: false
  },
  refresh_token: {
    type: DataTypes.STRING(255),
    allowNull: true
  }
}, {
  tableName: 'user',
  timestamps: false
});

module.exports = User;