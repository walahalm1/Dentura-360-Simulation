
import { Pool } from 'pg';
import dotenv from 'dotenv';
import path from 'path';
// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// Log environment variables (redacting password)
console.log('Environment variables:');
console.log({
  DB_USER: process.env.DB_USER,
  DB_HOST: process.env.DB_HOST,
  DB_NAME: process.env.DB_NAME,
  DB_PORT: process.env.DB_PORT,
  DB_PASSWORD: process.env.DB_PASSWORD ? '***REDACTED***' : undefined,
  DB_SSL: process.env.DB_SSL,
  ENV_PATH: path.resolve(process.cwd(), '.env.local')
});

// Database connection configuration
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'dentura_360',
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

async function addNoteColumn() {
  try {
    console.log("Adding note column to assessment_ratings table...");
    
    await pool.query(`
      ALTER TABLE assessment_ratings 
      ADD COLUMN IF NOT EXISTS note TEXT;
    `);
    
    console.log("✓ Successfully added note column to assessment_ratings table");
  } catch (error) {
    console.error("Error adding note column:", error);
    process.exit(1);
  }
}

addNoteColumn()
  .then(() => {
    console.log("Migration completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });

