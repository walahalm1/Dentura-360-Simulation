#!/usr/bin/env tsx

/**
 * Migration script to add picture_url column to hotspots table
 * Run this script to update existing databases with the new pictureUrl field
 */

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

async function addPictureUrlColumn() {
  console.log('Starting migration: Adding picture_url column to hotspots table...');
  
  try {
    // Get a client from the pool
    const client = await pool.connect();
    
    try {
      // Check if the column already exists
      const checkColumnQuery = `
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = 'hotspots' 
        AND column_name = 'picture_url'
      `;
      
      const columnExists = await client.query(checkColumnQuery);
      
      if (columnExists.rows.length > 0) {
        console.log('✅ Column picture_url already exists in hotspots table');
        return;
      }
      
      // Add the picture_url column
      const addColumnQuery = `
        ALTER TABLE hotspots 
        ADD COLUMN picture_url TEXT
      `;
      
      await client.query(addColumnQuery);
      console.log('✅ Successfully added picture_url column to hotspots table');
      
      // Update existing hotspots with empty picture_url if needed
      const updateQuery = `
        UPDATE hotspots 
        SET picture_url = NULL 
        WHERE picture_url IS NULL
      `;
      
      const result = await client.query(updateQuery);
      console.log(`✅ Updated ${result.rowCount} existing hotspots with NULL picture_url`);
      
      console.log('🎉 Migration completed successfully!');
      
    } finally {
      // Release the client back to the pool
      client.release();
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    // Close the pool
    await pool.end();
  }
}

// Run the migration
addPictureUrlColumn()
  .then(() => {
    console.log('Migration script finished');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration script failed:', error);
    process.exit(1);
  });
