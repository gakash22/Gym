const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// Submit contact form
router.post('/contact', (req, res) => {
  const { name, message } = req.body;
  
  Contact.create(name, message, (err, result) => {
    if (err) {
      console.error('Error submitting contact form:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }
    res.status(201).json({ message: 'Contact form submitted successfully!' });
  });
});

module.exports = router;
