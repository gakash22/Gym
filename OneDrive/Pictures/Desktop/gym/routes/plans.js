const express = require('express');
const router = express.Router();
const Plan = require('../models/Plan');
const { authenticateToken } = require('./auth');

function isAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin privileges required' });
  }
  next();
}

function isValidPlanPayload({ name, price, duration }) {
  return typeof name === 'string' && name.trim() && !isNaN(Number(price)) && Number(price) >= 0 && typeof duration === 'string' && duration.trim();
}

// Get all plans
router.get('/plans', (req, res) => {
  Plan.getAll((err, results) => {
    if (err) {
      console.error('Error fetching plans:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(200).json(results);
  });
});

// Add a plan (Admin)
router.post('/addPlan', authenticateToken, isAdmin, (req, res) => {
  const { name, price, duration } = req.body;
  if (!isValidPlanPayload({ name, price, duration })) {
    return res.status(400).json({ error: 'Invalid plan data' });
  }

  const image_url = req.body.image_url ? req.body.image_url.trim() : 'https://picsum.photos/seed/'+Date.now()+'/300/180';
  Plan.add(name.trim(), parseFloat(price), duration.trim(), image_url, (err, result) => {
    if (err) {
      console.error('Error adding plan:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(201).json({ message: 'Plan added successfully!' });
  });
});

// Delete a plan (Admin)
router.delete('/deletePlan', authenticateToken, isAdmin, (req, res) => {
  const { id } = req.body;
  if (!id || isNaN(Number(id))) {
    return res.status(400).json({ error: 'Plan ID is required' });
  }

  Plan.delete(Number(id), (err, result) => {
    if (err) {
      console.error('Error deleting plan:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(200).json({ message: 'Plan deleted successfully!' });
  });
});

// Update a plan (Admin)
router.put('/admin/plans/:id', authenticateToken, isAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { name, price, duration, description, image_url } = req.body;

  if (!id || isNaN(id)) {
    return res.status(400).json({ error: 'Valid plan ID is required' });
  }

  if (!name || !duration || isNaN(Number(price))) {
    return res.status(400).json({ error: 'Name, price and duration are required' });
  }

  Plan.update(id, name.trim(), parseFloat(price), duration.trim(), description ? description.trim() : '', image_url ? image_url.trim() : '', (err) => {
    if (err) {
      console.error('Error updating plan:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(200).json({ message: 'Plan updated successfully!' });
  });
});

// Admin: list users, memberships, contacts
const User = require('../models/User');
const Membership = require('../models/Membership');
const Contact = require('../models/Contact');

router.get('/admin/users', authenticateToken, isAdmin, (req, res) => {
  User.getAll((err, results) => {
    if (err) {
      console.error('Error fetching users:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(200).json(results);
  });
});

router.get('/admin/memberships', authenticateToken, isAdmin, (req, res) => {
  Membership.getAll((err, results) => {
    if (err) {
      console.error('Error fetching memberships:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(200).json(results);
  });
});

router.get('/admin/contacts', authenticateToken, isAdmin, (req, res) => {
  Contact.getAll((err, results) => {
    if (err) {
      console.error('Error fetching contacts:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(200).json(results);
  });
});

// Admin create contact entry
router.post('/admin/contacts', authenticateToken, isAdmin, (req, res) => {
  const { name, message } = req.body;
  if (!name || !message) {
    return res.status(400).json({ error: 'Name and message are required' });
  }
  Contact.create(name.trim(), message.trim(), (err) => {
    if (err) {
      console.error('Error creating contact:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(201).json({ message: 'Contact entry added' });
  });
});

// Admin update contact entry
router.put('/admin/contacts/:id', authenticateToken, isAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { name, message } = req.body;
  if (!id || isNaN(id)) {
    return res.status(400).json({ error: 'Valid contact ID is required' });
  }
  if (!name || !message) {
    return res.status(400).json({ error: 'Name and message are required' });
  }

  Contact.update(id, name.trim(), message.trim(), (err) => {
    if (err) {
      console.error('Error updating contact:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(200).json({ message: 'Contact entry updated' });
  });
});

// Admin delete contact entry
router.delete('/admin/contacts/:id', authenticateToken, isAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!id || isNaN(id)) {
    return res.status(400).json({ error: 'Valid contact ID is required' });
  }

  Contact.delete(id, (err) => {
    if (err) {
      console.error('Error deleting contact:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(200).json({ message: 'Contact entry removed' });
  });
});

module.exports = router;
