require('dotenv').config();
const { Pool } = require('pg');

async function applyMigration() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('DATABASE_URL not set');
    process.exit(1);
  }

  // Add SSL configuration to handle Railway's self-signed certificates
  const sslConnectionString = connectionString.includes('sslmode') 
    ? connectionString 
    : connectionString + '&sslmode=no-verify';

  const pool = new Pool({ connectionString: sslConnectionString });

  try {
    // Drop team_members table
    await pool.query(`DROP TABLE IF EXISTS "team_members" CASCADE`);
    console.log('✓ Dropped team_members table');

    // Drop teams table
    await pool.query(`DROP TABLE IF EXISTS "teams" CASCADE`);
    console.log('✓ Dropped teams table');

    // Drop team_role enum
    await pool.query(`DROP TYPE IF EXISTS "public"."team_role"`);
    console.log('✓ Dropped team_role enum');

    console.log('Migration applied successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

applyMigration();
