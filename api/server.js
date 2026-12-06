// API for patient insights dashboard

const express = require('express');
const { Pool } = require('pg');

const app = express();
const pool = new Pool();
const PORT = 3001;

// Allowed filter regions
const SMOKER_VALUES = ['yes', 'no'];
const REGION_VALUES = ['northeast', 'northwest', 'southeast', 'southwest'];
const SEX_VALUES = ['male', 'female'];
const CHILDREN_VALUES = ['yes', 'no'];

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB is not reachable' });
  }
});

app.get('/api/insurance', async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT * FROM insurance LIMIT 5');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch insurance data' });
    }
});

app.get('/api/patient/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `SELECT * FROM insurance 
      WHERE patient_id = $1`, 
      [id]
    );

    if (rows.length == 0) {
      return res.status(404).json({ error:'Patient not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch patient' });
  }
});

app.get('/api/patients', async (req, res) => {
  try {
    const { smoker, region, sex, children } = req.query;
    
    // Check valid regions were entered
    if (smoker && !SMOKER_VALUES.includes(smoker)) { 
      return res.status(400).json({ error: "Invalid smoker value"});
    }
    if (region && !REGION_VALUES.includes(region)) { 
      return res.status(400).json({ error: "Invalid region value"});
    }
    if (sex && !SEX_VALUES.includes(sex)) { 
      return res.status(400).json({ error: "Invalid sex value"});
    }
    if (children && !CHILDREN_VALUES.includes(children)) { 
      return res.status(400).json({ error: "Invalid children value"});
    }

    const conditions = [];
    const params = [];

    // Create statements used in WHERE clause based on entered regions
    if (smoker) {
      params.push(smoker);
      conditions.push(`smoker = $${params.length}`);
    }
    if (region) {
      params.push(region);
      conditions.push(`region = $${params.length}`);
    }
    if (sex) {
      params.push(sex);
      conditions.push(`sex = $${params.length}`);
    }
    if (children) {
      if (children == 'yes') {
        conditions.push(`children > 0`);
      } else {
        conditions.push(`children = 0`);
      }
    }
    
    const whereSQL = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const { rows } = await pool.query(
      `SELECT * FROM insurance
      ${whereSQL}
      ORDER BY patient_id`,
      params
    );

    res.json(rows);
  } catch (err){
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch patients'});
  }
});

app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));