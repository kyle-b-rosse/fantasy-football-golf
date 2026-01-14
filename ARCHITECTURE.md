# Fantasy Football Golf - Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         USER'S BROWSER                       │
│                     http://localhost:3000                    │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           │  React Frontend
                           │  (Port 3000)
                           │
        ┌──────────────────┴──────────────────┐
        │                                     │
   ┌────▼─────┐                         ┌────▼─────┐
   │  Login/  │                         │ Lineup   │
   │ Register │                         │ Selection│
   └────┬─────┘                         └────┬─────┘
        │                                     │
        │                ┌────────────────────┘
        │                │
        │           ┌────▼─────┐
        │           │ Leader   │
        │           │ board    │
        │           └────┬─────┘
        │                │
        └────────────────┴──────────────────┐
                                            │
                                   API Calls (axios)
                                            │
┌───────────────────────────────────────────▼───────────────┐
│                    EXPRESS BACKEND                         │
│                  http://localhost:3001                     │
│                                                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │   Auth       │  │   Lineup     │  │  Leaderboard │   │
│  │  Endpoints   │  │  Endpoints   │  │  Endpoints   │   │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘   │
│         │                  │                  │           │
│         └──────────────────┴──────────────────┘           │
│                            │                              │
│                    ┌───────▼────────┐                     │
│                    │  SQLite        │                     │
│                    │  Database      │                     │
│                    │  (fantasy-     │                     │
│                    │   golf.db)     │                     │
│                    └────────────────┘                     │
│                                                            │
│         External API Call every 5 min ──────┐             │
└──────────────────────────────────────────────┼─────────────┘
                                               │
                                               │
                                   ┌───────────▼──────────┐
                                   │   Sleeper API       │
                                   │  (NFL Data)         │
                                   │                     │
                                   │ - Player Info       │
                                   │ - Game Scores       │
                                   │ - Current Week      │
                                   └─────────────────────┘


DATA FLOW:

1. USER REGISTERS/LOGS IN
   Browser → Backend → Database → JWT Token → Browser

2. USER SELECTS LINEUP
   Browser → Backend (validate) → Database (save) → Response

3. SCORES UPDATE (Automatic)
   Sleeper API → Backend (fetch scores) → Database (update)

4. VIEW LEADERBOARD
   Browser → Backend → Database (query sorted scores) → Browser


DATABASE TABLES:

users                    lineups                  nfl_players
├── id                  ├── id                   ├── player_id
├── email               ├── user_id              ├── full_name
├── password_hash       ├── week                 ├── position
└── username            ├── year                 ├── team
                        ├── qb_player_id         └── status
                        ├── rb_player_id
                        ├── wr_te_player_id
                        ├── qb_score
                        ├── rb_score
                        ├── wr_te_score
                        └── total_score


SCORING CALCULATION:

1. Sleeper API provides raw stats
2. Backend calculates fantasy points (0.5 PPR)
3. Apply golf rules:
   - If score = 0 → score = 15 (penalty)
   - If score < 0 → keep negative
   - If score > 0 → keep as is
4. Sum all 3 player scores
5. Update database
6. Leaderboard sorts by lowest score
```
