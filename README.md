# Taskmaster Pro

Node.js + Express application following clean architecture, strong typing (JSDoc), and clear documentation. Production-minded and scalable without over-engineering.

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

## Setup

```bash
npm install
```

**Database (SQLite + Prisma):**  
Create a `.env` file in the project root (see `.env.example`) with:

```env
DATABASE_URL="file:./dev.db"
```

Then run the first migration and generate the client:

```bash
npm run db:generate   # Generate Prisma Client
npm run db:migrate    # Create and apply migrations (use once for init, then when schema changes)
# Or to only apply existing migrations (e.g. in CI): npm run db:deploy
```

**Run the app:**

```bash
npm start
```

Server runs at `http://localhost:3000`.

**Useful DB commands:**  
- `npm run db:studio` – open Prisma Studio to inspect/edit data.

## Routes

| Method | Path             | Description                    |
|--------|------------------|--------------------------------|
| GET    | `/`              | Home page                      |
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

- **Project rules**: See `RULE.md` for architecture, typing, and doc standards.
- **API**: Document request/response and status codes for new endpoints here or in OpenAPI when needed.
- **Env**: Use `PORT` for server port. Use `DATABASE_URL` for SQLite (e.g. `file:./dev.db`). Add other vars here as they are introduced.
