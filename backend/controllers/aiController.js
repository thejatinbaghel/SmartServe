const aiService = require('../services/aiService');
const Ticket = require('../models/Ticket');

/**
 * Classify a ticket using AI
 * POST /api/ai/classify
 */
exports.classifyTicket = async (req, res, next) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required.'
      });
    }

    const classification = await aiService.classifyTicket(title, description);

    res.json({
      success: true,
      data: classification
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get AI resolution suggestions for a ticket
 * POST /api/ai/suggest
 */
exports.suggestResolution = async (req, res, next) => {
  try {
    const { ticket_id } = req.body;

    if (!ticket_id) {
      return res.status(400).json({
        success: false,
        message: 'ticket_id is required.'
      });
    }

    const ticket = await Ticket.findById(ticket_id);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found.'
      });
    }

    const suggestions = await aiService.suggestResolution(ticket);

    res.json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    next(error);
  }
};
