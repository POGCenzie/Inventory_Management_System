/*
  Stock-Ledgerable System
  Microsoft SQL Server 2019+ initial database

  Run in SQL Server Management Studio while connected to:
  (localdb)\MSSQLLocalDB, .\SQLEXPRESS, or your client's SQL Server instance.
*/

IF DB_ID(N'StockLedgerable') IS NULL
BEGIN
  CREATE DATABASE StockLedgerable;
END
GO

USE StockLedgerable;
GO

SET XACT_ABORT ON;
GO

CREATE TABLE dbo.AppUsers (
  UserId uniqueidentifier NOT NULL CONSTRAINT PK_AppUsers PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
  Username nvarchar(80) NOT NULL,
  DisplayName nvarchar(160) NOT NULL,
  Email nvarchar(200) NOT NULL,
  PasswordHash varbinary(64) NOT NULL,
  RoleName varchar(10) NOT NULL,
  IsActive bit NOT NULL CONSTRAINT DF_AppUsers_IsActive DEFAULT 1,
  CreatedAt datetime2(3) NOT NULL CONSTRAINT DF_AppUsers_CreatedAt DEFAULT SYSUTCDATETIME(),
  LastLoginAt datetime2(3) NULL,
  CONSTRAINT UQ_AppUsers_Username UNIQUE (Username),
  CONSTRAINT UQ_AppUsers_Email UNIQUE (Email),
  CONSTRAINT CK_AppUsers_Role CHECK (RoleName IN ('Admin', 'User'))
);
GO

CREATE TABLE dbo.Items (
  ItemId uniqueidentifier NOT NULL CONSTRAINT PK_Items PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
  SKU nvarchar(80) NOT NULL,
  ItemName nvarchar(200) NOT NULL,
  Variant nvarchar(200) NULL,
  Category nvarchar(120) NULL,
  BaseUom varchar(12) NOT NULL CONSTRAINT DF_Items_BaseUom DEFAULT 'EA',
  ReorderPoint decimal(28,9) NOT NULL CONSTRAINT DF_Items_ReorderPoint DEFAULT 0,
  SafetyStock decimal(28,9) NOT NULL CONSTRAINT DF_Items_SafetyStock DEFAULT 0,
  UnitCost decimal(28,8) NOT NULL CONSTRAINT DF_Items_UnitCost DEFAULT 0,
  IsActive bit NOT NULL CONSTRAINT DF_Items_IsActive DEFAULT 1,
  RowVersion rowversion NOT NULL,
  CreatedAt datetime2(3) NOT NULL CONSTRAINT DF_Items_CreatedAt DEFAULT SYSUTCDATETIME(),
  CONSTRAINT UQ_Items_SKU UNIQUE (SKU),
  CONSTRAINT CK_Items_Thresholds CHECK (ReorderPoint >= 0 AND SafetyStock >= 0 AND UnitCost >= 0)
);
GO

CREATE TABLE dbo.Rooms (
  RoomId uniqueidentifier NOT NULL CONSTRAINT PK_Rooms PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
  RoomCode nvarchar(40) NOT NULL,
  RoomName nvarchar(120) NOT NULL,
  Description nvarchar(300) NULL,
  IsActive bit NOT NULL CONSTRAINT DF_Rooms_IsActive DEFAULT 1,
  CreatedAt datetime2(3) NOT NULL CONSTRAINT DF_Rooms_CreatedAt DEFAULT SYSUTCDATETIME(),
  CONSTRAINT UQ_Rooms_Code UNIQUE (RoomCode),
  CONSTRAINT UQ_Rooms_Name UNIQUE (RoomName)
);
GO

