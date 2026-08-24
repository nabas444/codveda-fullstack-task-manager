# Codveda Full-Stack Task Manager (CRUD)

**Document ID:** CVD-WD-3.1 · **Track:** Web Development · **Stack:** Node.js · Express · PostgreSQL (Sequelize) · React 18 (Vite)

A REST API built with Express and PostgreSQL, consumed by a React client. Tasks are created, read, updated and deleted entirely through the API — there is no local-only mock data, and the board always reflects real database state.

## What this is NOT

This is a real client/server application, not a static page. It **will not run by double-clicking an HTML file**. You need Node.js installed and a PostgreSQL server running locally, then you run the API and the client as two separate processes. Follow the steps below exactly once, and after that it's just two terminal commands each time.

## Prerequisites

- [Node.js](https://nodejs.org) v18 or later (includes npm)
- [PostgreSQL](https://www.postgresql.org/download/) v13 or later, running locally
- A terminal / command prompt

## 1. Create the database

Open `psql` (or any PostgreSQL client / GUI like pgAdmin) and run:

```sql
CREATE DATABASE codveda_task_manager;
```

You don't need to create any tables — the server creates the `tasks` table automatically on first run (via `sequelize.sync()`).

## 2. Set up and run the server (API)

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and set `DB_USER` / `DB_PASSWORD` to your local PostgreSQL credentials (the defaults `postgres` / `postgres` work for most default local installs).

```bash
npm run dev
```

You should see:

```
PostgreSQL connection established.
Database synced.
Task Manager API listening on http://localhost:5000
```

Authentication is enabled by default. The API creates an HttpOnly JWT cookie when a user signs up or signs in. Set `JWT_SECRET` to a long random value in `server/.env`; never commit that file. Existing projects without an owner are assigned to the first account registered after the migration.

Leave this terminal running. Visit `http://localhost:5000/api/health` in your browser — it should return `{"status":"ok"}`.

## 3. Set up and run the client (in a second terminal)

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open the URL Vite prints — normally **http://localhost:5173** — in your browser. That's the app.

## Using the app

- Create an account or sign in. Each account sees only its own projects, lists, and tasks.
- Click **+ New Task** to create a task (title, description, status, priority, due date).
- Tasks are grouped into three columns: **To Do**, **In Progress**, **Done**.
- Use the filter pills at the top to show only one status.
- Click **Edit** on a card to change any field (including moving it between columns via the Status dropdown).
- Click **Delete** to remove a task, with a confirmation prompt first.
- Stop and restart the server (`Ctrl+C` then `npm run dev` again) — your tasks are still there, because they're in PostgreSQL, not memory.

## API route table

| Method | Route            | Description                            | Success | Error codes   |
| ------ | ---------------- | -------------------------------------- | ------- | ------------- |
| GET    | `/api/tasks`     | List tasks, optional `?status=` filter | 200     | 500           |
| GET    | `/api/tasks/:id` | Get one task                           | 200     | 404, 500      |
| POST   | `/api/tasks`     | Create a task                          | 201     | 400, 500      |
| PUT    | `/api/tasks/:id` | Update a task                          | 200     | 400, 404, 500 |
| DELETE | `/api/tasks/:id` | Delete a task                          | 204     | 404, 500      |

`status` is one of `todo`, `in-progress`, `done`. `priority` is one of `low`, `medium`, `high`.

## Project structure

```
codveda-fullstack-task-manager/
├── server/
│   ├── src/
│   │   ├── config/database.js      # Sequelize connection
│   │   ├── models/Task.js          # Task model + validation
│   │   ├── controllers/taskController.js
│   │   ├── routes/taskRoutes.js
│   │   ├── middleware/errorHandler.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── client/
    ├── src/
    │   ├── api/client.js           # single fetch wrapper used everywhere
    │   ├── components/
    │   │   ├── TaskBoard.jsx
    │   │   ├── TaskForm.jsx        # one form, create + edit via initialValues
    │   │   ├── TaskCard.jsx
    │   │   └── StatusFilterBar.jsx
    │   ├── App.jsx
    │   └── index.css
    ├── .env.example
    └── package.json
```

## Testing the API directly (optional)

With the server running, you can exercise every route with `curl`:

```bash
curl http://localhost:5000/api/tasks
curl -X POST http://localhost:5000/api/tasks -H "Content-Type: application/json" \
  -d '{"title":"Write README","status":"todo","priority":"high"}'
curl -X PUT http://localhost:5000/api/tasks/1 -H "Content-Type: application/json" \
  -d '{"title":"Write README","status":"done","priority":"high"}'
curl -X DELETE http://localhost:5000/api/tasks/1
```

Or import the routes above into Postman / Thunder Client for a full happy-path and error-path pass, per §13 of the task documentation.

## Notes on scope

Built strictly to the CVD-WD-3.1 technology contract: Node/Express, PostgreSQL via Sequelize, and React 18 (Vite) — no other database, ORM, UI kit, or state-management library.
