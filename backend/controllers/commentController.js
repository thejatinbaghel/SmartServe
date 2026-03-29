const { validationResult } = require('express-validator');
const Comment = require('../models/Comment');
const Ticket = require('../models/Ticket');

/**
 * Add a comment to a ticket
 * POST /api/comments
 */
exports.addComment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { ticket_id, comment } = req.body;

    // Verify ticket exists
    const ticket = await Ticket.findById(ticket_id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    // Employees can only comment on their own tickets
    if (req.user.role === 'employee' && ticket.created_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const commentId = await Comment.create({
      ticket_id,
      user_id: req.user.id,
      comment
    });

    res.status(201).json({
      success: true,
      message: 'Comment added successfully.',
      data: { id: commentId, ticket_id, user_id: req.user.id, comment }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all comments for a ticket
 * GET /api/comments/:ticketId
 */
exports.getComments = async (req, res, next) => {
  try {
    const comments = await Comment.findByTicketId(req.params.ticketId);
    res.json({ success: true, data: comments });
  } catch (error) {
    next(error);
  }
};
