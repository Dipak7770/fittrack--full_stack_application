// routes/users.js
// Trainer-only endpoint that lists client (role: 'user') accounts, so the
// frontend can offer a "view this client" dropdown instead of requiring a
// trainer to already know a numeric userId.

const express = require('express');
const { User } = require('../models');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// GET /api/users/clients
router.get('/clients', requireRole('trainer'), async (req, res) => {
  try {
    const clients = await User.findAll({
      where: { role: 'user' },
      attributes: ['id', 'name', 'email'],
      order: [['name', 'ASC']],
    });
    res.json(clients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