/*
  A batch is a room-held container with one or more unique catalog items.
  Each BatchItems row stores its own initial and remaining quantity.
  RemainingQuantity changes after RECEIVE or CORRECTION.
  A ROOM_MOVE changes RoomId without consuming the batch.
*/
CREATE TABLE dbo.Batches (
  BatchId uniqueidentifier NOT NULL CONSTRAINT PK_Batches PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
  BatchCode nvarchar(80) NOT NULL,
  RoomId uniqueidentifier NOT NULL,
  ReceivedAt datetime2(3) NOT NULL CONSTRAINT DF_Batches_ReceivedAt DEFAULT SYSUTCDATETIME(),
  ExpiresAt date NULL,
  Status varchar(16) NOT NULL CONSTRAINT DF_Batches_Status DEFAULT 'Active',
  RowVersion rowversion NOT NULL,
  CONSTRAINT UQ_Batches_Code UNIQUE (BatchCode),
  CONSTRAINT FK_Batches_Room FOREIGN KEY (RoomId) REFERENCES dbo.Rooms(RoomId),
  CONSTRAINT CK_Batches_Status CHECK (Status IN ('Active', 'AtRisk', 'Depleted'))
);
GO

CREATE INDEX IX_Batches_Room ON dbo.Batches(RoomId) INCLUDE (Status, ExpiresAt);
CREATE INDEX IX_Batches_Expiry ON dbo.Batches(ExpiresAt) INCLUDE (RoomId, Status) WHERE ExpiresAt IS NOT NULL;
GO

CREATE TABLE dbo.BatchItems (
  BatchItemId uniqueidentifier NOT NULL CONSTRAINT PK_BatchItems PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
  BatchId uniqueidentifier NOT NULL,
  ItemId uniqueidentifier NOT NULL,
  InitialQuantity decimal(28,9) NOT NULL,
  RemainingQuantity decimal(28,9) NOT NULL,
  RowVersion rowversion NOT NULL,
  CONSTRAINT FK_BatchItems_Batch FOREIGN KEY (BatchId) REFERENCES dbo.Batches(BatchId),
  CONSTRAINT FK_BatchItems_Item FOREIGN KEY (ItemId) REFERENCES dbo.Items(ItemId),
  CONSTRAINT UQ_BatchItems_BatchItem UNIQUE (BatchId, ItemId),
  CONSTRAINT CK_BatchItems_Quantity CHECK (InitialQuantity >= 0 AND RemainingQuantity >= 0)
);
GO

CREATE INDEX IX_BatchItems_Item ON dbo.BatchItems(ItemId, BatchId) INCLUDE (RemainingQuantity);
GO

CREATE TABLE dbo.ItemMovements (
  MovementId bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_ItemMovements PRIMARY KEY,
  BatchId uniqueidentifier NOT NULL,
  ItemId uniqueidentifier NOT NULL,
  ActionType varchar(16) NOT NULL,
  Quantity decimal(28,9) NOT NULL,
  FromRoomId uniqueidentifier NULL,
  ToRoomId uniqueidentifier NULL,
  ReferenceNo nvarchar(100) NOT NULL,
  Notes nvarchar(500) NOT NULL,
  UserId uniqueidentifier NOT NULL,
  OccurredAt datetime2(3) NOT NULL CONSTRAINT DF_ItemMovements_OccurredAt DEFAULT SYSUTCDATETIME(),
  CONSTRAINT FK_ItemMovements_Batch FOREIGN KEY (BatchId) REFERENCES dbo.Batches(BatchId),
  CONSTRAINT FK_ItemMovements_Item FOREIGN KEY (ItemId) REFERENCES dbo.Items(ItemId),
  CONSTRAINT FK_ItemMovements_FromRoom FOREIGN KEY (FromRoomId) REFERENCES dbo.Rooms(RoomId),
  CONSTRAINT FK_ItemMovements_ToRoom FOREIGN KEY (ToRoomId) REFERENCES dbo.Rooms(RoomId),
  CONSTRAINT FK_ItemMovements_User FOREIGN KEY (UserId) REFERENCES dbo.AppUsers(UserId),
  CONSTRAINT CK_ItemMovements_Action CHECK (ActionType IN ('RECEIVE', 'ROOM_MOVE', 'CORRECTION')),
  CONSTRAINT CK_ItemMovements_Quantity CHECK (Quantity >= 0)
);
GO

CREATE INDEX IX_ItemMovements_ItemDate ON dbo.ItemMovements(ItemId, OccurredAt DESC);
CREATE INDEX IX_ItemMovements_BatchDate ON dbo.ItemMovements(BatchId, OccurredAt DESC);
CREATE INDEX IX_ItemMovements_UserDate ON dbo.ItemMovements(UserId, OccurredAt DESC);
GO

