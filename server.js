const express = require('express');
const { openDb, reserve } = require('./database');

function validate(body) {
  const fields = ['name', 'city', 'dob', 'email'];
  if (!fields.every(k => typeof body?.[k] === 'string')) return null;
  const [name, city, dob, address] = fields.map(k => body[k].trim());
  const email = address.toLowerCase();
  if (![name, city].every(s => s.length > 0 && s.length <= 80 && !/[<>\p{Cc}]/u.test(s))) return null;
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || !Number.isFinite(Date.parse(dob))
      || new Date(dob).toISOString().slice(0, 10) !== dob
      || dob < '1900-01-01' || Date.parse(dob) > Date.now()) return null;
  return { name, city, dob, email };
}

function createApp(db) {
  const app = express();
  app.use(express.json({ limit: '8kb' }));
  app.post('/submit', (req, res) => {
    const entry = validate(req.body);
    if (!entry) return res.status(400).json({ error: 'Invalid entry' });
    const id = reserve(db, entry);
    if (!id) return res.status(409).json({ error: 'Entry unavailable' });
    return res.json({ message: 'Entry submitted successfully!', id });
  });
  app.get('/winner', (req, res) => {
    const winner = db.prepare('SELECT name, city FROM entries ORDER BY random() LIMIT 1').get();
    if (!winner) return res.status(404).json({ error: 'No entries' });
    return res.json(winner);
  });
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    res.status(err.status === 400 || err.status === 413 ? err.status : 500).json({ error: 'Request failed' });
  });
  return app;
}
if (require.main === module) createApp(openDb()).listen(3000);
module.exports = { createApp };
