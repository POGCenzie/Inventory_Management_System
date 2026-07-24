import sql from 'mssql'

let poolPromise: Promise<sql.ConnectionPool> | undefined

export function getSqlPool(): Promise<sql.ConnectionPool> {
  const connectionString = process.env.MSSQL_CONNECTION_STRING
  if (!connectionString) {
    throw new Error('MSSQL_CONNECTION_STRING is missing. Copy .env.example to .env and set the client SQL Server instance.')
  }
  if (!poolPromise) poolPromise = sql.connect(connectionString)
  return poolPromise
}

export async function closeSqlPool() {
  if (poolPromise) {
    const pool = await poolPromise
    await pool.close()
    poolPromise = undefined
  }
}
