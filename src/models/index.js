const sequelize = require('../config/database');

const User = require('./User');
const Zone = require('./Zone');
const Satwa = require('./Satwa');
const Ticket = require('./Ticket');

// Relasi "memiliki": satu Zona memiliki banyak Satwa (1:N)
Zone.hasMany(Satwa, { foreignKey: 'zone_id', onDelete: 'CASCADE' });
Satwa.belongsTo(Zone, { foreignKey: 'zone_id' });

module.exports = {
  sequelize,
  User,
  Zone,
  Satwa,
  Ticket
};