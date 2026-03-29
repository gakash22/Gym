const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const DB_FILE = process.env.DB_FILE || path.join(__dirname, '../data/gym.db');

// Ensure data directory exists
const dbDir = path.dirname(DB_FILE);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Open SQLite database
const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error('Error connecting to SQLite:', err.message);
    return;
  }
  console.log(`Connected to SQLite database: ${DB_FILE}`);
});

db.serialize(() => {
  db.run('PRAGMA foreign_keys = ON;');

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user'
    );
  `);

  db.get("PRAGMA table_info('users')", (err, row) => {
    if (!err && row) {
      db.all("PRAGMA table_info('users')", (err2, columns) => {
        if (!err2 && Array.isArray(columns)) {
          const hasRole = columns.some(col => col.name === 'role');
          if (!hasRole) {
            db.run("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user';", (alterErr) => {
              if (alterErr) {
                console.error('Error adding role column to users table:', alterErr.message);
              } else {
                console.log('Added role column to users table.');
              }
            });
          }
        }
      });
    }
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      duration TEXT NOT NULL,
      description TEXT,
      image_url TEXT
    );
  `);

  function seedPlansIfEmptyOrUpdate() {
    const seedPlans = [
          { name: 'Desi Basic Fitness', price: 599.00, duration: '1 Month', description: 'Entry-level plan for beginners, yoga, and light cardio.', image_url: '/images/gym1.svg' },
          { name: 'Mumbai Power Plan', price: 1799.00, duration: '3 Months', description: 'Intermediate plan with strength training & personal coaching sessions.', image_url: '/images/gym2.svg' },
          { name: 'Delhi Strong Plan', price: 5599.00, duration: '1 Year', description: 'Advanced plan including diet chart, premium equipment, and group classes.', image_url: '/images/gym3.svg' },
          { name: 'Kolkata Elite Package', price: 9999.00, duration: '2 Years', description: 'Ultimate package with 24/7 access, specialist coaches, and wellness programs.', image_url: '/images/gym4.svg' }
    ];

    db.get('SELECT COUNT(*) AS count FROM plans', (err, row) => {
      if (err) {
        console.error('Error checking plans count:', err.message);
        return;
      }

      if (!row || row.count === 0) {
        const stmt = db.prepare('INSERT INTO plans (name, price, duration, description, image_url) VALUES (?, ?, ?, ?, ?)');
        seedPlans.forEach(p => stmt.run(p.name, p.price, p.duration, p.description, p.image_url));
        stmt.finalize();
        console.log('Seeded default plans in database.');
      } else {
        // update existing rows if they use old placeholders
        seedPlans.forEach((plan, index) => {
          const id = index + 1;
          db.run(
            'UPDATE plans SET name = ?, price = ?, duration = ?, description = ?, image_url = ? WHERE id = ?',
            [plan.name, plan.price, plan.duration, plan.description, plan.image_url, id],
            (updateErr) => {
              if (updateErr) {
                console.error(`Error updating plan id=${id}:`, updateErr.message);
              }
            }
          );
        });
        console.log('Updated plans to Indian default plans.');
      }
    });
  }

  db.all("PRAGMA table_info('plans')", (err, columns) => {
    if (!err && Array.isArray(columns)) {
      const hasDescription = columns.some(col => col.name === 'description');
      const hasImageUrl = columns.some(col => col.name === 'image_url');
      const addColumns = [];

      if (!hasDescription) {
        addColumns.push('description TEXT');
      }
      if (!hasImageUrl) {
        addColumns.push('image_url TEXT');
      }

      if (addColumns.length > 0) {
        const next = () => {
          if (addColumns.length === 0) {
            seedPlansIfEmptyOrUpdate();
            return;
          }
          const statement = addColumns.shift();
          const columnName = statement.split(' ')[0];
          db.run(`ALTER TABLE plans ADD COLUMN ${statement};`, (alterErr) => {
            if (alterErr) {
              console.error(`Error adding ${columnName} to plans table:`, alterErr.message);
            } else {
              console.log(`Added ${columnName} column to plans table.`);
            }
            next();
          });
        };
        next();
      } else {
        seedPlansIfEmptyOrUpdate();
      }
    } else {
      seedPlansIfEmptyOrUpdate();
    }
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS memberships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      plan_id INTEGER NOT NULL,
      start_date TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      message TEXT NOT NULL
    );
  `);
});

function query(sql, params, callback) {
  if (typeof params === 'function') {
    callback = params;
    params = [];
  }

  if (!Array.isArray(params)) {
    params = [params];
  }

  const normalized = sql.trim().toUpperCase();
  if (normalized.startsWith('SELECT') || normalized.startsWith('PRAGMA')) {
    db.all(sql, params, callback);
  } else {
    db.run(sql, params, function (err) {
      if (callback) {
        callback(err, err ? null : { insertId: this.lastID, affectedRows: this.changes });
      }
    });
  }
}

// Keep the `query()` shape used in models
db.query = query;

module.exports = db;
