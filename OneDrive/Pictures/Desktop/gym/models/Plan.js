// Simple Plan Model
const db = require('../config/db');

const Plan = {
  getAll: (callback) => {
    const query = 'SELECT id, name, price, duration, description, image_url FROM plans';
    db.query(query, callback);
  },
  add: (name, price, duration, image_url, callback) => {
    const query = 'INSERT INTO plans (name, price, duration, image_url) VALUES (?, ?, ?, ?)';
    db.query(query, [name, price, duration, image_url], callback);
  },
  update: (id, name, price, duration, description, image_url, callback) => {
    const query = 'UPDATE plans SET name = ?, price = ?, duration = ?, description = ?, image_url = ? WHERE id = ?';
    db.query(query, [name, price, duration, description, image_url, id], callback);
  },
  delete: (id, callback) => {
    const query = 'DELETE FROM plans WHERE id = ?';
    db.query(query, [id], callback);
  }
};

module.exports = Plan;
