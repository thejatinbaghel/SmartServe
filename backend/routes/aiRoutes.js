const express = require('express');
const aiController = require('../controllers/aiController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// All AI routes require authentication
router.use(authenticate);

// POST /api/ai/classify - Classify a ticket
router.post('/classify', aiController.classifyTicket);

// POST /api/ai/suggest - Get resolution suggestions
router.post('/suggest', aiController.suggestResolution);

module.exports = router;
