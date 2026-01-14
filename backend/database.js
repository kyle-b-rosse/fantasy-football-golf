const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'fantasy-golf.db');
let db = null;

// Initialize database
async function initializeDatabase() {
  const SQL = await initSqlJs();
  
  // Load existing database if it exists
  if (fs.existsSync(dbPath)) {
    const filebuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(filebuffer);
  } else {
    db = new SQL.Database();
  }

  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON');

  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      username TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Lineups table
  db.run(`
    CREATE TABLE IF NOT EXISTS lineups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      week INTEGER NOT NULL,
      year INTEGER NOT NULL,
      qb_player_id TEXT NOT NULL,
      qb_player_name TEXT NOT NULL,
      rb_player_id TEXT NOT NULL,
      rb_player_name TEXT NOT NULL,
      wr_te_player_id TEXT NOT NULL,
      wr_te_player_name TEXT NOT NULL,
      qb_score REAL DEFAULT 0,
      rb_score REAL DEFAULT 0,
      wr_te_score REAL DEFAULT 0,
      total_score REAL DEFAULT 0,
      is_final BOOLEAN DEFAULT 0,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, week, year)
    )
  `);

  // NFL Players cache table
  db.run(`
    CREATE TABLE IF NOT EXISTS nfl_players (
      player_id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      first_name TEXT,
      last_name TEXT,
      position TEXT NOT NULL,
      team TEXT,
      status TEXT,
      last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Player scores table
  db.run(`
    CREATE TABLE IF NOT EXISTS player_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id TEXT NOT NULL,
      week INTEGER NOT NULL,
      year INTEGER NOT NULL,
      fantasy_points REAL NOT NULL,
      game_started BOOLEAN DEFAULT 1,
      last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(player_id, week, year)
    )
  `);

  // Save database to file
  saveDatabase();

  console.log('Database initialized successfully');
}

function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

// Wrapper functions to match better-sqlite3 API
function prepare(sql) {
  return {
    run: (...params) => {
      try {
        db.run(sql, params);
        saveDatabase();
        return { lastInsertRowid: db.exec('SELECT last_insert_rowid()')[0].values[0][0] };
      } catch (error) {
        console.error('SQL Error:', error);
        throw error;
      }
    },
    get: (...params) => {
      try {
        const result = db.exec(sql, params);
        if (result.length === 0) return null;
        const row = result[0];
        const obj = {};
        row.columns.forEach((col, i) => {
          obj[col] = row.values[0][i];
        });
        return obj;
      } catch (error) {
        console.error('SQL Error:', error);
        throw error;
      }
    },
    all: (...params) => {
      try {
        const result = db.exec(sql, params);
        if (result.length === 0) return [];
        const row = result[0];
        return row.values.map(values => {
          const obj = {};
          row.columns.forEach((col, i) => {
            obj[col] = values[i];
          });
          return obj;
        });
      } catch (error) {
        console.error('SQL Error:', error);
        throw error;
      }
    }
  };
}

function transaction(fn) {
  return (data) => {
    try {
      fn(data);
      saveDatabase();
    } catch (error) {
      console.error('Transaction error:', error);
      throw error;
    }
  };
}

module.exports = {
  initialize: initializeDatabase,
  prepare,
  transaction,
  get db() { return db; }
};
