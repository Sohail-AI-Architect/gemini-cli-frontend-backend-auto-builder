const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static('public'));

const dbPath = path.resolve(__dirname, 'entries.db');

function getDb() {
  return new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Error opening database', err.message);
    }
  });
}

app.post('/submit', (req, res) => {
  const { name, dob, city, email } = req.body;
  const db = getDb();

  const checkEmailSql = `SELECT COUNT(*) as count FROM entries WHERE email = ?`;
  db.get(checkEmailSql, [email], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      db.close();
      return;
    }

    if (row.count > 0) {
      res.status(400).json({ error: 'This email has already submitted an entry.' });
      db.close();
      return;
    }

    const countEntriesSql = `SELECT COUNT(*) as count FROM entries`;
    db.get(countEntriesSql, [], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            db.close();
            return;
        }

        if (row.count >= 3) {
            res.status(400).json({ error: 'The maximum number of entries has been reached.' });
            db.close();
            return;
        }

        const insertSql = `INSERT INTO entries (name, dob, city, email) VALUES (?, ?, ?, ?)`;
        db.run(insertSql, [name, dob, city, email], function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                db.close();
                return;
            }
            res.json({ message: 'Entry submitted successfully!', id: this.lastID });
            db.close();
        });
    });
  });
});

app.get('/winner', (req, res) => {
  const db = getDb();
  const sql = `SELECT * FROM entries ORDER BY RANDOM() LIMIT 1`;
  db.get(sql, [], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      db.close();
      return;
    }
    res.json(row);
    db.close();
  });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
