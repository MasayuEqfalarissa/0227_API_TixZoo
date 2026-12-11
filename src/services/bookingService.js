const crypto = require('crypto');
const { sequelize, Booking, BookingDetail, Ticket, User } = require('../models');
const { hitungTerpesan } = require('./ticketService');
const { hariIni } = require('../utils/tanggal');

// Mengambil satu pesanan lengkap dengan rincian tiketnya
const getBookingLengkap = async (bookingId) => {
  return Booking.findByPk(bookingId, {
    include: [
      { model: User, as: 'user', attributes: ['nama', 'email', 'no_telepon'] },
      {
        model: BookingDetail,
        as: 'detail',
        include: [{ model: Ticket, as: 'ticket', attributes: ['jenis_tiket', 'harga'] }]
      }
    ],
    order: [[{ model: BookingDetail, as: 'detail' }, 'detail_id', 'ASC']]
  });
};

// Pengunjung memesan tiket (REQ-BOOK-01, REQ-BOOK-02, REQ-BOOK-06)
const createBooking = async (userId, { tanggal_kunjungan, tiket }) => {
  // Tiket dengan jumlah 0 tidak ikut disimpan
  const daftarPesan = tiket
    .map((t) => ({ ticket_id: Number(t.ticket_id), jumlah_tiket: Number(t.jumlah_tiket) }))
    .filter((t) => t.jumlah_tiket > 0);

  const dataTiket = await Ticket.findAll({
    where: { ticket_id: daftarPesan.map((t) => t.ticket_id) }
  });
  if (dataTiket.length !== daftarPesan.length) {
    const error = new Error('Jenis tiket tidak ditemukan');
    error.statusCode = 404;
    throw error;
  }

  // Cek sisa kuota pada tanggal kunjungan (REQ-BOOK-02)
  const terpesan = await hitungTerpesan(tanggal_kunjungan);
  let totalHarga = 0;

  const rincian = daftarPesan.map((pesan) => {
    const t = dataTiket.find((d) => d.ticket_id === pesan.ticket_id);
    const sisaKuota = t.kuota_harian - (terpesan[t.ticket_id] || 0);

    if (pesan.jumlah_tiket > sisaKuota) {
      const error = new Error(
        `Kuota tiket ${t.jenis_tiket} pada tanggal ${tanggal_kunjungan} tidak mencukupi (sisa ${Math.max(sisaKuota, 0)})`
      );
      error.statusCode = 409;
      throw error;
    }

    // Total harga dihitung otomatis oleh server
    const subtotal = Number(t.harga) * pesan.jumlah_tiket;
    totalHarga += subtotal;

    return {
      ticket_id: t.ticket_id,
      jumlah_tiket: pesan.jumlah_tiket,
      subtotal
    };
  });

  // Simpan booking + rinciannya sebagai satu paket
  const bookingId = await sequelize.transaction(async (tr) => {
    const booking = await Booking.create({
      user_id: userId,
      tanggal_kunjungan,
      total_harga: totalHarga,
      status_pembayaran: 'Menunggu Pembayaran',
      status_pesanan: 'Aktif'
    }, { transaction: tr });

    await BookingDetail.bulkCreate(
      rincian.map((r) => ({ ...r, booking_id: booking.booking_id })),
      { transaction: tr }
    );

    return booking.booking_id;
  });

  return getBookingLengkap(bookingId);
};

// Mencari pesanan milik pengunjung yang sedang login
const cariPesananMilikUser = async (userId, bookingId) => {
  const booking = await Booking.findByPk(bookingId, {
    include: [{ model: BookingDetail, as: 'detail', include: [{ model: Ticket, as: 'ticket' }] }]
  });

  if (!booking) {
    const error = new Error('Pesanan tidak ditemukan');
    error.statusCode = 404;
    throw error;
  }

  if (booking.user_id !== userId) {
    const error = new Error('Anda tidak memiliki akses ke pesanan ini');
    error.statusCode = 403;
    throw error;
  }

  return booking;
};

