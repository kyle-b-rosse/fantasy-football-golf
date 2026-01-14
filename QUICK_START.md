# Quick Start Guide 🚀

## Simple 3-Step Setup

### Step 1: Install Dependencies
Open Terminal and run these commands:

```bash
cd fantasy-football-golf/backend
npm install
```

Wait for it to finish, then:

```bash
cd ../frontend
npm install
```

### Step 2: Start the Backend
In Terminal window #1:

```bash
cd backend
npm start
```

Keep this window open! You should see: "Server running on http://localhost:3001"

### Step 3: Start the Frontend
Open a NEW Terminal window and run:

```bash
cd frontend
npm start
```

Your browser will automatically open to http://localhost:3000

## That's It! 🎉

- Register a new account
- Pick your 3 worst-performing players
- Check the leaderboard
- Try to get the LOWEST score!

## Remember:
- Keep BOTH terminal windows open while using the app
- To stop the app, press Ctrl+C in both terminal windows

---

## What if something goes wrong?

### "Cannot find module" error
Run this in the folder with the error:
```bash
npm install
```

### "Port already in use"
Something else is using port 3000 or 3001. Restart your computer or:
- For Mac: `lsof -ti:3000 | xargs kill` (and same for 3001)
- For Windows: Open Task Manager and end Node.js processes

### Players not loading
- Wait 10-20 seconds after starting the backend
- Make sure you have internet connection
- Try refreshing the page

---

Need more help? Check README.md for detailed instructions!
