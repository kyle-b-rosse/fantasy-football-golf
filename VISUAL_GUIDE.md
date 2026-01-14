# Fantasy Football Golf - Visual Guide

## What You'll See When You Use the App

### 1. Login Page
```
┌────────────────────────────────────────┐
│   ⛳ Fantasy Football Golf             │
│                                        │
│         Login    Register              │
└────────────────────────────────────────┘

    ┌──────────────────────────────┐
    │  Login to Fantasy Football   │
    │           Golf                │
    │                               │
    │  Email:  ________________     │
    │                               │
    │  Password: ____________       │
    │                               │
    │      [    Login    ]          │
    │                               │
    │  Don't have an account?       │
    │       Register here           │
    └──────────────────────────────┘
```

### 2. Lineup Selection Page
```
┌─────────────────────────────────────────────┐
│   ⛳ Fantasy Football Golf                  │
│                                             │
│    My Lineup  |  Leaderboard    username ▼ │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  Select Your Lineup                         │
│                                             │
│  Week 15 - 2024 Season                      │
│  Goal: Score as close to 0 as possible      │
│  • Scoring exactly 0 = 15 point penalty     │
│  • Negative scores are good!                │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │ Quarterback (QB)                    │   │
│  │                                     │   │
│  │ [ Select a QB ▼ ]                  │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │ Running Back (RB)                   │   │
│  │                                     │   │
│  │ [ Select a RB ▼ ]                  │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │ Wide Receiver or Tight End (WR/TE) │   │
│  │                                     │   │
│  │ [ Select a WR or TE ▼ ]            │   │
│  └─────────────────────────────────────┘   │
│                                             │
│       [    Submit Lineup    ]               │
└─────────────────────────────────────────────┘
```

### 3. Leaderboard Page
```
┌──────────────────────────────────────────────────────────┐
│   ⛳ Fantasy Football Golf                               │
│                                                          │
│    My Lineup  |  Leaderboard    username ▼              │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│  Leaderboard                                             │
│                                                          │
│  Week 15 - 2024 Season                                   │
│  Rankings update automatically. Lower scores are better! │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Rank │ User    │ QB         │ RB        │ WR/TE   │ │
│  ├──────┼─────────┼────────────┼───────────┼─────────┤ │
│  │ 🥇 1 │ player1 │ J. Smith   │ J. Jones  │ T. Boyd │ │
│  │      │         │ -2.5 pts   │ 1.2 pts   │ 0.8 pts │ │
│  │      │         │            │           │ -0.5pts │ │
│  ├──────┼─────────┼────────────┼───────────┼─────────┤ │
│  │ 🥈 2 │ player2 │ B. Allen   │ D. Cook   │ A. Dillon││
│  │      │         │ 3.4 pts    │ 5.2 pts   │ -1.0pts │ │
│  │      │         │            │           │ 7.6 pts │ │
│  ├──────┼─────────┼────────────┼───────────┼─────────┤ │
│  │ 🥉 3 │ you     │ T. Taylor  │ K. Walker │ M. Evans│ │
│  │      │ (You)   │ 4.8 pts    │ 2.1 pts   │ 3.2 pts │ │
│  │      │         │            │           │ 10.1pts │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  Scoring Guide:                                          │
│  • Green (Negative) = Great! You're under par            │
│  • Red (Positive) = Over par                             │
│  • Orange (15 pts) = Penalty for scoring exactly 0       │
└──────────────────────────────────────────────────────────┘
```

## Color Scheme

- **Background**: Blue gradient
- **Cards**: White with shadows
- **Headers**: Dark blue
- **Buttons**: Blue (primary actions)
- **Positive scores**: Red text
- **Negative scores**: Green text (good!)
- **Penalty scores**: Orange text
- **Your lineup**: Light blue highlight

## Mobile Responsive

The app automatically adjusts for mobile devices:
- Stacked layout on small screens
- Touch-friendly buttons
- Scrollable tables
- Easy navigation

## What Happens When You Use It

1. **Register/Login**
   - Create account or login
   - Token stored so you stay logged in

2. **Select Lineup**
   - Dropdown menus show all NFL players
   - Can pick any player (backups, starters, anyone!)
   - Submit button saves your choices
   - Can change until games start

3. **View Leaderboard**
   - See all users' lineups
   - Scores update every 30 seconds
   - Your lineup highlighted in blue
   - Rankings show who's winning (lowest score)

4. **During Games**
   - Backend fetches scores every 5 minutes
   - Your lineup scores update automatically
   - Leaderboard re-ranks automatically
   - No need to refresh!

## Scoring Examples Shown

**Good Lineup (Low Score):**
- QB: -2.5 points ✅ (lost yardage, got sacked)
- RB: 1.2 points ✅ (barely played)
- WR: -0.5 points ✅ (fumbled)
- **Total: -0.5 points** (GREAT!)

**Bad Lineup (High Score):**
- QB: 18.5 points ❌ (threw 2 TDs)
- RB: 12.3 points ❌ (100 yards rushing)
- WR: 15.0 points ❌ (got penalty for 0)
- **Total: 45.8 points** (too high!)

**Mixed Lineup:**
- QB: 4.8 points
- RB: 2.1 points
- WR: 3.2 points
- **Total: 10.1 points** (decent)

## Navigation

Click between pages:
- **My Lineup** - Set your players
- **Leaderboard** - See rankings
- **Logout** - Sign out

## Tips for Using

1. Look for **backup players** who won't play
2. Pick players in **bad matchups**
3. Avoid **star players** (they score too much)
4. Watch for **0-point penalty** - pick players who will play a little
5. **Negative is good!** Players with fumbles/interceptions help you win

---

Enjoy trying to score as LOW as possible! 🏌️‍♂️🏈
