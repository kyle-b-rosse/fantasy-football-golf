import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import LineupSelection from './pages/LineupSelection';
import Leaderboard from './pages/Leaderboard';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <div className="app">
        <Navbar isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated} />
        
        <Routes>
          <Route 
            path="/login" 
            element={
              isAuthenticated ? 
                <Navigate to="/" /> : 
                <Login setIsAuthenticated={setIsAuthenticated} />
            } 
          />
          
          <Route 
            path="/register" 
            element={
              isAuthenticated ? 
                <Navigate to="/" /> : 
                <Register setIsAuthenticated={setIsAuthenticated} />
            } 
          />
          
          <Route 
            path="/" 
            element={
              isAuthenticated ? 
                <LineupSelection /> : 
                <Navigate to="/login" />
            } 
          />
          
          <Route 
            path="/leaderboard" 
            element={
              isAuthenticated ? 
                <Leaderboard /> : 
                <Navigate to="/login" />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
