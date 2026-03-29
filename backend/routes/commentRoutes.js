const express = require('express');
const { body } = require('express-validator');
const commentController = require('../controllers/commentController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All comment routes require authentication
router.use(authenticate);

// POST /api/comments - Add a comment
router.post(
  '/',
  [
    body('ticket_id').isInt().withMessage('Valid ticket_id is required.'),
    body('comment').trim().notEmpty().withMessage('Comment text is required.')
  ],
  commentController.addComment
);

// GET /api/comments/:ticketId - Get comments for a ticket
router.get('/:ticketId', commentController.getComments);

module.exports = router;
