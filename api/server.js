const express = require('express');
const { Pool } = require('pg');

const app = express();
const pool = new Pool();

app.get('/api/patients', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM insurance LIMIT 5;');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Query failed' });
  }
});

app.listen(3001, () => console.log('API listening on 3001'));