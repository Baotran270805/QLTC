import pg from 'pg';
let pool;
export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing');
  if (!pool) pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, enableChannelBinding: true, max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 8000, allowExitOnIdle: true });
  return pool;
}
export const query = (text, params) => getPool().query(text, params);
export async function closePool() { if (pool) { await pool.end(); pool = undefined; } }
