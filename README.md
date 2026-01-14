# Fantasy Football Golf ⛳🏈

A fantasy football game where the goal is to score as **LOW** as possible - just like real golf!

## Game Rules

- Select 3 NFL players: 1 QB, 1 RB, and 1 WR or TE
- Each player scores fantasy points using standard 0.5 PPR scoring
- **Goal: Score as close to 0 points as possible WITHOUT scoring exactly 0**
- Special Rules:
  - Scoring exactly 0 = 15 point penalty
  - Negative scores are GOOD (they stay negative)
  - Lowest total score wins!
- You can change your lineup until each player's game starts
- Global leaderboard shows all submitted lineups

## Tech Stack

- **Frontend**: React, React Router
- **Backend**: Node.js, Express
- **Database**: SQLite (easy, no setup needed)
- **NFL Data**: Sleeper API

## Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

Check if you have Node.js installed:
```bash
node --version
```

If not installed, download from: https://nodejs.org/

## Installation & Setup

### 1. Navigate to the Project Directory

```bash
cd fantasy-football-golf
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## Running the App

You'll need to run both the backend and frontend servers.

### Terminal 1 - Start the Backend Server

```bash
cd backend
npm start
```

You should see:
```
Server running on http://localhost:3001
Fantasy Football Golf Backend is ready!
```

### Terminal 2 - Start the Frontend Server

Open a NEW terminal window/tab:

```bash
cd frontend
npm start
```

The app will automatically open in your browser at `http://localhost:3000`

If it doesn't open automatically, manually go to: `http://localhost:3000`

## First Time Usage

1. **Register an Account**
   - Click "Register" 
   - Enter your email and password
   - Choose a username

2. **Select Your Lineup**
   - Choose 1 Quarterback
   - Choose 1 Running Back
   - Choose 1 Wide Receiver or Tight End
   - Click "Submit Lineup"

3. **View the Leaderboard**
   - Click "Leaderboard" in the navigation
   - See how you rank against other players
   - Scores update automatically every 5 minutes

## How Scoring Works

**Standard Fantasy Football Scoring (0.5 PPR):**
- Passing: 1 pt per 25 yards, 4 pts per TD, -2 pts per INT
- Rushing: 1 pt per 10 yards, 6 pts per TD
- Receiving: 0.5 pts per reception, 1 pt per 10 yards, 6 pts per TD
- Fumbles: -2 pts per fumble lost

**Golf Rules Applied:**
- If a player scores exactly 0.00 points → Gets 15 points (penalty)
- If a player scores negative points → Keeps the negative (this is good!)
- Otherwise → Score stays as-is

**Example:**
- QB scores 2.5 points
- RB scores -1.0 points (good!)
- WR scores 0.0 points → becomes 15 points (penalty!)
- **Total: 2.5 + (-1.0) + 15 = 16.5 points**

## Tips for Playing

1. **Look for backup/bench players** who might not get playing time
2. **Players in bad matchups** tend to score lower
3. **Avoid star players** - they usually score too many points!
4. **Change your lineup** before games start if needed
5. **Remember the 0-point penalty** - avoid players who might not play at all

## Troubleshooting

### Backend won't start
- Make sure you're in the `backend` folder
- Delete `node_modules` and run `npm install` again
- Check if port 3001 is already in use

### Frontend won't start
- Make sure you're in the `frontend` folder
- Delete `node_modules` and run `npm install` again
- Check if port 3000 is already in use

### Can't see any players
- Make sure backend is running first
- Wait a few seconds for the Sleeper API to load players
- Check your internet connection

### Scores not updating
- Scores update every 5 minutes automatically
- Games must be in progress or completed for scores to appear
- Check the NFL schedule to see if games are happening

## File Structure

```
fantasy-football-golf/
├── backend/
│   ├── server.js          # Main server file
│   ├── database.js        # Database setup
│   ├── auth.js            # Authentication middleware
│   ├── sleeper.js         # Sleeper API integration
│   ├── package.json       # Backend dependencies
│   └── .env               # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── App.js         # Main app component
│   │   └── api.js         # API service
│   ├── public/
│   └── package.json       # Frontend dependencies
└── README.md              # This file
```

## Features

✅ User authentication (register/login)
✅ Player selection with position validation
✅ Real-time scoring from Sleeper API
✅ Global leaderboard
✅ Automatic score updates
✅ Lineup modification before games start
✅ Golf scoring rules (0-point penalty, negative scores)
✅ Weekly reset
✅ Mobile-responsive design

## Future Enhancements

- Push notifications when scores update
- Historical stats and analytics
- Multiple leagues/groups
- Weekly prizes/achievements
- Player news and injury updates
- Advanced filtering and search

## Support

If you run into issues:
1. Make sure both backend and frontend are running
2. Check the browser console for errors (F12)
3. Check the terminal/console where the servers are running
4. Restart both servers

## Credits

- NFL data provided by [Sleeper API](https://docs.sleeper.app/)
- Built with React and Node.js

---

**Have fun trying to score as low as possible!** 🏌️‍♂️🏈
# fantasy-football-golf
