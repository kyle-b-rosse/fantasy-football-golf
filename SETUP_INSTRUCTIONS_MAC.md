# 🏈⛳ Fantasy Football Golf - Complete Setup Instructions for Mac

## What You're Getting

A complete, ready-to-run Fantasy Football Golf application where players compete to score the LOWEST fantasy football points possible!

## Step-by-Step Setup (Simple!)

### 1. Move the Project to Your Mac

You'll need to move the `fantasy-football-golf` folder to your Mac's `src` directory.

If the folder is already in your `src` directory, skip to step 2!

Otherwise:
```bash
# Navigate to where you downloaded the folder
cd ~/Downloads  # or wherever you saved it

# Move it to your src directory
mv fantasy-football-golf ~/src/

# Navigate into the project
cd ~/src/fantasy-football-golf
```

### 2. Check Node.js is Installed

```bash
node --version
```

You should see something like `v18.x.x` or `v20.x.x`

If you see "command not found", install Node.js from: https://nodejs.org/

### 3. Install Backend Dependencies

```bash
cd ~/src/fantasy-football-golf/backend
npm install
```

This will take 1-2 minutes. You'll see a progress bar.

### 4. Install Frontend Dependencies

```bash
cd ~/src/fantasy-football-golf/frontend
npm install
```

This will take 2-3 minutes.

### 5. Start the Backend Server

Open Terminal and run:

```bash
cd ~/src/fantasy-football-golf/backend
npm start
```

✅ You should see:
```
Server running on http://localhost:3001
Fantasy Football Golf Backend is ready!
Database initialized successfully
Fetching NFL players from Sleeper API...
NFL players cached successfully
```

**KEEP THIS TERMINAL WINDOW OPEN!**

### 6. Start the Frontend (in a NEW Terminal Window)

Open a NEW Terminal window (Command + N) and run:

```bash
cd ~/src/fantasy-football-golf/frontend
npm start
```

✅ Your browser will automatically open to http://localhost:3000

**KEEP THIS TERMINAL WINDOW OPEN TOO!**

## 🎉 You're Done! Now Use the App:

1. **Register** - Create an account with your email
2. **Select Players** - Pick 1 QB, 1 RB, 1 WR/TE who you think will score low
3. **Check Leaderboard** - See how you rank!

## Stopping the App

When you're done:
1. Go to each Terminal window
2. Press `Control + C` to stop each server

## Starting the App Again Later

You'll always need to run BOTH servers:

**Terminal 1:**
```bash
cd ~/src/fantasy-football-golf/backend
npm start
```

**Terminal 2:**
```bash
cd ~/src/fantasy-football-golf/frontend
npm start
```

## Troubleshooting

### "Port 3000 already in use"
Something else is using that port. Either:
- Close other apps that might use it
- Or run: `lsof -ti:3000 | xargs kill`

### "Port 3001 already in use"
Run: `lsof -ti:3001 | xargs kill`

### Players not loading
- Wait 10-20 seconds after starting the backend
- Check your internet connection
- Refresh the browser page

### "Cannot find module"
In the folder with the error, run:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Database issues
To reset everything:
```bash
cd ~/src/fantasy-football-golf/backend
rm fantasy-golf.db
npm start  # Will create a fresh database
```

## File Structure

```
fantasy-football-golf/
├── README.md              ← Main documentation
├── QUICK_START.md         ← Quick reference
├── ARCHITECTURE.md        ← How it all works
├── DEV_NOTES.md           ← Developer notes
│
├── backend/               ← Server code
│   ├── server.js          ← Main server
│   ├── database.js        ← Database setup
│   ├── sleeper.js         ← NFL data
│   ├── auth.js            ← Authentication
│   └── package.json       ← Dependencies
│
└── frontend/              ← Website code
    ├── src/
    │   ├── pages/         ← Login, Lineup, Leaderboard
    │   ├── components/    ← Navbar
    │   ├── App.js         ← Main app
    │   └── api.js         ← Backend communication
    └── package.json       ← Dependencies
```

## URLs to Remember

- **Frontend (Website)**: http://localhost:3000
- **Backend (API)**: http://localhost:3001

## What This App Does

✅ User registration and authentication
✅ Select 3 NFL players per week
✅ Automatic scoring from real NFL games
✅ Live leaderboard
✅ Golf-style scoring (lowest wins!)
✅ Special rules (0 = penalty, negative = good!)

## Getting Help

1. Check README.md for detailed info
2. Check DEV_NOTES.md if you want to modify code
3. Check ARCHITECTURE.md to understand how it works

---

## Quick Command Reference

```bash
# Start backend
cd ~/src/fantasy-football-golf/backend && npm start

# Start frontend (in new terminal)
cd ~/src/fantasy-football-golf/frontend && npm start

# Stop servers
Press Control + C in each terminal

# Reset database
cd ~/src/fantasy-football-golf/backend && rm fantasy-golf.db

# Reinstall dependencies
rm -rf node_modules package-lock.json && npm install
```

---

**Enjoy your Fantasy Football Golf game!** 🏈⛳

Try to find those players who will score the LOWEST - just like real golf!
