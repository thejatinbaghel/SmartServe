const { pool } = require('../config/db');

const Comment = {
  /**
   * Add a comment to a ticket
   */
  async create({ ticket_id, user_id, comment }) {
    const [result] = await pool.query(
      'INSERT INTO comments (ticket_id, user_id, comment) VALUES (?, ?, ?)',
      [ticket_id, user_id, comment]
    );
    return result.insertId;
  },

  /**
   * Get all comments for a ticket with user details
   */
  async findByTicketId(ticket_id) {
    const [rows] = await pool.query(
      `SELECT c.*, u.name AS user_name, u.role AS user_role
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.ticket_id = ?
       ORDER BY c.timestamp ASC`,
      [ticket_id]
    );
    return rows;
  },

  /**
   * Delete a comment
   */
  async delete(id) {
    const [result] = await pool.query('DELETE FROM comments WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};

module.exports = Comment;
