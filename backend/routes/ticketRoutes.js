const express = require('express');
const { body } = require('express-validator');
const ticketController = require('../controllers/ticketController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// All ticket routes require authentication
router.use(authenticate);

// GET /api/tickets/stats - Dashboard statistics (must be before /:id)
router.get('/stats', authorize('admin', 'engineer'), ticketController.getStats);

// POST /api/tickets - Create a new ticket
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.')
  ],
  ticketController.createTicket
);

// GET /api/tickets - Get all tickets (filtered by role)
router.get('/', ticketController.getTickets);

// GET /api/tickets/:id - Get single ticket
router.get('/:id', ticketController.getTicket);

// PUT /api/tickets/:id - Update ticket
router.put('/:id', ticketController.updateTicket);

// DELETE /api/tickets/:id - Delete ticket
router.delete('/:id', authorize('admin', 'employee'), ticketController.deleteTicket);

module.exports = router;
