import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

function resolveSqlPath(argPath) {
  if (argPath) {
    // jeśli ścieżka z argumentu jest względna względem cwd
    return path.resolve(process.cwd(), argPath);
  }
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  return path.join(__dirname, '../sql/init.sql');
}

async function run() {
  const sqlArg = process.argv[2]; // opcjonalny argument: ścieżka do pliku SQL
  const sqlPath = resolveSqlPath(sqlArg);

  if (!process.env.DATABASE_URL) {
    console.error('ERROR: DATABASE_URL nie jest ustawione. Skopiuj .env.example -> .env i uzupełnij.');
    process.exit(1);
  }

  if (!fs.existsSync(sqlPath)) {
    console.error(`ERROR: plik SQL nie istnieje pod ścieżką: ${sqlPath}`);
    process.exit(1);
  }

  const sql = fs.readFileSync(sqlPath, 'utf8');

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
  } catch (err) {
    console.error('ERROR: nie można połączyć się z DB:', err.message || err);
    process.exit(1);
  }

  try {
    await client.query(sql);
    console.log('SQL executed');
  } catch (err) {
    console.error('Error running SQL:', err);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('Unexpected error:', err);
  process.exit(1);
});
