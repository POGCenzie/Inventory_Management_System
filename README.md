# Stock-Ledgerable System

A modular TypeScript building inventory application with batch-aware movements, room tracking, Admin/User login, Excel exports, an Express API and a local Microsoft SQL Server baseline.

The interface includes persisted light/dark modes, editable personal profiles, and Admin-only user management for creating, editing, assigning roles and disabling accounts.

Admins can also preview and merge all eligible open GitHub pull requests targeting `main`. The API keeps the GitHub token server-side and sends each previewed head SHA with the merge request, so a PR that changes before confirmation is skipped.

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

## GitHub pull request merging

Copy `.env.example` to `.env` and set `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BASE_BRANCH` and `GITHUB_MERGE_METHOD`. Use a fine-grained token limited to the selected repository with **Contents: Read and write** permission. Never expose this token through Vite or browser code.

Sign in as an Admin, open **GitHub merges**, review the open PRs, and select **Merge all open PRs**. Drafts are skipped and GitHub continues to enforce the repository's branch protections, reviews, status checks, conflicts, and merge queue.

For client setup, run [`database/mssql/001_initial_schema.sql`](database/mssql/001_initial_schema.sql) in SQL Server Management Studio, copy `.env.example` to `.env`, and set `MSSQL_CONNECTION_STRING`. Full instructions are in [`docs/architecture.md`](docs/architecture.md).
