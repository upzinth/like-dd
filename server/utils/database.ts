import mysql from 'mysql2/promise'

let pool: mysql.Pool | null = null

export const useDatabase = () => {
  if (!pool) {
    const config = useRuntimeConfig()
    
    pool = mysql.createPool({
      host: config.dbHost,
      user: config.dbUser,
      password: config.dbPassword,
      database: config.dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    })
  }
  
  return pool
}

// Helper function to execute queries
export const query = async <T = any>(sql: string, params?: any[]): Promise<T[]> => {
  const db = useDatabase()
  const [rows] = await db.execute(sql, params)
  return rows as T[]
}

// Helper function for single result
export const queryOne = async <T = any>(sql: string, params?: any[]): Promise<T | null> => {
  const results = await query<T>(sql, params)
  return results[0] || null
}

// Helper function for insert and get insertId
export const insert = async (sql: string, params?: any[]): Promise<number> => {
  const db = useDatabase()
  const [result] = await db.execute(sql, params) as any
  return result.insertId
}

// Helper function for update/delete and get affectedRows
export const execute = async (sql: string, params?: any[]): Promise<number> => {
  const db = useDatabase()
  const [result] = await db.execute(sql, params) as any
  return result.affectedRows
}
