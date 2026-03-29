const { pool } = require('../config/db');

const Ticket = {
  /**
   * Create a new ticket
   */
  async create({ title, description, category, priority, summary, created_by, sla_deadline }) {
    const [result] = await pool.query(
      `INSERT INTO tickets (title, description, category, priority, summary, created_by, sla_deadline) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, description, category || 'Other', priority || 'Medium', summary || null, created_by, sla_deadline || null]
    );
    return result.insertId;
  },

  /**
   * Find ticket by ID with creator and assignee details
   */
  async findById(id) {
    const [rows] = await pool.query(
      `SELECT t.*, 
              u1.name AS creator_name, u1.email AS creator_email,
              u2.name AS assignee_name, u2.email AS assignee_email
       FROM tickets t
       LEFT JOIN users u1 ON t.created_by = u1.id
       LEFT JOIN users u2 ON t.assigned_to = u2.id
       WHERE t.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Get all tickets with optional filters
   */
  async findAll({ status, category, priority, created_by, assigned_to, page = 1, limit = 20 }) {
    let query = `
      SELECT t.*, 
             u1.name AS creator_name, 
             u2.name AS assignee_name
      FROM tickets t
      LEFT JOIN users u1 ON t.created_by = u1.id
      LEFT JOIN users u2 ON t.assigned_to = u2.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND t.status = ?';
      params.push(status);
    }
    if (category) {
      query += ' AND t.category = ?';
      params.push(category);
    }
    if (priority) {
      query += ' AND t.priority = ?';
      params.push(priority);
    }
    if (created_by) {
      query += ' AND t.created_by = ?';
      params.push(created_by);
    }
    if (assigned_to) {
      query += ' AND t.assigned_to = ?';
      params.push(assigned_to);
    }

    // Get total count for pagination
    const countQuery = query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) as total FROM');
    const [countResult] = await pool.query(countQuery, params);
    const total = countResult[0].total;

    // Add ordering and pagination
    query += ' ORDER BY t.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, (page - 1) * limit);

    const [rows] = await pool.query(query, params);
    return { tickets: rows, total, page, totalPages: Math.ceil(total / limit) };
  },

  /**
   * Update ticket fields
   */
  async update(id, fields) {
    const allowedFields = ['title', 'description', 'category', 'priority', 'summary', 'status', 'assigned_to', 'sla_deadline', 'sla_breached', 'resolved_at'];
    const updates = [];
    const params = [];

    for (const [key, value] of Object.entries(fields)) {
      if (allowedFields.includes(key)) {
        updates.push(`${key} = ?`);
        params.push(value);
      }
    }

    if (updates.length === 0) return false;

    params.push(id);
    const [result] = await pool.query(
      `UPDATE tickets SET ${updates.join(', ')} WHERE id = ?`,
      params
    );
    return result.affectedRows > 0;
  },

  /**
   * Delete a ticket
   */
  async delete(id) {
    const [result] = await pool.query('DELETE FROM tickets WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  /**
   * Get dashboard statistics
   */
  async getStats() {
    const [totalResult] = await pool.query('SELECT COUNT(*) as total FROM tickets');
    const [statusResult] = await pool.query(
      'SELECT status, COUNT(*) as count FROM tickets GROUP BY status'
    );
    const [categoryResult] = await pool.query(
      'SELECT category, COUNT(*) as count FROM tickets GROUP BY category'
    );
    const [priorityResult] = await pool.query(
      'SELECT priority, COUNT(*) as count FROM tickets GROUP BY priority'
    );
    const [slaBreachedResult] = await pool.query(
      'SELECT COUNT(*) as count FROM tickets WHERE sla_breached = TRUE'
    );
    const [avgResolutionResult] = await pool.query(
      `SELECT AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as avg_hours 
       FROM tickets WHERE resolved_at IS NOT NULL`
    );
    const [recentTickets] = await pool.query(
      `SELECT t.*, u1.name AS creator_name, u2.name AS assignee_name
       FROM tickets t
       LEFT JOIN users u1 ON t.created_by = u1.id
       LEFT JOIN users u2 ON t.assigned_to = u2.id
       ORDER BY t.created_at DESC LIMIT 5`
    );

    return {
      total: totalResult[0].total,
      byStatus: statusResult,
      byCategory: categoryResult,
      byPriority: priorityResult,
      slaBreached: slaBreachedResult[0].count,
      avgResolutionTime: Math.round(avgResolutionResult[0].avg_hours || 0),
      recentTickets
    };
  },

  /**
   * Check and update SLA breaches
   */
  async checkSLABreaches() {
    const [result] = await pool.query(
      `UPDATE tickets 
       SET sla_breached = TRUE 
       WHERE sla_deadline IS NOT NULL 
         AND sla_deadline < NOW() 
         AND status NOT IN ('Resolved', 'Closed') 
         AND sla_breached = FALSE`
    );
    return result.affectedRows;
  }
};

module.exports = Ticket;
