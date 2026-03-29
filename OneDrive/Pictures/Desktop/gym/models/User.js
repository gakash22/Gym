// Simple User Model
const db = require('../config/db');

const User = {
  create: (username, email, password, role = 'user', callback) => {
    const query = 'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)';
    db.query(query, [username, email, password, role], callback);
  },
  findByEmail: (email, callback) => {
    const query = 'SELECT * FROM users WHERE email = ?';
    db.query(query, [email], callback);
  },
  getAll: (callback) => {
    const query = 'SELECT id, username, email, role FROM users';
    db.query(query, callback);
  }
};

module.exports = User;