CREATE TABLE dbo.SystemActivity (
  ActivityId bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_SystemActivity PRIMARY KEY,
  UserId uniqueidentifier NULL,
  ActionName nvarchar(120) NOT NULL,
  ModuleName nvarchar(80) NOT NULL,
  Details nvarchar(1000) NOT NULL,
  IpAddress varchar(45) NULL,
  OccurredAt datetime2(3) NOT NULL CONSTRAINT DF_SystemActivity_OccurredAt DEFAULT SYSUTCDATETIME(),
  CONSTRAINT FK_SystemActivity_User FOREIGN KEY (UserId) REFERENCES dbo.AppUsers(UserId)
);
GO

CREATE INDEX IX_SystemActivity_Date ON dbo.SystemActivity(OccurredAt DESC);
CREATE INDEX IX_SystemActivity_UserDate ON dbo.SystemActivity(UserId, OccurredAt DESC);
GO

CREATE TABLE dbo.Notifications (
  NotificationId bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Notifications PRIMARY KEY,
  Kind varchar(20) NOT NULL,
  Title nvarchar(160) NOT NULL,
  Description nvarchar(500) NOT NULL,
  TargetAction varchar(16) NOT NULL,
  BatchId uniqueidentifier NULL,
  ItemId uniqueidentifier NULL,
  IsRead bit NOT NULL CONSTRAINT DF_Notifications_IsRead DEFAULT 0,
  CreatedAt datetime2(3) NOT NULL CONSTRAINT DF_Notifications_CreatedAt DEFAULT SYSUTCDATETIME(),
  CONSTRAINT FK_Notifications_Batch FOREIGN KEY (BatchId) REFERENCES dbo.Batches(BatchId),
  CONSTRAINT FK_Notifications_Item FOREIGN KEY (ItemId) REFERENCES dbo.Items(ItemId),
  CONSTRAINT CK_Notifications_Kind CHECK (Kind IN ('RECEIVED', 'AT_RISK', 'OUT_OF_STOCK', 'ROOM_MOVE')),
  CONSTRAINT CK_Notifications_Target CHECK (TargetAction IN ('RECEIVE', 'CORRECTION', 'ROOM_MOVE'))
);
GO

CREATE INDEX IX_Notifications_Unread ON dbo.Notifications(IsRead, CreatedAt DESC);
GO

CREATE TABLE dbo.IdempotencyRecords (
  IdempotencyKey nvarchar(120) NOT NULL CONSTRAINT PK_IdempotencyRecords PRIMARY KEY,
  RequestHash varbinary(32) NOT NULL,
  ResponseStatus smallint NULL,
  ResponseBody nvarchar(max) NULL,
  CreatedAt datetime2(3) NOT NULL CONSTRAINT DF_Idempotency_CreatedAt DEFAULT SYSUTCDATETIME(),
  ExpiresAt datetime2(3) NOT NULL
);
GO

CREATE OR ALTER VIEW dbo.vw_InventorySummary
AS
SELECT
  i.ItemId,
  i.SKU,
  i.ItemName,
  i.BaseUom,
  COALESCE(SUM(bi.RemainingQuantity), 0) AS OnHand,
  COUNT(CASE WHEN bi.RemainingQuantity > 0 THEN 1 END) AS ActiveBatchCount,
  COUNT(DISTINCT CASE WHEN bi.RemainingQuantity > 0 THEN b.RoomId END) AS RoomCount,
  COALESCE(SUM(bi.RemainingQuantity * i.UnitCost), 0) AS StockValue
FROM dbo.Items i
LEFT JOIN dbo.BatchItems bi ON bi.ItemId = i.ItemId
LEFT JOIN dbo.Batches b ON b.BatchId = bi.BatchId
GROUP BY i.ItemId, i.SKU, i.ItemName, i.BaseUom;
GO

/*
  Atomic stock command.
  UPDLOCK + HOLDLOCK serializes changes to the same batch container and contained item.
*/
CREATE OR ALTER PROCEDURE dbo.usp_RecordStockAction
  @BatchId uniqueidentifier,
  @ItemId uniqueidentifier,
  @ActionType varchar(16),
  @Quantity decimal(28,9),
  @FromRoomId uniqueidentifier = NULL,
  @ToRoomId uniqueidentifier = NULL,
  @ReferenceNo nvarchar(100),
  @Notes nvarchar(500),
  @UserId uniqueidentifier
