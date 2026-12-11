const zoneService = require('../services/zoneService');

const getAllZones = async (req, res) => {
  try {
    const zones = await zoneService.getAllZones(req.query.search);

    res.status(200).json({
      success: true,
      message: 'Data zona berhasil diambil',
      data: zones
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const getZoneById = async (req, res) => {
  try {
    const zone = await zoneService.getZoneById(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Detail zona berhasil diambil',
      data: zone
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllZones,
  getZoneById
};