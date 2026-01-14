# Developer Notes 📝

## How the App Works

### Backend (server.js)
- **Express server** listens on port 3001
- **SQLite database** stores users, lineups, players, and scores
- **Sleeper API** fetches NFL players and scoring data
- **JWT authentication** keeps users logged in securely
- **Automatic updates**: Scores refresh every 5 minutes

### Frontend (React)
- **React Router** handles page navigation
- **Axios** makes API calls to the backend
- **localStorage** stores user token for staying logged in
- **Auto-refresh**: Leaderboard updates every 30 seconds

## Key Files to Understand

### Backend Files:
1. **server.js** - All the API endpoints (register, login, submit lineup, get leaderboard)
2. **database.js** - Sets up the SQLite tables
3. **sleeper.js** - Gets NFL data and calculates fantasy scores
4. **auth.js** - Checks if users are logged in

### Frontend Files:
1. **App.js** - Main app with routing
2. **api.js** - Functions to call the backend
3. **pages/LineupSelection.js** - Where you pick players
4. **pages/Leaderboard.js** - Shows rankings
5. **pages/Login.js & Register.js** - Authentication pages

## Making Changes

### Want to change the scoring rules?
Edit `backend/sleeper.js`:
- `calculateFantasyPoints()` - Change point values
- `applyGolfScoringRules()` - Change the 0-point penalty or negative rules

### Want to add more positions?
1. Update `backend/database.js` - Add columns to lineups table
2. Update `backend/server.js` - Modify lineup submission endpoint
3. Update `frontend/pages/LineupSelection.js` - Add new position selector

### Want to change colors/styling?
Edit `frontend/src/App.css`

### Want to add features?
1. Add backend endpoint in `backend/server.js`
2. Add API call in `frontend/src/api.js`
3. Use the API call in your React component

## Database Tables

**users**: id, email, password_hash, username
**lineups**: user_id, week, year, qb_player_id, rb_player_id, wr_te_player_id, scores
**nfl_players**: player_id, full_name, position, team
**player_scores**: player_id, week, year, fantasy_points

## API Endpoints

**Auth:**
- POST /api/auth/register - Create account
- POST /api/auth/login - Login
- GET /api/auth/me - Get current user

**Players:**
- GET /api/players/:position - Get players by position (QB, RB, WR, TE)

**Lineups:**
- POST /api/lineups - Submit/update lineup
- GET /api/lineups/mine - Get my current week lineup
- GET /api/lineups/history - Get all my past lineups

**Leaderboard:**
- GET /api/leaderboard - Get current week leaderboard
- GET /api/leaderboard/:week/:year - Get specific week

## Common Customizations

### Change auto-update intervals:
- Backend score updates: `backend/server.js` line ~30 (5 minutes)
- Frontend leaderboard refresh: `frontend/src/pages/Leaderboard.js` line ~15 (30 seconds)

### Change JWT expiration:
- `backend/server.js` - Look for `expiresIn: '7d'` (currently 7 days)

### Add email verification:
- You'll need to add a nodemailer package
- Create verification tokens in the database
- Send emails on registration

### Add forgot password:
- Similar to email verification
- Generate reset tokens
- Send email with reset link

## Testing Tips

### Test different scenarios:
1. Multiple users submitting lineups
2. Updating lineups before games
3. Different score combinations (negative, 0, positive)
4. Empty leaderboard vs full leaderboard

### Check the databases:
- Backend database: `backend/fantasy-golf.db`
- Use DB Browser for SQLite (free tool) to view data

## Deployment (When Ready)

### For Production:
1. **Backend**: Deploy to Heroku, Railway, or AWS
2. **Frontend**: Deploy to Vercel, Netlify, or AWS
3. **Database**: Upgrade to PostgreSQL for production
4. **Environment Variables**: Set JWT_SECRET to a secure random string

### Important Production Changes:
- Use PostgreSQL instead of SQLite
- Add rate limiting
- Add input validation
- Enable HTTPS only
- Set secure JWT secret
- Add error logging (Sentry)
- Add analytics

## Useful Commands

```bash
# Install new backend package
cd backend && npm install package-name

# Install new frontend package
cd frontend && npm install package-name

# View database
cd backend
sqlite3 fantasy-golf.db
.tables
SELECT * FROM users;
.exit

# Clear database (start fresh)
cd backend
rm fantasy-golf.db
npm start  # Will recreate empty database
```

## Resources

- **Sleeper API Docs**: https://docs.sleeper.app/
- **React Docs**: https://react.dev/
- **Express Docs**: https://expressjs.com/
- **SQLite Docs**: https://www.sqlite.org/docs.html

---

Good luck building! 🏈⛳
