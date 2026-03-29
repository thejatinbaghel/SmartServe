const { pool } = require('../config/db');

const User = {
  /**
   * Create a new user
   */
  async create({ name, email, password, role = 'employee' }) {
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, password, role]
    );
    return result.insertId;
  },

  /**
   * Find user by email
   */
  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  /**
   * Find user by ID
   */
  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Get all users (admin only)
   */
  async findAll() {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
    );
    return rows;
  },

  /**
   * Get all support engineers
   */
  async findEngineers() {
    const [rows] = await pool.query(
      'SELECT id, name, email, role FROM users WHERE role = ?',
      ['engineer']
    );
    return rows;
  }
};

module.exports = User;
