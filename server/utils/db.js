const postgres = require('postgres');
require('dotenv').config();

const { PGHOST, PGDATABASE, PGUSER, PGPASSWORD, ENDPOINT_ID } = process.env;

const sql = postgres({
  host: PGHOST,
  database: PGDATABASE,
  username: PGUSER,
  password: PGPASSWORD,
  port: 5432,
  ssl: 'require',
  connection: ENDPOINT_ID ? { options: `project=${ENDPOINT_ID}` } : undefined,
});

async function getPgVersion() {
  if (!PGHOST || !PGDATABASE || !PGUSER || !PGPASSWORD) {
    console.warn('Database env vars missing in server/.env; skipping startup DB version check.');
    return;
  }
  try {
    const result = await sql`select version()`;
    console.log('PostgreSQL connected:', result[0]?.version || result);
  } catch (err) {
    console.error('PostgreSQL connection warning:', err.message);
  }
}

getPgVersion();

module.exports = sql;
