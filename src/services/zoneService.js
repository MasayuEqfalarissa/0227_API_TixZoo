const { Op } = require('sequelize');
const { sequelize, Zone, Satwa } = require('../models');

// Melihat daftar zona, sekaligus mencari berdasarkan nama zona (REQ-ZONE-01, REQ-ZONE-06)
const getAllZones = async (search) => {
  const where = {};
  if (search) {
    where.nama_zona = { [Op.like]: `%${search}%` };
  }

  const zones = await Zone.findAll({
    where,
    order: [['zone_id', 'ASC']]
  });

  if (search && zones.length === 0) {
    const error = new Error('Zona tidak ditemukan');
    error.statusCode = 404;
    throw error;
  }

  return zones;
};

// Melihat detail zona beserta daftar satwanya (REQ-ZONE-02)
const getZoneById = async (zoneId) => {
  const zone = await Zone.findByPk(zoneId, {
    include: [{ model: Satwa, as: 'satwa' }],
    order: [[{ model: Satwa, as: 'satwa' }, 'satwa_id', 'ASC']]
  });

  if (!zone) {
    const error = new Error('Zona tidak ditemukan');
    error.statusCode = 404;
    throw error;
  }

  return zone;
};

// Mengubah format daftar satwa dari request menjadi data tabel satwa
const susunDataSatwa = (satwa, zoneId) => {
  return satwa.map((s) => ({
    zone_id: zoneId,
    nama_satwa: s.nama_satwa,
    jenis_satwa: s.jenis_satwa,
    deskripsi_satwa: s.deskripsi_satwa || null
  }));
};

// Admin menambah zona beserta daftar satwanya (REQ-ZONE-03)
const createZone = async ({ nama_zona, deskripsi, jam_operasional, jadwal_atraksi, satwa }) => {
  const zoneId = await sequelize.transaction(async (t) => {
    const zone = await Zone.create({
      nama_zona,
      deskripsi,
      jam_operasional,
      jadwal_atraksi: jadwal_atraksi || null
    }, { transaction: t });

    if (satwa && satwa.length > 0) {
      await Satwa.bulkCreate(susunDataSatwa(satwa, zone.zone_id), { transaction: t });
    }

    return zone.zone_id;
  });

  return getZoneById(zoneId);
};

// Admin mengubah data zona (REQ-ZONE-03)
const updateZone = async (zoneId, { nama_zona, deskripsi, jam_operasional, jadwal_atraksi, satwa }) => {
  const zone = await Zone.findByPk(zoneId);
  if (!zone) {
    const error = new Error('Zona tidak ditemukan');
    error.statusCode = 404;
    throw error;
  }

  await sequelize.transaction(async (t) => {
    await zone.update({
      nama_zona,
      deskripsi,
      jam_operasional,
      jadwal_atraksi: jadwal_atraksi || null
    }, { transaction: t });

    // Kalau daftar satwa dikirim, daftar satwa lama diganti dengan yang baru
    if (Array.isArray(satwa)) {
      await Satwa.destroy({ where: { zone_id: zone.zone_id }, transaction: t });
      if (satwa.length > 0) {
        await Satwa.bulkCreate(susunDataSatwa(satwa, zone.zone_id), { transaction: t });
      }
    }
  });

  return getZoneById(zone.zone_id);
};

// Admin menghapus zona; satwa dan ulasan di zona itu ikut terhapus (CASCADE)
const deleteZone = async (zoneId) => {
  const zone = await Zone.findByPk(zoneId);
  if (!zone) {
    const error = new Error('Zona tidak ditemukan');
    error.statusCode = 404;
    throw error;
  }

  await zone.destroy();
};

module.exports = {
  getAllZones,
  getZoneById,
  createZone,
  updateZone,
  deleteZone
};