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

const createTicket = async (req, res) => {
  try {
    const ticket = await ticketService.createTicket(req.body);

    res.status(201).json({
      success: true,
      message: 'Jenis tiket berhasil ditambahkan',
      data: ticket
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const updateTicket = async (req, res) => {
  try {
    const ticket = await ticketService.updateTicket(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: 'Jenis tiket berhasil diperbarui',
      data: ticket
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const deleteTicket = async (req, res) => {
  try {
    await ticketService.deleteTicket(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Jenis tiket berhasil dihapus'
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllTickets,
  createTicket,
  updateTicket,
  deleteTicket
};