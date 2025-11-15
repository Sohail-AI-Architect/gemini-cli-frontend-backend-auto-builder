const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./entries.db', (err) => {
  if (err) {
    console.error(err.message);
  }
  console.log('Connected to the entries database.');
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    dob TEXT NOT NULL,
    city TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
  )`, (err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Entries table created or already exists.');
  });
});

db.close((err) => {
  if (err) {
    console.error(err.message);
  }
  console.log('Closed the database connection.');
});
