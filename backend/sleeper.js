const axios = require('axios');
const database = require('./database');

const SLEEPER_BASE_URL = 'https://api.sleeper.app/v1';

// Get current NFL state (week and season)
async function getNFLState() {
  try {
    const response = await axios.get(`${SLEEPER_BASE_URL}/state/nfl`);
    return response.data;
  } catch (error) {
    console.error('Error fetching NFL state:', error.message);
    // Return default values if API fails
    return {
      week: 1,
      season: new Date().getFullYear(),
      season_type: 'regular'
    };
  }
}

// Get all NFL players from Sleeper
async function getAllPlayers() {
  try {
    const response = await axios.get(`${SLEEPER_BASE_URL}/players/nfl`);
    return response.data;
  } catch (error) {
    console.error('Error fetching NFL players:', error.message);
    throw error;
  }
}

// Cache players in local database
async function cacheNFLPlayers() {
  try {
    console.log('Fetching NFL players from Sleeper API...');
    const players = await getAllPlayers();
    
    const insertStmt = database.prepare(`
      INSERT OR REPLACE INTO nfl_players 
      (player_id, full_name, first_name, last_name, position, team, status, last_updated)
      VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);

    const insertMany = database.transaction((playersList) => {
      for (const [playerId, player] of Object.entries(playersList)) {
        // Only cache active players with relevant positions
        if (player.position && ['QB', 'RB', 'WR', 'TE'].includes(player.position)) {
          insertStmt.run(
            playerId,
            player.full_name || `${player.first_name} ${player.last_name}`,
            player.first_name,
            player.last_name,
            player.position,
            player.team,
            player.status || 'Active'
          );
        }
      }
    });

    insertMany(players);
    console.log('NFL players cached successfully');
  } catch (error) {
    console.error('Error caching NFL players:', error.message);
  }
}

// Get players by position from cache
function getPlayersByPosition(position) {
  const stmt = database.prepare(`
    SELECT player_id, full_name, position, team, status
    FROM nfl_players
    WHERE position = ?
    ORDER BY full_name
  `);
  return stmt.all(position);
}

// Get NFL schedule for a specific week - handles both regular and playoff season
async function getWeekSchedule(week, season, seasonType = 'regular') {
  try {
    // Try playoff schedule first if we're in playoffs
    const url = seasonType === 'post' 
      ? `${SLEEPER_BASE_URL}/schedule/nfl/post/${season}/${week}`
      : `${SLEEPER_BASE_URL}/schedule/nfl/regular/${season}/${week}`;
    
    const response = await axios.get(url);
    return response.data || [];
  } catch (error) {
    // If playoff schedule fails, try regular season
    if (seasonType === 'post') {
      try {
        const response = await axios.get(`${SLEEPER_BASE_URL}/schedule/nfl/regular/${season}/${week}`);
        return response.data || [];
      } catch (err) {
        // Both failed
      }
    }
    
    // Don't spam errors during offseason
    if (error.response?.status === 404) {
      console.log(`Schedule not available for ${seasonType} season week ${week}`);
    } else {
      console.error('Error fetching schedule:', error.message);
    }
    return [];
  }
}

// Get teams playing in the current week
// Get teams playing in the current week
async function getTeamsPlayingThisWeek() {
  // Manually set playoff teams for this weekend
  const playoffTeams = ['NE', 'BUF', 'DEN', 'HOU', 'SEA', 'SF', 'LAR', 'CHI'];
  console.log(`Showing players from playoff teams: ${playoffTeams.join(', ')}`);
  return playoffTeams;
}

// Get players by position, filtered to only teams playing this week
async function getPlayersByPositionForCurrentWeek(position) {
  try {
    const teamsPlaying = await getTeamsPlayingThisWeek();
    
    // If we can't get the schedule (offseason or API error), return all players
    if (teamsPlaying.length === 0) {
      console.log('No schedule available - returning all players (likely offseason)');
      return getPlayersByPosition(position);
    }
    
    // Build SQL query with placeholders for teams
    const placeholders = teamsPlaying.map(() => '?').join(',');
    const stmt = database.prepare(`
      SELECT player_id, full_name, position, team, status
      FROM nfl_players
      WHERE position = ? AND team IN (${placeholders})
      ORDER BY full_name
    `);
    
    return stmt.all(position, ...teamsPlaying);
  } catch (error) {
    console.error('Error filtering players:', error.message);
    // Fallback to all players if filtering fails
    return getPlayersByPosition(position);
  }
}

// Calculate fantasy points with 0.5 PPR scoring
function calculateFantasyPoints(stats) {
  if (!stats) return 0;

  let points = 0;

  // Passing stats
  points += (stats.pass_yd || 0) * 0.04; // 1 point per 25 yards
  points += (stats.pass_td || 0) * 4;
  points += (stats.pass_int || 0) * -2;
  points += (stats.pass_2pt || 0) * 2;

  // Rushing stats
  points += (stats.rush_yd || 0) * 0.1; // 1 point per 10 yards
  points += (stats.rush_td || 0) * 6;
  points += (stats.rush_2pt || 0) * 2;

  // Receiving stats
  points += (stats.rec || 0) * 0.5; // 0.5 PPR
  points += (stats.rec_yd || 0) * 0.1; // 1 point per 10 yards
  points += (stats.rec_td || 0) * 6;
  points += (stats.rec_2pt || 0) * 2;

  // Fumbles
  points += (stats.fum_lost || 0) * -2;

  return points;
}

// Apply golf scoring rules
function applyGolfScoringRules(fantasyPoints) {
  // If exactly 0, apply 15 point penalty
  if (fantasyPoints === 0) {
    return 15;
  }
  // Negative scores stay negative
  // Positive scores stay positive
  return fantasyPoints;
}

// Get player stats for a specific week
async function getPlayerStats(playerId, week, year, seasonType = 'regular') {
  try {
    // Try to get stats - playoffs use 'post', regular season uses 'regular'
    const endpoint = seasonType === 'post' 
      ? `${SLEEPER_BASE_URL}/stats/nfl/post/${year}/${week}?season_type=post`
      : `${SLEEPER_BASE_URL}/stats/nfl/regular/${year}/${week}?season_type=regular`;
    
    const response = await axios.get(endpoint);
    
    const playerStats = response.data[playerId];
    if (!playerStats) {
      return null;
    }

    const rawPoints = calculateFantasyPoints(playerStats);
    const finalPoints = applyGolfScoringRules(rawPoints);

    return {
      rawPoints,
      finalPoints,
      stats: playerStats
    };
  } catch (error) {
    console.error(`Error fetching stats for player ${playerId}:`, error.message);
    return null;
  }
}

// Update lineup scores
async function updateLineupScores(week, year, seasonType = 'regular') {
  try {
    const lineups = database.prepare(`
      SELECT * FROM lineups 
      WHERE week = ? AND year = ? AND is_final = 0
    `).all(week, year);

    for (const lineup of lineups) {
      const qbStats = await getPlayerStats(lineup.qb_player_id, week, year, seasonType);
      const rbStats = await getPlayerStats(lineup.rb_player_id, week, year, seasonType);
      const wrTeStats = await getPlayerStats(lineup.wr_te_player_id, week, year, seasonType);

      const qbScore = qbStats ? qbStats.finalPoints : 0;
      const rbScore = rbStats ? rbStats.finalPoints : 0;
      const wrTeScore = wrTeStats ? wrTeStats.finalPoints : 0;
      const totalScore = qbScore + rbScore + wrTeScore;

      database.prepare(`
        UPDATE lineups
        SET qb_score = ?, rb_score = ?, wr_te_score = ?, total_score = ?
        WHERE id = ?
      `).run(qbScore, rbScore, wrTeScore, totalScore, lineup.id);

      // Cache the scores
      const cacheScore = database.prepare(`
        INSERT OR REPLACE INTO player_scores
        (player_id, week, year, fantasy_points, last_updated)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      `);

      if (qbStats) cacheScore.run(lineup.qb_player_id, week, year, qbScore);
      if (rbStats) cacheScore.run(lineup.rb_player_id, week, year, rbScore);
      if (wrTeStats) cacheScore.run(lineup.wr_te_player_id, week, year, wrTeScore);
    }

    console.log(`Updated scores for ${lineups.length} lineups`);
  } catch (error) {
    console.error('Error updating lineup scores:', error.message);
  }
}

module.exports = {
  getNFLState,
  getAllPlayers,
  cacheNFLPlayers,
  getPlayersByPosition,
  getPlayersByPositionForCurrentWeek,
  getTeamsPlayingThisWeek,
  calculateFantasyPoints,
  applyGolfScoringRules,
  getPlayerStats,
  updateLineupScores
};
