const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

function openDb(filename = path.join(__dirname, 'entries.db')) {
  const db = new DatabaseSync(filename);
  db.exec(`PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL, dob TEXT NOT NULL, city TEXT NOT NULL, email TEXT NOT NULL UNIQUE
    )`);
  return db;
}

function reserve(db, { name, dob, city, email }) {
  db.exec('BEGIN IMMEDIATE');
  try {
    if (db.prepare('SELECT 1 FROM entries WHERE lower(email) = ?').get(email)
        || db.prepare('SELECT count(*) AS total FROM entries').get().total >= 3) {
      db.exec('ROLLBACK');
      return null;
    }
    const result = db.prepare('INSERT INTO entries(name, dob, city, email) VALUES (?, ?, ?, ?)')
      .run(name, dob, city, email);
    db.exec('COMMIT');
    return result.lastInsertRowid;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

if (require.main === module) openDb().close();
module.exports = { openDb, reserve };
