const { Op, ForeignKeyConstraintError } = require('sequelize');
const { Ticket, Booking, BookingDetail } = require('../models');
const { hariIni } = require('../utils/tanggal');

// Menghitung jumlah tiket yang sudah dipesan per jenis tiket pada tanggal tertentu
// (pesanan yang dibatalkan atau pembayarannya gagal tidak ikut dihitung)
const hitungTerpesan = async (tanggal) => {
  const details = await BookingDetail.findAll({
    include: [{
      model: Booking,
      attributes: [],
      where: {
        tanggal_kunjungan: tanggal,
        status_pesanan: { [Op.ne]: 'Dibatalkan' },
        status_pembayaran: { [Op.ne]: 'Gagal' }
      }
    }],
    attributes: ['ticket_id', 'jumlah_tiket']
  });

  const terpesan = {};
  details.forEach((d) => {
    terpesan[d.ticket_id] = (terpesan[d.ticket_id] || 0) + d.jumlah_tiket;
  });
  return terpesan;
};

// Melihat daftar jenis tiket + sisa kuota pada tanggal tertentu (REQ-TIX-01, 02, 05)
const getAllTickets = async (tanggal) => {
  const tanggalCek = tanggal || hariIni();

  const tickets = await Ticket.findAll({ order: [['ticket_id', 'ASC']] });
  const terpesan = await hitungTerpesan(tanggalCek);

  const data = tickets.map((t) => {
    const jumlahTerpesan = terpesan[t.ticket_id] || 0;
    const sisaKuota = Math.max(t.kuota_harian - jumlahTerpesan, 0);

    return {
      ticket_id: t.ticket_id,
      jenis_tiket: t.jenis_tiket,
      harga: t.harga,
      kuota_harian: t.kuota_harian,
      terpesan: jumlahTerpesan,
      sisa_kuota: sisaKuota,
      status: sisaKuota > 0 ? 'Tersedia' : 'Kuota Habis'
    };
  });

  return {
    tanggal: tanggalCek,
    tiket: data
  };
};

// Admin menambah jenis tiket (REQ-TIX-03, REQ-TIX-06)
const createTicket = async ({ jenis_tiket, harga, kuota_harian }) => {
  const sudahAda = await Ticket.findOne({ where: { jenis_tiket } });
  if (sudahAda) {
    const error = new Error(`Jenis tiket ${jenis_tiket} sudah terdaftar`);
    error.statusCode = 409;
    throw error;
  }

  return Ticket.create({ jenis_tiket, harga, kuota_harian });
};

// Admin mengubah harga dan/atau kuota harian (REQ-TIX-03)
const updateTicket = async (ticketId, { harga, kuota_harian }) => {
  const ticket = await Ticket.findByPk(ticketId);
  if (!ticket) {
    const error = new Error('Jenis tiket tidak ditemukan');
    error.statusCode = 404;
    throw error;
  }

  if (harga !== undefined) ticket.harga = harga;
  if (kuota_harian !== undefined) ticket.kuota_harian = kuota_harian;
  await ticket.save();

  return ticket;
};

// Admin menghapus jenis tiket, ditolak jika masih ada pesanan aktif (REQ-TIX-07)
const deleteTicket = async (ticketId) => {
  const ticket = await Ticket.findByPk(ticketId);
  if (!ticket) {
    const error = new Error('Jenis tiket tidak ditemukan');
    error.statusCode = 404;
    throw error;
  }

  const jumlahPesananAktif = await BookingDetail.count({
    where: { ticket_id: ticketId },
    include: [{
      model: Booking,
      where: {
        status_pesanan: { [Op.in]: ['Aktif', 'Reschedule'] },
        status_pembayaran: { [Op.ne]: 'Gagal' }
      }
    }]
  });

  if (jumlahPesananAktif > 0) {
    const error = new Error('Jenis tiket tidak dapat dihapus karena masih memiliki pesanan aktif');
    error.statusCode = 409;
    throw error;
  }

  try {
    await ticket.destroy();
  } catch (err) {
    // Tiket masih tercatat di riwayat pemesanan lama (riwayat transaksi tidak boleh rusak)
    if (err instanceof ForeignKeyConstraintError) {
      const error = new Error('Jenis tiket tidak dapat dihapus karena masih tercatat di riwayat pemesanan');
      error.statusCode = 409;
      throw error;
    }
    throw err;
  }
};

module.exports = {
  getAllTickets,
  hitungTerpesan,
  createTicket,
  updateTicket,
  deleteTicket
};