AS
BEGIN
  SET NOCOUNT ON;
  SET XACT_ABORT ON;

  BEGIN TRANSACTION;

  DECLARE @CurrentRoomId uniqueidentifier;
  DECLARE @Remaining decimal(28,9);
  DECLARE @BatchCode nvarchar(80);

  SELECT
    @CurrentRoomId = RoomId,
    @BatchCode = BatchCode
  FROM dbo.Batches WITH (UPDLOCK, HOLDLOCK)
  WHERE BatchId = @BatchId;

  IF @BatchCode IS NULL
    THROW 51000, 'Batch not found.', 1;

  IF @ActionType NOT IN ('RECEIVE', 'ROOM_MOVE', 'CORRECTION')
    THROW 51001, 'Unsupported stock action.', 1;

  IF @Quantity < 0 OR (@ActionType <> 'CORRECTION' AND @Quantity = 0)
    THROW 51002, 'Quantity is invalid for this action.', 1;

  SELECT @Remaining = RemainingQuantity
  FROM dbo.BatchItems WITH (UPDLOCK, HOLDLOCK)
  WHERE BatchId = @BatchId AND ItemId = @ItemId;

  IF @Remaining IS NULL
    THROW 51003, 'Item is not inside the selected batch.', 1;

  IF @ActionType = 'ROOM_MOVE' AND (@ToRoomId IS NULL OR @ToRoomId = @CurrentRoomId)
    THROW 51004, 'A different destination room is required.', 1;

  IF @ActionType = 'ROOM_MOVE' AND @FromRoomId <> @CurrentRoomId
    THROW 51005, 'The batch room changed; refresh and try again.', 1;

  UPDATE dbo.BatchItems
  SET
    RemainingQuantity =
      CASE
        WHEN @ActionType = 'RECEIVE' THEN RemainingQuantity + @Quantity
        WHEN @ActionType = 'CORRECTION' THEN @Quantity
        ELSE RemainingQuantity
      END,
    InitialQuantity =
      CASE WHEN @ActionType = 'RECEIVE' THEN InitialQuantity + @Quantity ELSE InitialQuantity END
  WHERE BatchId = @BatchId AND ItemId = @ItemId;

  IF @ActionType = 'ROOM_MOVE'
    UPDATE dbo.Batches SET RoomId = @ToRoomId WHERE BatchId = @BatchId;

  UPDATE dbo.Batches
  SET Status = CASE WHEN NOT EXISTS (
    SELECT 1 FROM dbo.BatchItems WHERE BatchId = @BatchId AND RemainingQuantity > 0
  ) THEN 'Depleted' ELSE 'Active' END
  WHERE BatchId = @BatchId;

  IF @ActionType = 'ROOM_MOVE'
  BEGIN
    INSERT dbo.ItemMovements
      (BatchId, ItemId, ActionType, Quantity, FromRoomId, ToRoomId, ReferenceNo, Notes, UserId)
    SELECT
      @BatchId, bi.ItemId, 'ROOM_MOVE', bi.RemainingQuantity, @CurrentRoomId, @ToRoomId,
      @ReferenceNo, @Notes, @UserId
    FROM dbo.BatchItems bi
    WHERE bi.BatchId = @BatchId AND bi.RemainingQuantity > 0;

    INSERT dbo.Notifications (Kind, Title, Description, TargetAction, BatchId, ItemId)
    VALUES ('ROOM_MOVE', 'Room move completed', CONCAT(@BatchCode, ' moved to another room'), 'ROOM_MOVE', @BatchId, NULL);
  END
  ELSE
  BEGIN
    INSERT dbo.ItemMovements
      (BatchId, ItemId, ActionType, Quantity, FromRoomId, ToRoomId, ReferenceNo, Notes, UserId)
    VALUES
      (@BatchId, @ItemId, @ActionType, @Quantity,
       CASE WHEN @ActionType = 'RECEIVE' THEN NULL ELSE @CurrentRoomId END,
       CASE WHEN @ActionType = 'RECEIVE' THEN @CurrentRoomId ELSE NULL END,
       @ReferenceNo, @Notes, @UserId);
  END

  DECLARE @NewRemaining decimal(28,9);
  SELECT @NewRemaining = RemainingQuantity FROM dbo.BatchItems WHERE BatchId = @BatchId AND ItemId = @ItemId;

  IF @NewRemaining = 0
  BEGIN
    INSERT dbo.Notifications (Kind, Title, Description, TargetAction, BatchId, ItemId)
    VALUES ('OUT_OF_STOCK', 'Batch item is out of stock', CONCAT(@BatchCode, ' item has no remaining quantity'), 'RECEIVE', @BatchId, @ItemId);
  END

  INSERT dbo.SystemActivity (UserId, ActionName, ModuleName, Details)
  VALUES (@UserId, CONCAT('Stock ', @ActionType), 'Stock', CONCAT(@BatchCode, ' · ', @Quantity, ' item(s)'));

  COMMIT TRANSACTION;

  SELECT @NewRemaining AS RemainingQuantity, @BatchId AS BatchId;
