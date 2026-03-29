const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters.'),
    body('role')
      .optional()
      .isIn(['employee', 'engineer', 'admin'])
      .withMessage('Role must be employee, engineer, or admin.')
  ],
  authController.register
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.')
  ],
  authController.login
);

// GET /api/auth/me - Get current user profile
router.get('/me', authenticate, authController.getProfile);

// GET /api/auth/users - Get all users (admin only)
router.get('/users', authenticate, authorize('admin'), authController.getUsers);

// GET /api/auth/engineers - Get all support engineers
router.get('/engineers', authenticate, authController.getEngineers);

module.exports = router;
