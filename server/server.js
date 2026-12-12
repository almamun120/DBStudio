// DB Studio MySQL গেটওয়ে: TOKEN=গোপন DB_HOST=localhost DB_USER=root DB_PASS=... DB_NAME=dbstudio node server.js
const express = require('express'), mysql = require('mysql2/promise');
const app = express(); app.use(express.json({ limit: '50mb' }));
const TOKEN = process.env.TOKEN || 'change-me';
const pool = mysql.createPool({ host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '', database: process.env.DB_NAME || 'dbstudio', charset: 'utf8mb4' });
app.use((q, s, n) => {
  s.set('Access-Control-Allow-Origin', '*'); s.set('Access-Control-Allow-Headers', 'Content-Type,x-token');
  if (q.method === 'OPTIONS') return s.end();
  if (q.headers['x-token'] !== TOKEN) return s.status(401).json({ error: 'টোকেন ভুল' });
  n();
});
const id = x => '`' + String(x).replace(/`/g, '``') + '`';
const ty = t => ['number', 'currency', 'auto'].includes(t) ? 'DOUBLE' : t === 'bool' ? 'TINYINT(1)' : t === 'memo' ? 'TEXT' : t === 'date' ? 'DATE' : 'VARCHAR(255)';
const fail = (s, e) => s.status(500).json({ error: e.message });
app.post('/push', async (q, s) => { try {
  const d = q.body.db;
  await pool.query('CREATE TABLE IF NOT EXISTS _snapshot(id INT PRIMARY KEY, doc LONGTEXT)');
  await pool.query('REPLACE INTO _snapshot VALUES(1,?)', [JSON.stringify(d)]);
  for (const [n, t] of Object.entries(d.tables)) {
    await pool.query(`DROP TABLE IF EXISTS ${id(n)}`);
    await pool.query(`CREATE TABLE ${id(n)}(_id INT PRIMARY KEY,${t.fields.map(f => id(f.n) + ' ' + ty(f.t)).join(',')}) CHARACTER SET utf8mb4`);
    for (const r of t.rows) await pool.query(`INSERT INTO ${id(n)} VALUES(?${',?'.repeat(t.fields.length)})`, [r._id, ...t.fields.map(f => r[f.n] === '' ? null : r[f.n])]);
  }
  s.json({ ok: true });
} catch (e) { fail(s, e); } });
app.post('/pull', async (q, s) => { try {
  const [r] = await pool.query('SELECT doc FROM _snapshot WHERE id=1');
  if (!r.length) throw new Error('সার্ভারে কোনো ব্যাকআপ নেই, আগে পুশ করুন');
  s.json(JSON.parse(r[0].doc));
} catch (e) { fail(s, e); } });
app.post('/sql', async (q, s) => { try {
  const [r, f] = await pool.query(q.body.sql);
  if (Array.isArray(r)) s.json({ cols: (f || []).map(c => c.name), rows: r });
  else s.json({ cols: ['ফলাফল'], rows: [{ 'ফলাফল': r.affectedRows + ' সারি প্রভাবিত' }] });
} catch (e) { fail(s, e); } });
app.listen(process.env.PORT || 3000, () => console.log('DB Studio গেটওয়ে চালু'));