// Simulasi pembayaran: Lunas + terbitkan e-ticket QR Code unik (REQ-BOOK-03)
const payBooking = async (userId, bookingId) => {
  const booking = await cariPesananMilikUser(userId, bookingId);

  if (booking.status_pesanan === 'Dibatalkan') {
    const error = new Error('Pesanan sudah dibatalkan dan tidak dapat dibayar');
    error.statusCode = 409;
    throw error;
  }

  if (booking.status_pembayaran !== 'Menunggu Pembayaran') {
    const error = new Error(`Pesanan tidak dapat dibayar karena status pembayaran ${booking.status_pembayaran}`);
    error.statusCode = 409;
    throw error;
  }

  if (booking.tanggal_kunjungan < hariIni()) {
    const error = new Error('Tanggal kunjungan sudah lewat');
    error.statusCode = 409;
    throw error;
  }

  // Cek ulang kuota, karena kuota baru berkurang saat pesanan Lunas
  const terpesan = await hitungTerpesan(booking.tanggal_kunjungan);
  const kuotaKurang = booking.detail.find((d) =>
    d.jumlah_tiket > d.ticket.kuota_harian - (terpesan[d.ticket_id] || 0)
  );

  if (kuotaKurang) {
    booking.status_pembayaran = 'Gagal';
    await booking.save();

    const error = new Error(
      `Pembayaran gagal karena kuota tiket ${kuotaKurang.ticket.jenis_tiket} pada tanggal ${booking.tanggal_kunjungan} sudah tidak mencukupi`
    );
    error.statusCode = 409;
    throw error;
  }

  // Simulasi pembayaran berhasil
  booking.status_pembayaran = 'Lunas';
  booking.qr_code = `TIXZOO-${booking.booking_id}-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
  await booking.save();

  return getBookingLengkap(booking.booking_id);
};

// Pengunjung melihat daftar riwayat pesanannya sendiri (REQ-BOOK-04)
const getMyBookings = async (userId) => {
  return Booking.findAll({
    where: { user_id: userId },
    order: [['booking_id', 'DESC']]
  });
};

// Melihat detail pesanan + e-ticket (Pengunjung: hanya miliknya, Admin: semua)
const getBookingDetail = async (user, bookingId) => {
  const booking = await getBookingLengkap(bookingId);

  if (!booking) {
    const error = new Error('Pesanan tidak ditemukan');
    error.statusCode = 404;
    throw error;
  }

  if (user.role === 'Pengunjung' && booking.user_id !== user.user_id) {
    const error = new Error('Anda tidak memiliki akses ke pesanan ini');
    error.statusCode = 403;
    throw error;
  }

  return booking;
};

// Reschedule pesanan ke tanggal baru (REQ-BOOK-05)
const rescheduleBooking = async (userId, bookingId, { tanggal_kunjungan }) => {
  const booking = await cariPesananMilikUser(userId, bookingId);

  if (booking.status_pesanan === 'Dibatalkan') {
    const error = new Error('Pesanan sudah dibatalkan dan tidak dapat di-reschedule');
    error.statusCode = 409;
    throw error;
  }

  if (booking.status_pembayaran !== 'Lunas') {
    const error = new Error('Hanya pesanan yang sudah Lunas yang dapat di-reschedule');
    error.statusCode = 409;
    throw error;
  }

  if (booking.tanggal_kunjungan < hariIni()) {
    const error = new Error('Tanggal kunjungan sudah lewat sehingga pesanan tidak dapat di-reschedule');
    error.statusCode = 409;
    throw error;
  }

  if (booking.tanggal_kunjungan === tanggal_kunjungan) {
    const error = new Error('Tanggal baru sama dengan tanggal kunjungan saat ini');
    error.statusCode = 400;
    throw error;
  }

  // Cek kuota di tanggal baru
  const terpesan = await hitungTerpesan(tanggal_kunjungan);
  const kuotaKurang = booking.detail.find((d) =>
    d.jumlah_tiket > d.ticket.kuota_harian - (terpesan[d.ticket_id] || 0)
  );

  if (kuotaKurang) {
    const error = new Error(
      `Kuota tiket ${kuotaKurang.ticket.jenis_tiket} pada tanggal ${tanggal_kunjungan} tidak mencukupi`
    );
    error.statusCode = 409;
    throw error;
  }

  // Kuota tanggal lama otomatis kembali, kuota tanggal baru otomatis terpakai
  booking.tanggal_kunjungan = tanggal_kunjungan;
  booking.status_pesanan = 'Reschedule';
  await booking.save();

  return getBookingLengkap(booking.booking_id);
};

// Membatalkan pesanan (REQ-BOOK-05)
const cancelBooking = async (userId, bookingId) => {
  const booking = await cariPesananMilikUser(userId, bookingId);

  if (booking.status_pesanan === 'Dibatalkan') {
    const error = new Error('Pesanan sudah dibatalkan sebelumnya');
    error.statusCode = 409;
    throw error;
  }

  if (booking.tanggal_kunjungan < hariIni()) {
    const error = new Error('Tanggal kunjungan sudah lewat sehingga pesanan tidak dapat dibatalkan');
    error.statusCode = 409;
    throw error;
  }

  // Kuota otomatis dikembalikan karena pesanan Dibatalkan tidak lagi dihitung
  booking.status_pesanan = 'Dibatalkan';
  await booking.save();

  return getBookingLengkap(booking.booking_id);
};

// Admin memantau seluruh transaksi + filter tanggal dan/atau status (REQ-BOOK-07)
const getAllBookings = async ({ tanggal, status }) => {
  const where = {};
  if (tanggal) where.tanggal_kunjungan = tanggal;
  if (status) where.status_pesanan = status;

  return Booking.findAll({
    where,
    include: [{ model: User, as: 'user', attributes: ['nama', 'email'] }],
    order: [['booking_id', 'DESC']]
  });
};

module.exports = {
  getBookingLengkap,
  cariPesananMilikUser,
  createBooking,
  payBooking,
  getMyBookings,
  getBookingDetail,
  rescheduleBooking,
  cancelBooking,
  getAllBookings
};