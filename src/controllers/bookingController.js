const bookingService = require('../services/bookingService');

const createBooking = async (req, res) => {
  try {
    const booking = await bookingService.createBooking(req.user.user_id, req.body);

    res.status(201).json({
      success: true,
      message: 'Pesanan berhasil dibuat, silakan lakukan pembayaran',
      data: booking
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const payBooking = async (req, res) => {
  try {
    const booking = await bookingService.payBooking(req.user.user_id, req.params.id);

    res.status(200).json({
      success: true,
      message: 'Pembayaran berhasil, e-ticket telah diterbitkan',
      data: booking
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createBooking,
  payBooking
};