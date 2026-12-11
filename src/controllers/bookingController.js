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

const getMyBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getMyBookings(req.user.user_id);

    res.status(200).json({
      success: true,
      message: 'Riwayat pesanan berhasil diambil',
      data: bookings
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const getBookingDetail = async (req, res) => {
  try {
    const booking = await bookingService.getBookingDetail(req.user, req.params.id);

    res.status(200).json({
      success: true,
      message: 'Detail pesanan berhasil diambil',
      data: booking
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const rescheduleBooking = async (req, res) => {
  try {
    const booking = await bookingService.rescheduleBooking(req.user.user_id, req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: 'Pesanan berhasil di-reschedule',
      data: booking
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await bookingService.cancelBooking(req.user.user_id, req.params.id);

    res.status(200).json({
      success: true,
      message: 'Pesanan berhasil dibatalkan',
      data: booking
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getAllBookings(req.query);

    res.status(200).json({
      success: true,
      message: 'Data transaksi berhasil diambil',
      data: bookings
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
  payBooking,
  getMyBookings,
  getBookingDetail,
  rescheduleBooking,
  cancelBooking,
  getAllBookings
};