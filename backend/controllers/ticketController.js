const { validationResult } = require('express-validator');
const Ticket = require('../models/Ticket');
const SlaLog = require('../models/SlaLog');
const aiService = require('../services/aiService');

/**
 * SLA rules: priority → hours until deadline
 */
const SLA_RULES = {
  Critical: 2,
  High: 4,
  Medium: 8,
  Low: 24
};

/**
 * Calculate SLA deadline based on priority
 */
function calculateSLADeadline(priority) {
  const hours = SLA_RULES[priority] || 8;
  const deadline = new Date();
  deadline.setHours(deadline.getHours() + hours);
  return deadline;
}

/**
 * Create a new ticket with AI auto-classification
 * POST /api/tickets
 */
exports.createTicket = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description } = req.body;
    const created_by = req.user.id;

    // AI auto-classification
    let classification = { category: 'Other', priority: 'Medium', summary: title };
    try {
      classification = await aiService.classifyTicket(title, description);
    } catch (err) {
      console.warn('⚠️ AI classification unavailable, using defaults:', err.message);
    }

    // Validate AI response values
    const validCategories = ['Hardware', 'Software', 'Network', 'Access', 'Other'];
    const validPriorities = ['Low', 'Medium', 'High', 'Critical'];
    
    if (!validCategories.includes(classification.category)) {
      classification.category = 'Other';
    }
    if (!validPriorities.includes(classification.priority)) {
      classification.priority = 'Medium';
    }

    // Calculate SLA deadline
    const sla_deadline = calculateSLADeadline(classification.priority);

    // Create the ticket
    const ticketId = await Ticket.create({
      title,
      description,
      category: classification.category,
      priority: classification.priority,
      summary: classification.summary || title,
      created_by,
      sla_deadline
    });

    // Create SLA log entry
    await SlaLog.create({
      ticket_id: ticketId,
      deadline: sla_deadline,
      breached: false
    });

    // Fetch the complete ticket
    const ticket = await Ticket.findById(ticketId);

    res.status(201).json({
      success: true,
      message: 'Ticket created and classified successfully.',
      data: {
        ticket,
        aiClassification: classification
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all tickets with filtering and pagination
 * GET /api/tickets
 */
exports.getTickets = async (req, res, next) => {
  try {
    const { status, category, priority, page = 1, limit = 20 } = req.query;
    const filters = { status, category, priority, page: parseInt(page), limit: parseInt(limit) };

    // Role-based filtering
    if (req.user.role === 'employee') {
      filters.created_by = req.user.id;
    } else if (req.user.role === 'engineer') {
      // Engineers see tickets assigned to them + unassigned
      // We handle this with a custom query approach
      filters.assigned_to = req.user.id;
    }
    // Admins see all tickets (no additional filter)

    // Check SLA breaches before returning
    await Ticket.checkSLABreaches();

    const result = await Ticket.findAll(filters);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single ticket by ID
 * GET /api/tickets/:id
 */
exports.getTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    // Employees can only see their own tickets
    if (req.user.role === 'employee' && ticket.created_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, data: ticket });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a ticket
 * PUT /api/tickets/:id
 */
exports.updateTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    const updates = {};
    const { status, assigned_to, category, priority, title, description } = req.body;

    // Update allowed fields
    if (status) {
      updates.status = status;
      // Track resolution time
      if (status === 'Resolved' && ticket.status !== 'Resolved') {
        updates.resolved_at = new Date();
      }
    }
    if (assigned_to !== undefined) updates.assigned_to = assigned_to;
    if (category) updates.category = category;
    if (priority) {
      updates.priority = priority;
      // Recalculate SLA deadline if priority changes
      updates.sla_deadline = calculateSLADeadline(priority);
    }
    if (title) updates.title = title;
    if (description) updates.description = description;

    await Ticket.update(req.params.id, updates);
    const updatedTicket = await Ticket.findById(req.params.id);

    res.json({
      success: true,
      message: 'Ticket updated successfully.',
      data: updatedTicket
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a ticket
 * DELETE /api/tickets/:id
 */
exports.deleteTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    // Only admin or ticket creator can delete
    if (req.user.role !== 'admin' && ticket.created_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    await Ticket.delete(req.params.id);

    res.json({
      success: true,
      message: 'Ticket deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get dashboard statistics
 * GET /api/tickets/stats
 */
exports.getStats = async (req, res, next) => {
  try {
    const stats = await Ticket.getStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};
