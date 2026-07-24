# Stock-Ledgerable System — revised architecture

## Domain model

The application is building-based:

- a **Room** is a stock-holding room inside one building;
- an **Item** is the catalog identity;
- a **Batch** is a container that can hold multiple catalog items side by side;
- a **Movement** records every quantity or room change.

Example: `BATCH-0001` can contain five units of Item A and five units of Item B in Room 1. Correcting Item A to three creates a `CORRECTION` movement for that item. Moving the batch to Room 2 creates one `ROOM_MOVE` movement for every contained item, preserving each quantity while changing batch custody.

The application has no Transfer Order module. Room movement is a direct, atomic stock action. There is no separate Adjustments module; authorized corrections live inside Stock Actions and never rewrite old history.

Room display names can be renamed from the Rooms screen. The stable `RoomCode` and `RoomId` never change, so renaming a room does not break batch custody or historical movement relationships. The authenticated room API rejects duplicate names and refreshes every room selector after a successful rename.

## Modules

```text
apps/web/src/features/
├── auth/       # Admin/User login
├── dashboard/  # Functional exception links
├── products/   # Catalog and room totals
├── rooms/      # Building room explorer
├── batches/    # Multi-item batch containers and quantities
├── stock/      # Receive, room move and correction
├── valuation/  # Financial summary
└── logs/       # Item movements and system activity
```

Shared transport schemas are in `packages/contracts`. The API is separated into route, validation, authentication, controller, service and repository layers.

## Batch invariants

- A batch contains one or more unique catalog items.
- Each `BatchItem` records its own initial and remaining quantity.
- A contained item's `RemainingQuantity` never becomes negative.
- RECEIVE increases one contained item's initial and remaining quantity.
- ROOM_MOVE changes the room for the complete batch and logs every contained item without consuming quantity.
- CORRECTION sets one contained item's physically verified remaining quantity and is Admin-only.
- A depleted batch remains stored for historical traceability.
- Every batch update and its movement log commit in one SQL transaction.

SQL Server procedure `dbo.usp_RecordStockAction` locks the selected batch item with `UPDLOCK, HOLDLOCK`, validates the action, updates the batch container/item and inserts movement, activity and notification records before committing.

## Authentication

The current application exposes Admin and User roles:

- **Admin:** catalog maintenance, all stock actions, corrections, exports and logs.
- **User:** receipts, room moves and read-only inventory.

Admins also have exclusive access to User Management, where they can create accounts, change roles and disable access. Both roles can open the profile control in the sidebar to edit their own name and email. User-management authorization is enforced by the API with `requireAdmin`; hiding the navigation is only a UX convenience.

The Light/Dark theme toggle is available on both login and authenticated screens. The selection is stored locally and restored on the next visit.

Initial development credentials:

```text
Admin: admin / admin123
User:  user  / user123
```

Change these during client setup. JWT sessions expire after eight hours. In production, store salted adaptive hashes such as Argon2id or bcrypt and place the JWT secret only in `.env` or a machine secret store.

## Notifications

Notifications cover received stock, at-risk batches, out-of-stock items and completed room moves. Clicking a notification navigates directly to the matching Stock Action mode:

- received → Add stock;
- at risk → Stock correction/review;
- out of stock → Add stock;
- room move → Move room.

Database-generated notifications should be published to connected clients after commit. The Socket.IO client then invalidates affected TanStack Query keys.

## Excel export

`apps/web/src/lib/export-workbook.ts` generates one `.xlsx` workbook with three sheets:

1. `Inventory`
2. `Batches`
3. `Movements`

The same export is available from catalog, batches, valuation and movement logs. For very large datasets, move workbook generation to a background API job so the browser does not need to load every row.

## Microsoft SQL Server setup

The ready-to-run schema is:

`database/mssql/001_initial_schema.sql`

It creates:

- `StockLedgerable` database;
- `AppUsers`, `Items`, `Rooms`, `Batches`, `BatchItems`;
- immutable `ItemMovements` and `SystemActivity`;
- `Notifications` and `IdempotencyRecords`;
- inventory summary view;
- atomic stock-action stored procedure;
- Room 1 through Room 4;
- initial Admin/User accounts.

### Local installation

1. Install SQL Server Express/Developer and SQL Server Management Studio.
2. Connect in SSMS to `(localdb)\MSSQLLocalDB`, `.\SQLEXPRESS`, or the client's instance.
3. Open and run `database/mssql/001_initial_schema.sql`.
4. The script creates the initial `StockLedgerableApp` SQL login.
5. Copy `.env.example` to `.env` in the repository root.
6. Set `MSSQL_CONNECTION_STRING` and change the initial login password.

SQL Server Express example:

```env
MSSQL_CONNECTION_STRING=Server=localhost\SQLEXPRESS;Database=StockLedgerable;User Id=StockLedgerableApp;Password=ChangeThis!2026;Encrypt=True;TrustServerCertificate=True;
```

The connection is centralized in `apps/api/src/config/database.ts`. Do not place connection strings inside controllers, React files or checked-in source. The current in-memory repository keeps the UI runnable before the client database is installed; replace that repository implementation with `getSqlPool()` calls without changing services or controllers.

The Node `mssql` driver uses SQL authentication in this baseline. SSMS may still use Windows authentication. If the client requires integrated Windows authentication from Node, install and configure the `msnodesqlv8` driver instead of using `Trusted_Connection` with the default driver.

## Logs and auditability

`ItemMovements` records date/time, authenticated user, action, item, batch, quantity, source room, destination room, reference and notes. `SystemActivity` records sign-in, export, settings and other non-quantity actions.

Application roles must not have UPDATE or DELETE permission on these tables. Correct a wrong movement with a new compensating movement. Store timestamps as UTC `datetime2(3)` and convert to local time only in the UI.
