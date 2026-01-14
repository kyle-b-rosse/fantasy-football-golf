import React, { useState, useEffect } from 'react';
import { playersAPI, lineupsAPI, nflAPI } from '../api';

function LineupSelection() {
  const [qbs, setQbs] = useState([]);
  const [rbs, setRbs] = useState([]);
  const [wrTes, setWrTes] = useState([]);
  
  const [selectedQB, setSelectedQB] = useState('');
  const [selectedRB, setSelectedRB] = useState('');
  const [selectedWRTE, setSelectedWRTE] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [nflState, setNflState] = useState(null);
  const [existingLineup, setExistingLineup] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load NFL state
      const stateRes = await nflAPI.getState();
      setNflState(stateRes.data);

      // Load players
      const [qbRes, rbRes, wrRes, teRes] = await Promise.all([
        playersAPI.getByPosition('QB'),
        playersAPI.getByPosition('RB'),
        playersAPI.getByPosition('WR'),
        playersAPI.getByPosition('TE'),
      ]);

      setQbs(qbRes.data);
      setRbs(rbRes.data);
      // Combine WR and TE
      setWrTes([...wrRes.data, ...teRes.data].sort((a, b) => 
        a.full_name.localeCompare(b.full_name)
      ));

      // Load existing lineup
      const lineupRes = await lineupsAPI.getMine();
      if (lineupRes.data) {
        setExistingLineup(lineupRes.data);
        setSelectedQB(lineupRes.data.qb_player_id);
        setSelectedRB(lineupRes.data.rb_player_id);
        setSelectedWRTE(lineupRes.data.wr_te_player_id);
      }

    } catch (error) {
      console.error('Error loading data:', error);
      setMessage({ 
        type: 'error', 
        text: 'Failed to load players. Please refresh the page.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedQB || !selectedRB || !selectedWRTE) {
      setMessage({ type: 'error', text: 'Please select all three positions!' });
      return;
    }

    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const qb = qbs.find(p => p.player_id === selectedQB);
      const rb = rbs.find(p => p.player_id === selectedRB);
      const wrTe = wrTes.find(p => p.player_id === selectedWRTE);

      await lineupsAPI.submit({
        qb: { id: qb.player_id, name: qb.full_name },
        rb: { id: rb.player_id, name: rb.full_name },
        wrTe: { id: wrTe.player_id, name: wrTe.full_name },
      });

      setMessage({ 
        type: 'success', 
        text: existingLineup ? 'Lineup updated successfully!' : 'Lineup submitted successfully!' 
      });

      // Reload to get updated lineup
      setTimeout(() => loadData(), 1000);
    } catch (error) {
      console.error('Error submitting lineup:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.error || 'Failed to submit lineup. Please try again.' 
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <div className="loading">Loading players...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Select Your Lineup</h2>
        
        {nflState && (
          <div className="info-box">
            <h4>Week {nflState.week} - {nflState.season} Season</h4>
            <p>Select 3 players who you think will score the LOWEST fantasy points.</p>
            <p><strong>Note:</strong> During the NFL season, only players from teams playing this week are shown.</p>
            <ul>
              <li>Goal: Score as close to 0 as possible (without hitting exactly 0)</li>
              <li>Scoring exactly 0 points = 15 point penalty</li>
              <li>Negative scores are good! (keep the negative)</li>
              <li>You can change your lineup until each player's game starts</li>
            </ul>
          </div>
        )}

        {message.text && (
          <div className={message.type === 'error' ? 'error-message' : 'success-message'}>
            {message.text}
          </div>
        )}

        {existingLineup && (
          <div className="info-box" style={{ background: '#e8f5e9' }}>
            <h4>Current Lineup</h4>
            <p>QB: {existingLineup.qb_player_name} ({existingLineup.qb_score} pts)</p>
            <p>RB: {existingLineup.rb_player_name} ({existingLineup.rb_score} pts)</p>
            <p>WR/TE: {existingLineup.wr_te_player_name} ({existingLineup.wr_te_score} pts)</p>
            <p><strong>Total: {existingLineup.total_score} pts</strong></p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="lineup-form">
          <div className="position-select">
            <h3>Quarterback (QB)</h3>
            <div className="form-group">
              <select 
                value={selectedQB} 
                onChange={(e) => setSelectedQB(e.target.value)}
                required
              >
                <option value="">Select a QB</option>
                {qbs.map(player => (
                  <option key={player.player_id} value={player.player_id}>
                    {player.full_name} {player.team ? `- ${player.team}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="position-select">
            <h3>Running Back (RB)</h3>
            <div className="form-group">
              <select 
                value={selectedRB} 
                onChange={(e) => setSelectedRB(e.target.value)}
                required
              >
                <option value="">Select a RB</option>
                {rbs.map(player => (
                  <option key={player.player_id} value={player.player_id}>
                    {player.full_name} {player.team ? `- ${player.team}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="position-select">
            <h3>Wide Receiver or Tight End (WR/TE)</h3>
            <div className="form-group">
              <select 
                value={selectedWRTE} 
                onChange={(e) => setSelectedWRTE(e.target.value)}
                required
              >
                <option value="">Select a WR or TE</option>
                {wrTes.map(player => (
                  <option key={player.player_id} value={player.player_id}>
                    {player.full_name} ({player.position}) {player.team ? `- ${player.team}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Submitting...' : existingLineup ? 'Update Lineup' : 'Submit Lineup'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LineupSelection;
