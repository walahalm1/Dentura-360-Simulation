import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: process.cwd() + '/.env.local' });

// Database connection information for initial connection (without specific database)
const connectionConfig = {
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
};

// Database name from environment variables
const databaseName = process.env.DB_NAME || 'dentura_360';

async function setupDatabase() {
  console.log('Starting database setup...');

  // First connect to postgres database to check if our database exists
  const pgPool = new Pool({
    ...connectionConfig,
    database: 'postgres',
  });

  try {
    // Check if database exists
    const checkDbResult = await pgPool.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [databaseName]
    );

    // Create database if it doesn't exist
    if (checkDbResult.rowCount === 0) {
      console.log(`Database ${databaseName} doesn't exist, creating...`);
      await pgPool.query(`CREATE DATABASE ${databaseName}`);
      console.log(`Database ${databaseName} created successfully`);
    } else {
      console.log(`Database ${databaseName} already exists`);
    }
  } catch (err) {
    console.error('Error checking or creating database:', err);
    process.exit(1);
  } finally {
    // Close the postgres database connection
    await pgPool.end();
  }

  // Now connect to the target database to run the schema
  const dbPool = new Pool({
    ...connectionConfig,
    database: databaseName,
  });

  try {
    // Read the schema file
    const schemaPath = path.join(process.cwd(), 'lib', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    console.log('Creating migration tracking table...');
    
    // Create migrations table if it doesn't exist
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Check if schema migration has been applied
    const migrationExists = await dbPool.query(
      'SELECT EXISTS(SELECT 1 FROM migrations WHERE name = $1)',
      ['initial_schema']
    );

    if (!migrationExists.rows[0].exists) {
      console.log('Applying schema migration...');
      
      // Start a transaction
      await dbPool.query('BEGIN');
      
      try {
        // Apply schema
        await dbPool.query(schema);
        
        // Record the migration
        await dbPool.query(
          'INSERT INTO migrations (name) VALUES ($1)',
          ['initial_schema']
        );
        
        // Commit the transaction
        await dbPool.query('COMMIT');
        
        console.log('Schema migration applied successfully');
      } catch (error) {
        // Rollback the transaction if there was an error
        await dbPool.query('ROLLBACK');
        console.error('Error applying schema migration:', error);
        process.exit(1);
      }
    } else {
      console.log('Schema migration has already been applied');
    }

    console.log('Database setup completed successfully');
  } catch (err) {
    console.error('Error setting up database schema:', err);
    process.exit(1);
  } finally {
    // Close the database connection
    await dbPool.end();
  }
}

// Run the setup
setupDatabase()
  .then(() => {
    console.log('Database setup process finished');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Unhandled error during database setup:', error);
    process.exit(1);
  });
