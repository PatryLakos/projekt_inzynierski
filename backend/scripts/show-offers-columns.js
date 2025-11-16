import dotenv from 'dotenv';
import { Client } from 'pg';

dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error('Missing DATABASE_URL');
  process.exit(1);
}

const client = new Client({ connectionString: process.env.DATABASE_URL });

(async () => {
  try {
    await client.connect();
    const { rows } = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name='offers' ORDER BY column_name");
    console.log(rows.map(r => r.column_name).join(','));
  } catch (err) {
    console.error('Error querying columns:', err.message || err);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
})();
