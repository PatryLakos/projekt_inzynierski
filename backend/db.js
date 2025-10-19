import pg from 'pg';
const { Pool } = pg;

let pool;

export async function connectDB() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('Missing DATABASE_URL in .env');
    process.exit(1);
  }
  pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false } // Neon requires SSL
  });
  await pool.query('select 1');
  console.log('Connected to Neon Postgres');
  return pool;
}

export function db() {
  if (!pool) throw new Error('DB not initialized. Call connectDB() first.');
  return pool;
}
