const feedbackService = require('../services/feedbackService');

const getAllFeedbacks = async (req, res) => {
  try {
    const feedbacks = await feedbackService.getAllFeedbacks(req.query.zone_id);

    res.status(200).json({
      success: true,
      message: 'Data ulasan berhasil diambil',
      data: feedbacks
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

const createFeedback = async (req, res) => {
  try {
    const feedback = await feedbackService.createFeedback(req.user.user_id, req.body);

    res.status(201).json({
      success: true,
      message: 'Ulasan berhasil dikirim',
      data: feedback
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllFeedbacks,
  createFeedback
};