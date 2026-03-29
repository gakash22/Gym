const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';
const JWT_EXPIRES_IN = '8h';

function signToken(user) {
  const role = user.role || (user.username === 'admin' ? 'admin' : 'user');
  return jwt.sign({ id: user.id, username: user.username, email: user.email, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization token missing' });
  }

  const token = authHeader.split(' ')[1];
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    req.user = decoded;
    next();
  });
}

function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

router.post('/register', (req, res) => {
  const { username, email, password, adminCode } = req.body;
  const ADMIN_CODE = process.env.ADMIN_REGISTRATION_CODE || 'admin_secret';
  let role = 'user';

  if (adminCode) {
    if (adminCode !== ADMIN_CODE) {
      return res.status(403).json({ error: 'Invalid admin code' });
    }
    role = 'admin';
  }

  if (!isNonEmptyString(username) || !isNonEmptyString(email) || !isNonEmptyString(password)) {
    return res.status(400).json({ error: 'username, email and password are required' });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  User.findByEmail(email, (err, existingUsers) => {
    if (err) {
      console.error('Error checking existing user:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }

    if (existingUsers.length > 0) {
      return res.status(409).json({ error: 'Email is already in use' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    User.create(username.trim(), email.toLowerCase().trim(), hashedPassword, role, (insertErr, result) => {
      if (insertErr) {
        console.error('Error registering user:', insertErr.message);
        return res.status(500).json({ error: 'Database error' });
      }
      const token = signToken({ id: result.insertId, username: username.trim(), email: email.toLowerCase().trim(), role });
      res.status(201).json({ message: 'User registered successfully!', token, user: { id: result.insertId, username: username.trim(), email: email.toLowerCase().trim(), role } });
    });
  });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  User.findByEmail(email.toLowerCase().trim(), (err, results) => {
    if (err) {
      console.error('Error logging in:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!results || results.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = results[0];
    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const role = user.role || (user.username === 'admin' ? 'admin' : 'user');
    const token = signToken({ ...user, role });
    res.status(200).json({
      message: 'Login successful!',
      token,
      user: { id: user.id, username: user.username, email: user.email, role }
    });
  });
});

router.get('/me', authenticateToken, (req, res) => {
  res.status(200).json({ user: req.user });
});

module.exports = {
  router,
  authenticateToken,
};
