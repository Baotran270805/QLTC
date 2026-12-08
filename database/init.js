import { readFile } from 'node:fs/promises';
import { getPool, closePool } from '../backend/db.js';
let client;
try {
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  const seed = await readFile(new URL('./seed.sql', import.meta.url), 'utf8');
  client = await getPool().connect();
  await client.query('BEGIN');
  await client.query(schema);
  await client.query(seed);
  await client.query('COMMIT');
  const result = await client.query('SELECT count(*)::int AS total FROM submissions');
  console.log(`Database ready. Submissions: ${result.rows[0].total}`);
} catch (err) {
  if (client) await client.query('ROLLBACK').catch(() => {});
  console.error('Database initialization failed:', err.code || err.message);
  process.exitCode = 1;
} finally { if (client) client.release(); await closePool(); }
