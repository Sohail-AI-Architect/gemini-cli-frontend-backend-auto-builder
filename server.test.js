const test = require('node:test');
const assert = require('node:assert/strict');
const { openDb } = require('./database');
const { createApp } = require('./server');

test('validates, limits entries and only exposes public fields', async t => {
  const db = openDb(':memory:');
  const server = createApp(db).listen(0, '127.0.0.1');
  await require('node:events').once(server, 'listening');
  t.after(() => { server.close(); db.close(); });
  const url = 'http://127.0.0.1:' + server.address().port;
  const submit = (email, dob = '2000-01-01') => fetch(url + '/submit', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Demo', city: 'Sample', email, dob })
  }).then(r => r.status);
  assert.equal(await submit('bad'), 400);
  assert.equal(await submit('a@example.invalid', '2020-02-30'), 400);
  assert.equal(await submit('a@example.invalid'), 200);
  assert.equal(await submit('A@example.invalid'), 409);
  const results = await Promise.all(['b','c','d'].map(id => submit(id + '@example.invalid')));
  assert.deepEqual(results.sort(), [200, 200, 409]);
  assert.deepEqual(await (await fetch(url + '/winner')).json(), { name: 'Demo', city: 'Sample' });
});