END;
GO

-- Initial rooms.
INSERT dbo.Rooms (RoomCode, RoomName, Description)
SELECT seed.RoomCode, seed.RoomName, seed.Description
FROM (VALUES
  (N'ROOM-01', N'Room 1', N'General inventory'),
  (N'ROOM-02', N'Room 2', N'Consumables'),
  (N'ROOM-03', N'Room 3', N'Controlled items'),
  (N'ROOM-04', N'Room 4', N'Overflow storage')
) seed(RoomCode, RoomName, Description)
WHERE NOT EXISTS (SELECT 1 FROM dbo.Rooms existing WHERE existing.RoomCode = seed.RoomCode);
GO

-- Initial local credentials. The API setup should replace these with application-generated salted hashes.
IF NOT EXISTS (SELECT 1 FROM dbo.AppUsers WHERE Username = N'admin')
  INSERT dbo.AppUsers (Username, DisplayName, Email, PasswordHash, RoleName)
  VALUES (N'admin', N'Local Administrator', N'admin@stockledgerable.local', HASHBYTES('SHA2_512', N'admin123'), 'Admin');

IF NOT EXISTS (SELECT 1 FROM dbo.AppUsers WHERE Username = N'user')
  INSERT dbo.AppUsers (Username, DisplayName, Email, PasswordHash, RoleName)
  VALUES (N'user', N'Inventory User', N'user@stockledgerable.local', HASHBYTES('SHA2_512', N'user123'), 'User');
GO

-- Initial application SQL login. Change this password before client go-live.
USE master;
GO
IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = N'StockLedgerableApp')
  CREATE LOGIN StockLedgerableApp WITH PASSWORD = 'ChangeThis!2026', CHECK_POLICY = ON;
GO

USE StockLedgerable;
GO
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = N'StockLedgerableApp')
  CREATE USER StockLedgerableApp FOR LOGIN StockLedgerableApp;
GO

GRANT SELECT, INSERT, UPDATE ON dbo.Items TO StockLedgerableApp;
GRANT SELECT ON dbo.AppUsers TO StockLedgerableApp;
GRANT SELECT, INSERT, UPDATE ON dbo.Rooms TO StockLedgerableApp;
GRANT SELECT, INSERT, UPDATE ON dbo.Batches TO StockLedgerableApp;
GRANT SELECT, INSERT, UPDATE ON dbo.BatchItems TO StockLedgerableApp;
GRANT SELECT, INSERT ON dbo.ItemMovements TO StockLedgerableApp;
GRANT SELECT, INSERT ON dbo.SystemActivity TO StockLedgerableApp;
GRANT SELECT, INSERT, UPDATE ON dbo.Notifications TO StockLedgerableApp;
GRANT SELECT, INSERT, UPDATE ON dbo.IdempotencyRecords TO StockLedgerableApp;
GRANT SELECT ON dbo.vw_InventorySummary TO StockLedgerableApp;
GRANT EXECUTE ON dbo.usp_RecordStockAction TO StockLedgerableApp;
GO
