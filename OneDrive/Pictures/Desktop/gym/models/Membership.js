// Simple Membership Model
const db = require('../config/db');

const Membership = {
  join: (user_id, plan_id, start_date, callback) => {
    const query = 'INSERT INTO memberships (user_id, plan_id, start_date) VALUES (?, ?, ?)';
    db.query(query, [user_id, plan_id, start_date], callback);
  },
  getByUserId: (user_id, callback) => {
    const query = `
      SELECT m.id, m.start_date, p.name AS plan_name, p.price, p.duration 
      FROM memberships m 
      JOIN plans p ON m.plan_id = p.id 
      WHERE m.user_id = ?
    `;
    db.query(query, [user_id], callback);
  },
  getAll: (callback) => {
    const query = `
      SELECT m.id, u.username AS user_name, u.email AS user_email, p.name AS plan_name, p.price, p.duration, m.start_date 
      FROM memberships m
      JOIN users u ON m.user_id = u.id
      JOIN plans p ON m.plan_id = p.id
      ORDER BY m.start_date DESC
    `;
    db.query(query, callback);
  }
};

module.exports = Membership;
