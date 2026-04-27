const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'habits.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database', err);
  } else {
    console.log('Connected to SQLite database');
    db.run(`
      CREATE TABLE IF NOT EXISTS habits (
        id TEXT PRIMARY KEY,
        name TEXT,
        category TEXT,
        frequency TEXT,
        reminderTime TEXT,
        notes TEXT,
        completions TEXT,
        reflections TEXT,
        createdAt TEXT,
        orderIndex INTEGER
      )
    `);
  }
});

module.exports = db;
