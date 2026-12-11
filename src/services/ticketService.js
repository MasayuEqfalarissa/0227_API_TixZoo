const { Op } = require('sequelize');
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

module.exports = {
  getAllTickets,
  hitungTerpesan
};