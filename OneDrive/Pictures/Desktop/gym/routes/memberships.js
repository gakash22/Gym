const express = require('express');
const router = express.Router();
const Membership = require('../models/Membership');
const { authenticateToken } = require('./auth');

// Join a membership plan
router.post('/joinPlan', authenticateToken, (req, res) => {
  const { user_id, plan_id } = req.body;

  if (!user_id || !plan_id || isNaN(Number(user_id)) || isNaN(Number(plan_id))) {
    return res.status(400).json({ error: 'Invalid user_id or plan_id' });
  }

  if (Number(req.user.id) !== Number(user_id)) {
    return res.status(403).json({ error: 'You can only join a plan for your own account' });
  }

  const start_date = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  Membership.join(Number(user_id), Number(plan_id), start_date, (err, result) => {
    if (err) {
      console.error('Error joining plan:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(201).json({ message: 'Membership joined successfully!' });
  });
});

// Get user's membership
router.get('/myMembership', authenticateToken, (req, res) => {
  const user_id = Number(req.query.user_id || req.user.id);

  if (Number(req.user.id) !== user_id) {
    return res.status(403).json({ error: 'You can only view your own memberships' });
  }

  Membership.getByUserId(user_id, (err, results) => {
    if (err) {
      console.error('Error fetching membership:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(200).json(results);
  });
});

module.exports = router;
