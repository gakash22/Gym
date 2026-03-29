// Simple Contact Model
const db = require('../config/db');

const Contact = {
  create: (name, message, callback) => {
    const query = 'INSERT INTO contacts (name, message) VALUES (?, ?)';
    db.query(query, [name, message], callback);
  },
  getAll: (callback) => {
    const query = 'SELECT id, name, message FROM contacts ORDER BY id DESC';
    db.query(query, callback);
  },
  findById: (id, callback) => {
    const query = 'SELECT id, name, message FROM contacts WHERE id = ?';
    db.query(query, [id], callback);
  },
  update: (id, name, message, callback) => {
    const query = 'UPDATE contacts SET name = ?, message = ? WHERE id = ?';
    db.query(query, [name, message, id], callback);
  },
  delete: (id, callback) => {
    const query = 'DELETE FROM contacts WHERE id = ?';
    db.query(query, [id], callback);
  }
};

module.exports = Contact;
