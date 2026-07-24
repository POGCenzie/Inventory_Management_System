# Stock-Ledgerable System

A modular TypeScript building inventory application with batch-aware movements, room tracking, Admin/User login, Excel exports, an Express API and a local Microsoft SQL Server baseline.

The interface includes persisted light/dark modes, editable personal profiles, and Admin-only user management for creating, editing, assigning roles and disabling accounts.

## Start

```bash
npm install
npm run dev
```

- Web: `http://localhost:5173`
- API health: `http://localhost:4000/health`

Run strict checks and production builds:

```bash
npm run typecheck
npm run build
```

Optional SQL Server 2022 container:

```bash
docker compose up -d
```

Initial accounts:

- Admin: `admin / admin123`
- User: `user / user123`

For client setup, run [`database/mssql/001_initial_schema.sql`](database/mssql/001_initial_schema.sql) in SQL Server Management Studio, copy `.env.example` to `.env`, and set `MSSQL_CONNECTION_STRING`. Full instructions are in [`docs/architecture.md`](docs/architecture.md).
