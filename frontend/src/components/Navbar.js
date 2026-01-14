import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar({ isAuthenticated, setIsAuthenticated }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    navigate('/login');
  };

  return (
    <div className="navbar">
      <h1>⛳ Fantasy Football Golf</h1>
      
      {isAuthenticated ? (
        <nav>
          <Link to="/">My Lineup</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          <span style={{ color: '#666' }}>
            {user.username || user.email}
          </span>
          <button onClick={handleLogout}>Logout</button>
        </nav>
      ) : (
        <nav>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </nav>
      )}
    </div>
  );
}

export default Navbar;
