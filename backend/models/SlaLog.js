const { pool } = require('../config/db');

const SlaLog = {
  /**
   * Create an SLA log entry
   */
  async create({ ticket_id, deadline, breached = false }) {
    const [result] = await pool.query(
      'INSERT INTO sla_logs (ticket_id, deadline, breached) VALUES (?, ?, ?)',
      [ticket_id, deadline, breached]
    );
    return result.insertId;
  },

  /**
   * Update breach status for a ticket's SLA log
   */
  async updateBreach(ticket_id, breached) {
    const [result] = await pool.query(
      'UPDATE sla_logs SET breached = ? WHERE ticket_id = ? ORDER BY id DESC LIMIT 1',
      [breached, ticket_id]
    );
    return result.affectedRows > 0;
  },

  /**
   * Get SLA log for a ticket
   */
  async findByTicketId(ticket_id) {
    const [rows] = await pool.query(
      'SELECT * FROM sla_logs WHERE ticket_id = ? ORDER BY checked_at DESC',
      [ticket_id]
    );
    return rows;
  }
};

module.exports = SlaLog;
