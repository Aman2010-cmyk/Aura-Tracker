const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Get all habits
app.get('/api/habits', (req, res) => {
  db.all('SELECT * FROM habits ORDER BY orderIndex ASC', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    const habits = rows.map(row => ({
      ...row,
      completions: JSON.parse(row.completions || '[]'),
      reflections: JSON.parse(row.reflections || '{}')
    }));
    res.json(habits);
  });
});

// Add a habit
app.post('/api/habits', (req, res) => {
  const { id, name, category, frequency, reminderTime, notes, completions, reflections, createdAt, orderIndex } = req.body;
  const sql = `INSERT INTO habits (id, name, category, frequency, reminderTime, notes, completions, reflections, createdAt, orderIndex) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const params = [
    id, name, category, frequency, reminderTime, notes,
    JSON.stringify(completions || []),
    JSON.stringify(reflections || {}),
    createdAt, orderIndex || 0
  ];

  db.run(sql, params, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'success', id });
  });
});

// Update a habit
app.put('/api/habits/:id', (req, res) => {
  const { name, category, frequency, reminderTime, notes, completions, reflections, orderIndex } = req.body;
  let updates = [];
  let params = [];

  if (name !== undefined) { updates.push('name = ?'); params.push(name); }
  if (category !== undefined) { updates.push('category = ?'); params.push(category); }
  if (frequency !== undefined) { updates.push('frequency = ?'); params.push(frequency); }
  if (reminderTime !== undefined) { updates.push('reminderTime = ?'); params.push(reminderTime); }
  if (notes !== undefined) { updates.push('notes = ?'); params.push(notes); }
  if (completions !== undefined) { updates.push('completions = ?'); params.push(JSON.stringify(completions)); }
  if (reflections !== undefined) { updates.push('reflections = ?'); params.push(JSON.stringify(reflections)); }
  if (orderIndex !== undefined) { updates.push('orderIndex = ?'); params.push(orderIndex); }

  if (updates.length === 0) {
    res.status(400).json({ error: 'No fields to update' });
    return;
  }

  params.push(req.params.id);
  const sql = `UPDATE habits SET ${updates.join(', ')} WHERE id = ?`;

  db.run(sql, params, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'success', changes: this.changes });
  });
});

// Delete a habit
app.delete('/api/habits/:id', (req, res) => {
  db.run('DELETE FROM habits WHERE id = ?', req.params.id, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'deleted', changes: this.changes });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
