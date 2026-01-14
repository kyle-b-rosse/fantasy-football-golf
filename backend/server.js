require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const database = require('./database');
const authenticateToken = require('./auth');
const sleeper = require('./sleeper');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database and start server
(async () => {
  await database.initialize();
  
  // Cache NFL players on startup
  sleeper.cacheNFLPlayers().catch(console.error);
  
  // Update scores every 5 minutes during games
  setInterval(async () => {
    try {
      const nflState = await sleeper.getNFLState();
      await sleeper.updateLineupScores(nflState.week, nflState.season, nflState.season_type);
    } catch (error) {
      console.error('Error in score update interval:', error.message);
    }
  }, 5 * 60 * 1000); // 5 minutes
})();

// ==================== AUTH ROUTES ====================

// Register new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, username } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Check if user already exists
    const existingUser = database.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Insert user
    const result = database.prepare(`
      INSERT INTO users (email, password_hash, username)
      VALUES (?, ?, ?)
    `).run(email, passwordHash, username || email.split('@')[0]);

    // Generate token
    const token = jwt.sign(
      { userId: result.lastInsertRowid, email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: result.lastInsertRowid,
        email,
        username: username || email.split('@')[0]
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Find user
    const user = database.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Get current user
app.get('/api/auth/me', authenticateToken, (req, res) => {
  try {
    const user = database.prepare('SELECT id, email, username FROM users WHERE id = ?').get(req.user.userId);
    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ==================== NFL STATE ROUTES ====================

// Get current NFL week and season
app.get('/api/nfl/state', async (req, res) => {
  try {
    const state = await sleeper.getNFLState();
    res.json(state);
  } catch (error) {
    console.error('NFL state error:', error);
    res.status(500).json({ error: 'Failed to fetch NFL state' });
  }
});

// ==================== PLAYER ROUTES ====================

// Get players by position (filtered to teams playing this week)
app.get('/api/players/:position', async (req, res) => {
  try {
    const { position } = req.params;
    
    if (!['QB', 'RB', 'WR', 'TE'].includes(position.toUpperCase())) {
      return res.status(400).json({ error: 'Invalid position' });
    }

    const players = await sleeper.getPlayersByPositionForCurrentWeek(position.toUpperCase());
    res.json(players);
  } catch (error) {
    console.error('Get players error:', error);
    res.status(500).json({ error: 'Failed to fetch players' });
  }
});

// Refresh player cache
app.post('/api/players/refresh', authenticateToken, async (req, res) => {
  try {
    await sleeper.cacheNFLPlayers();
    res.json({ message: 'Players refreshed successfully' });
  } catch (error) {
    console.error('Refresh players error:', error);
    res.status(500).json({ error: 'Failed to refresh players' });
  }
});

// ==================== LINEUP ROUTES ====================

// Submit lineup
app.post('/api/lineups', authenticateToken, async (req, res) => {
  try {
    const { qb, rb, wrTe } = req.body;
    const userId = req.user.userId;

    if (!qb || !rb || !wrTe) {
      return res.status(400).json({ error: 'All three positions required (QB, RB, WR/TE)' });
    }

    // Validate positions
    const qbPlayer = database.prepare('SELECT * FROM nfl_players WHERE player_id = ? AND position = ?').get(qb.id, 'QB');
    const rbPlayer = database.prepare('SELECT * FROM nfl_players WHERE player_id = ? AND position = ?').get(rb.id, 'RB');
    const wrTePlayer = database.prepare('SELECT * FROM nfl_players WHERE player_id = ? AND position IN (?, ?)').get(wrTe.id, 'WR', 'TE');

    if (!qbPlayer || !rbPlayer || !wrTePlayer) {
      return res.status(400).json({ error: 'Invalid player selections or positions' });
    }

    // Get current NFL week
    const nflState = await sleeper.getNFLState();

    // Check if lineup already exists for this user and week
    const existingLineup = database.prepare(`
      SELECT * FROM lineups WHERE user_id = ? AND week = ? AND year = ?
    `).get(userId, nflState.week, nflState.season);

    if (existingLineup) {
      // Update existing lineup
      database.prepare(`
        UPDATE lineups
        SET qb_player_id = ?, qb_player_name = ?,
            rb_player_id = ?, rb_player_name = ?,
            wr_te_player_id = ?, wr_te_player_name = ?,
            submitted_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(
        qb.id, qbPlayer.full_name,
        rb.id, rbPlayer.full_name,
        wrTe.id, wrTePlayer.full_name,
        existingLineup.id
      );

      res.json({ 
        message: 'Lineup updated successfully',
        lineupId: existingLineup.id
      });
    } else {
      // Create new lineup
      const result = database.prepare(`
        INSERT INTO lineups
        (user_id, week, year, qb_player_id, qb_player_name, rb_player_id, rb_player_name, wr_te_player_id, wr_te_player_name)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        userId, nflState.week, nflState.season,
        qb.id, qbPlayer.full_name,
        rb.id, rbPlayer.full_name,
        wrTe.id, wrTePlayer.full_name
      );

      res.status(201).json({ 
        message: 'Lineup submitted successfully',
        lineupId: result.lastInsertRowid
      });
    }
  } catch (error) {
    console.error('Submit lineup error:', error);
    res.status(500).json({ error: 'Failed to submit lineup' });
  }
});

// Get user's lineup for current week
app.get('/api/lineups/mine', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const nflState = await sleeper.getNFLState();

    const lineup = database.prepare(`
      SELECT * FROM lineups
      WHERE user_id = ? AND week = ? AND year = ?
    `).get(userId, nflState.week, nflState.season);

    res.json(lineup);
  } catch (error) {
    console.error('Get my lineup error:', error);
    res.status(500).json({ error: 'Failed to fetch lineup' });
  }
});

// Get user's lineup history
app.get('/api/lineups/history', authenticateToken, (req, res) => {
  try {
    const userId = req.user.userId;

    const lineups = database.prepare(`
      SELECT * FROM lineups
      WHERE user_id = ?
      ORDER BY year DESC, week DESC
    `).all(userId);

    res.json(lineups);
  } catch (error) {
    console.error('Get lineup history error:', error);
    res.status(500).json({ error: 'Failed to fetch lineup history' });
  }
});

// ==================== LEADERBOARD ROUTES ====================

// Get leaderboard for current week
app.get('/api/leaderboard', async (req, res) => {
  try {
    const nflState = await sleeper.getNFLState();

    const leaderboard = database.prepare(`
      SELECT 
        l.*,
        u.username,
        u.email
      FROM lineups l
      JOIN users u ON l.user_id = u.id
      WHERE l.week = ? AND l.year = ?
      ORDER BY l.total_score ASC, l.submitted_at ASC
    `).all(nflState.week, nflState.season);

    res.json(leaderboard);
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Get leaderboard for specific week
app.get('/api/leaderboard/:week/:year', (req, res) => {
  try {
    const { week, year } = req.params;

    const leaderboard = database.prepare(`
      SELECT 
        l.*,
        u.username,
        u.email
      FROM lineups l
      JOIN users u ON l.user_id = u.id
      WHERE l.week = ? AND l.year = ?
      ORDER BY l.total_score ASC, l.submitted_at ASC
    `).all(week, year);

    res.json(leaderboard);
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// ==================== ADMIN/UTILITY ROUTES ====================

// Manually trigger score update
app.post('/api/admin/update-scores', authenticateToken, async (req, res) => {
  try {
    const nflState = await sleeper.getNFLState();
    await sleeper.updateLineupScores(nflState.week, nflState.season, nflState.season_type);
    res.json({ message: 'Scores updated successfully' });
  } catch (error) {
    console.error('Update scores error:', error);
    res.status(500).json({ error: 'Failed to update scores' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Fantasy Football Golf API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Fantasy Football Golf Backend is ready!');
});
