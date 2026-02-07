# Taskmaster Pro

Node.js + Express application following clean architecture, strong typing (JSDoc), and clear documentation. Production-minded and scalable without over-engineering.

---

## Install & Run

1. **Clone and enter the project**
   ```bash
   cd taskmaster-pro
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**  
   Copy the example env file and set your database URL (SQLite by default):
   ```bash
   cp .env.example .env
   ```
   Edit `.env` if needed. Default: `DATABASE_URL="file:./dev.db"`.

4. **Set up the database**  
   Generate the Prisma client and run migrations:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

5. **Start the app**
   ```bash
   npm start
   ```
   The server runs at **http://localhost:3000**.

- **Optional:** `npm run db:studio` — open Prisma Studio to inspect or edit data.

---

## Prompts used to build this project

Below are the main prompts (or instructions) used when building Taskmaster Pro. You can replace or extend this list with your actual prompts.

| # | Prompt / instruction |
|---|------------------------|
| 1 | Set up a Node.js + Express app with clean architecture (routes → services → repositories), JSDoc typing, and no over-engineering. |
| 2 | Add a Task model with Prisma (SQLite), migrations, and a task repository for CRUD. |
| 3 | Implement task API: create, list (with optional status filter), get one, update (PATCH), delete; consistent JSON and error shape. |
| 4 | Add central error middleware and predictable error responses (`error`, `code`). |
| 5 | Add unit tests with Jest for the task service (create, update status, filter by status, validation); mock the repository. |
| 6 | Add interactive API docs (Swagger/OpenAPI) at `/docs` and document the Task endpoints. |
| 7 | Keep README with setup, run, routes, and env vars; document project rules in RULE.md and `.cursor/rules/`. |

*To keep a log of your own prompts, add or edit the rows in the table above or maintain a separate `PROMPTS.md` in the repo.*

---

## Structure

```
taskmaster-pro/
├── app.js              # Entry point; wires routes, middleware, error handler
├── config/             # Prisma client and app config
├── lib/                # Shared utilities (e.g. AppError)
├── prisma/
│   ├── schema.prisma   # Prisma schema (Task model)
│   └── migrations/     # SQL migrations
├── public/             # Static files (CSS, JS, images)
├── repositories/       # Data access (tasks)
├── routes/             # HTTP route handlers only
├── services/           # Business logic and validation (tasks)
├── RULE.md             # Project rules and conventions
└── README.md
```

See **RULE.md** and `.cursor/rules/` for architecture and API standards.

## Setup (reference)

For full steps see **Install & Run** above. Quick reference:

- `npm install` — install dependencies  
- Copy `.env.example` to `.env` and set `DATABASE_URL` (e.g. `file:./dev.db`)  
- `npm run db:generate` and `npm run db:migrate` — init DB  
- `npm start` — run server (http://localhost:3000)  
- `npm run db:deploy` — apply migrations only (e.g. in CI)

## Testing

Unit tests use **Jest** and cover the Task service (create, update status, filter by status, invalid input). The repository is mocked so tests run without a database.

```bash
npm test              # Run tests once
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Run tests with coverage report
```

Tests live under `tests/` (e.g. `tests/services/taskService.test.js`). Add new `*.test.js` files there or under `__tests__/` next to the module.

## Routes

| Method | Path             | Description                    |
|--------|------------------|--------------------------------|
| GET    | `/`              | Home page                      |
| GET    | `/docs`          | Interactive API docs (Swagger UI) |
| GET    | `/api`           | API root (JSON)                |
| GET    | `/api/health`    | Health check                   |
| POST   | `/api/tasks`     | Create a task                  |
| GET    | `/api/tasks`     | List tasks (optional `?status=pending` or `?status=completed`) |
| GET    | `/api/tasks/:id` | Get one task                   |
| PATCH  | `/api/tasks/:id` | Update a task (partial)        |
| DELETE | `/api/tasks/:id` | Delete a task                  |

### Tasks API

- **Create** `POST /api/tasks`  
  Body: `{ "title": "string" (required), "description": "string" (optional), "status": "pending" | "completed" (optional, default "pending") }`  
  Returns: `201` + task object.

- **List** `GET /api/tasks`  
  Query: `status` = `pending` or `completed` to filter. Omit for all tasks.  
  Returns: `200` + array of tasks.

- **Get one** `GET /api/tasks/:id`  
  Returns: `200` + task object, or `404` if not found.

- **Update** `PATCH /api/tasks/:id`  
  Body: `{ "title"?, "description"?, "status"? }` – at least one required.  
  Returns: `200` + updated task, or `404` if not found.

- **Delete** `DELETE /api/tasks/:id`  
  Returns: `200` + deleted task object, or `404` if not found.

**Error responses** (all APIs): JSON `{ "error": "message", "code"?: "VALIDATION_ERROR" | "NOT_FOUND" | "INVALID_ID" }` with status `400`, `404`, or `500`.

## Documentation

- **Interactive API docs**: Open `http://localhost:3000/docs` in the browser to explore and test Task CRUD and filter-by-status with Swagger UI (OpenAPI 3.0).
- **Project rules**: See `RULE.md` for architecture, typing, and doc standards.
- **API**: Document request/response and status codes for new endpoints here or in OpenAPI when needed.
- **Env**: Use `PORT` for server port. Use `DATABASE_URL` for SQLite (e.g. `file:./dev.db`). Add other vars here as they are introduced.
