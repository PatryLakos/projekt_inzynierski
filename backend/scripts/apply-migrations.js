import fs from 'fs';
import path from 'path';
import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

async function ensureLogTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS migrations_log (
      id SERIAL PRIMARY KEY,
      filename TEXT NOT NULL UNIQUE,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

async function getExecuted(client) {
  const { rows } = await client.query('SELECT filename FROM migrations_log');
  return new Set(rows.map(r => r.filename));
}

async function applyMigration(client, filePath, filename) {
  const sql = fs.readFileSync(filePath, 'utf8');
  console.log(`\nApplying migration: ${filename}`);
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('INSERT INTO migrations_log (filename) VALUES ($1)', [filename]);
    await client.query('COMMIT');
    console.log(`✔ Migration applied: ${filename}`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(`✖ Migration failed: ${filename}`);
    console.error(err.message || err);
    throw err;
  }
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('Missing DATABASE_URL. Set it in .env');
    process.exit(1);
  }
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await ensureLogTable(client);
    const executed = await getExecuted(client);
    // Resolve migrations directory relative to current working directory (backend root)
    const migrationsDir = path.resolve(process.cwd(), 'sql/migrations');
    if (!fs.existsSync(migrationsDir)) {
      console.log('No migrations directory found, nothing to do.');
      return;
    }
    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'))
      .sort();

    const pending = files.filter(f => !executed.has(f));
    if (!pending.length) {
      console.log('All migrations already applied.');
      return;
    }
    for (const f of pending) {
      const full = path.join(migrationsDir, f);
      await applyMigration(client, full, f);
    }
    console.log('\nDone. Applied migrations:', pending.length);
  } finally {
    await client.end();
  }
}

main().catch(err => {
  console.error('Migration runner error:', err);
  process.exit(1);
});
