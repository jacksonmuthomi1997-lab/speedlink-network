# SpeedLink Network

A small full-stack dashboard for running a fiber ISP: manage broadband **plans** and
**subscribers**, and watch live operational stats (active subscribers and monthly
recurring revenue).

The project doubles as the reference application for this repository's Cloud Agent
development environment.

## Stack

| Layer    | Technology                                  |
| -------- | ------------------------------------------- |
| Backend  | Node.js + Express REST API, SQLite (`better-sqlite3`) |
| Frontend | React 18 + Vite                             |
| Tooling  | npm workspaces, `concurrently`, `node --test` |

## Project layout

```
.
├── server/            # Express API (port 4000), SQLite persistence + seed data
├── web/               # Vite + React dashboard (port 5173), proxies /api -> server
├── .cursor/           # Cloud Agent environment config
└── package.json       # npm workspaces + dev scripts
```

## Prerequisites

- Node.js >= 20 (developed against Node 22)
- A C/C++ toolchain (`build-essential`) for the native `better-sqlite3` module

## Getting started

```bash
npm install          # installs all workspaces + compiles better-sqlite3
npm run dev          # starts API (:4000) and web dashboard (:5173) together
```

Then open http://localhost:5173. The Vite dev server proxies `/api` to the
Express backend, which seeds three plans and two subscribers on first run.

You can also run the pieces individually:

```bash
npm run dev:server   # API only
npm run dev:web      # web only
npm run build        # production build of the web app
npm test             # API test suite (node --test)
```

## API

Base URL: `http://localhost:4000`

| Method | Path                    | Description                              |
| ------ | ----------------------- | ---------------------------------------- |
| GET    | `/api/health`           | Service health check                     |
| GET    | `/api/stats`            | Subscriber counts + monthly revenue      |
| GET    | `/api/plans`            | List broadband plans                     |
| POST   | `/api/plans`            | Create a plan                            |
| GET    | `/api/subscribers`      | List subscribers (with plan info)        |
| POST   | `/api/subscribers`      | Provision a subscriber                   |
| PATCH  | `/api/subscribers/:id`  | Update subscriber status                 |
| DELETE | `/api/subscribers/:id`  | Remove a subscriber                      |

Example:

```bash
curl -s localhost:4000/api/stats
curl -s -X POST localhost:4000/api/subscribers \
  -H 'content-type: application/json' \
  -d '{"name":"Jane Wanjiru","email":"jane@example.com","planId":2}'
```

## Data

SQLite database lives at `data/speedlink.db` (created automatically, git-ignored).
Set `DATABASE_PATH` to override the location.
