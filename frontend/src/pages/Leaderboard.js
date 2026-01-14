import React, { useState, useEffect } from 'react';
import { leaderboardAPI, nflAPI } from '../api';

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nflState, setNflState] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadLeaderboard();
    const user = JSON.parse(localStorage.getItem('user'));
    setCurrentUser(user);

    // Auto-refresh every 30 seconds
    const interval = setInterval(loadLeaderboard, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadLeaderboard = async () => {
    try {
      const [leaderboardRes, stateRes] = await Promise.all([
        leaderboardAPI.getCurrent(),
        nflAPI.getState(),
      ]);

      setLeaderboard(leaderboardRes.data);
      setNflState(stateRes.data);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreClassName = (score) => {
    if (score === 15) return 'score-penalty';
    if (score < 0) return 'score-negative';
    return 'score-positive';
  };

  const getRankClassName = (index) => {
    if (index === 0) return 'rank-1';
    if (index === 1) return 'rank-2';
    if (index === 2) return 'rank-3';
    return '';
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <div className="loading">Loading leaderboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Leaderboard</h2>
        
        {nflState && (
          <div className="info-box">
            <h4>Week {nflState.week} - {nflState.season} Season</h4>
            <p>Rankings update automatically as games progress. Lower scores are better!</p>
          </div>
        )}

        {leaderboard.length === 0 ? (
          <div className="empty-state">
            <h3>No lineups submitted yet</h3>
            <p>Be the first to submit a lineup!</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>User</th>
                  <th>QB</th>
                  <th>RB</th>
                  <th>WR/TE</th>
                  <th>Total Score</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry, index) => {
                  const isMyLineup = currentUser && entry.user_id === currentUser.id;
                  return (
                    <tr 
                      key={entry.id} 
                      className={`${getRankClassName(index)} ${isMyLineup ? 'my-lineup' : ''}`}
                    >
                      <td>
                        {index === 0 && '🥇 '}
                        {index === 1 && '🥈 '}
                        {index === 2 && '🥉 '}
                        {index + 1}
                      </td>
                      <td>
                        <strong>{entry.username}</strong>
                        {isMyLineup && ' (You)'}
                      </td>
                      <td>
                        {entry.qb_player_name}
                        <br />
                        <span className={getScoreClassName(entry.qb_score)}>
                          {entry.qb_score.toFixed(2)} pts
                        </span>
                      </td>
                      <td>
                        {entry.rb_player_name}
                        <br />
                        <span className={getScoreClassName(entry.rb_score)}>
                          {entry.rb_score.toFixed(2)} pts
                        </span>
                      </td>
                      <td>
                        {entry.wr_te_player_name}
                        <br />
                        <span className={getScoreClassName(entry.wr_te_score)}>
                          {entry.wr_te_score.toFixed(2)} pts
                        </span>
                      </td>
                      <td>
                        <strong className={getScoreClassName(entry.total_score)}>
                          {entry.total_score.toFixed(2)} pts
                        </strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ marginTop: '1rem', color: '#666', fontSize: '0.9rem' }}>
          <p><strong>Scoring Guide:</strong></p>
          <ul style={{ marginLeft: '1.5rem' }}>
            <li><span className="score-negative">Green (Negative)</span> = Great! You're under par</li>
            <li><span className="score-positive">Red (Positive)</span> = Over par</li>
            <li><span className="score-penalty">Orange (15 pts)</span> = Penalty for scoring exactly 0</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;
