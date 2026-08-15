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

// Database connection configuration for postgres database (to check if we can connect)
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: 'postgres',  // Connect to default postgres database
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

// Test connection
async function testConnection() {
  console.log('Testing database connection...');
  
  try {
    // Attempt to connect to postgres
    const client = await pool.connect();
    console.log('Successfully connected to PostgreSQL server!');
    
    // Check if our database exists
    const dbName = process.env.DB_NAME || 'dentura_360';
    const result = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName]
    );
    
    if (result.rowCount && result.rowCount > 0) {
      console.log(`Database '${dbName}' exists`);
    } else {
      console.log(`Database '${dbName}' does not exist yet`);
      
      // Optionally create database
      console.log(`Creating database '${dbName}'...`);
      await client.query(`CREATE DATABASE ${dbName}`);
      console.log(`Database '${dbName}' created successfully!`);
    }
    
    // Release the client back to the pool
    client.release();
  } catch (err) {
    console.error('Failed to connect to PostgreSQL:', err);
  } finally {
    // Close the pool
    await pool.end();
  }
}

// Run the test
testConnection().catch(console.error);
