const ticketService = require('../services/ticketService');

const getAllTickets = async (req, res) => {
  try {
    const hasil = await ticketService.getAllTickets(req.query.tanggal);

    res.status(200).json({
      success: true,
      message: 'Data tiket berhasil diambil',
      data: hasil
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllTickets
};