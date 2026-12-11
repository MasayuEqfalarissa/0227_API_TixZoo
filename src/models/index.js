const sequelize = require('../config/database');

const User = require('./User');
const Zone = require('./Zone');
const Satwa = require('./Satwa');
const Ticket = require('./Ticket');
const Booking = require('./Booking');
const BookingDetail = require('./BookingDetail');
const Feedback = require('./Feedback');

// Relasi "memiliki": satu Zona memiliki banyak Satwa (1:N)
Zone.hasMany(Satwa, { foreignKey: 'zone_id', onDelete: 'CASCADE', as: 'satwa' });
Satwa.belongsTo(Zone, { foreignKey: 'zone_id', as: 'zone' });

// Relasi "memesan": User memesan Ticket (M:N) lewat booking dan booking_detail
User.hasMany(Booking, { foreignKey: 'user_id', onDelete: 'RESTRICT' });
Booking.belongsTo(User, { foreignKey: 'user_id', onDelete: 'RESTRICT', as: 'user' });

Booking.hasMany(BookingDetail, { foreignKey: 'booking_id', onDelete: 'CASCADE', as: 'detail' });
BookingDetail.belongsTo(Booking, { foreignKey: 'booking_id', onDelete: 'CASCADE' });

Ticket.hasMany(BookingDetail, { foreignKey: 'ticket_id', onDelete: 'RESTRICT' });
BookingDetail.belongsTo(Ticket, { foreignKey: 'ticket_id', onDelete: 'RESTRICT', as: 'ticket' });

// Relasi "memberi ulasan": User memberi ulasan Zone (M:N) lewat feedback
User.hasMany(Feedback, { foreignKey: 'user_id', onDelete: 'RESTRICT' });
Feedback.belongsTo(User, { foreignKey: 'user_id', onDelete: 'RESTRICT', as: 'user' });

Zone.hasMany(Feedback, { foreignKey: 'zone_id', onDelete: 'CASCADE' });
Feedback.belongsTo(Zone, { foreignKey: 'zone_id', onDelete: 'CASCADE', as: 'zone' });


Zone.hasMany(Feedback, { foreignKey: 'zone_id', onDelete: 'CASCADE' });
Feedback.belongsTo(Zone, { foreignKey: 'zone_id', onDelete: 'CASCADE' });

module.exports = {
  sequelize,
  User,
  Zone,
  Satwa,
  Ticket,
  Booking,
  BookingDetail,
  Feedback
};