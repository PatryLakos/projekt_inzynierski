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
  const sqlArg = process.argv[2]; // opcjonalny argument: ścieżka do pliku SQL lub specjalna komenda
  const sqlPath = resolveSqlPath(sqlArg);

  if (!process.env.DATABASE_URL) {
    console.error('ERROR: DATABASE_URL nie jest ustawione. Skopiuj .env.example -> .env i uzupełnij.');
    process.exit(1);
  }

  // Specjalna komenda: "show-constraints" wypisuje definicje constraintów tabeli reviews
  const special = sqlArg && sqlArg.toLowerCase() === 'show-constraints';

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
  } catch (err) {
    console.error('ERROR: nie można połączyć się z DB:', err.message || err);
    process.exit(1);
  }

  try {
    if (special) {
      const { rows } = await client.query(`
        SELECT c.conname, pg_get_constraintdef(c.oid) AS definition
        FROM pg_constraint c
        JOIN pg_class t ON c.conrelid = t.oid
        JOIN pg_namespace n ON t.relnamespace = n.oid
        WHERE t.relname = 'reviews' AND n.nspname = 'public';
      `);
      console.log('Constraints for reviews table:');
      rows.forEach(r => console.log(` - ${r.conname}: ${r.definition}`));
    } else {
      if (!fs.existsSync(sqlPath)) {
        console.error(`ERROR: plik SQL nie istnieje pod ścieżką: ${sqlPath}`);
        process.exit(1);
      }
      const sql = fs.readFileSync(sqlPath, 'utf8');
      await client.query(sql);
      console.log('SQL executed');
    }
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
