const { Op } = require('sequelize');
const { Zone, Satwa } = require('../models');

// Melihat daftar zona, sekaligus mencari berdasarkan nama zona 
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

// Melihat detail zona beserta daftar satwanya 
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

module.exports = {
  getAllZones,
  getZoneById
};