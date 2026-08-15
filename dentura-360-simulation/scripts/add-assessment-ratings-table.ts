#!/usr/bin/env tsx

/**
 * Migration script to add assessment_ratings table
 * Run this script to add the assessment ratings feature to existing databases
 * 
 * Usage: npx tsx scripts/add-assessment-ratings-table.ts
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

async function addAssessmentRatingsTable() {
  console.log('Starting migration: Adding assessment_ratings table...');
  
  try {
    // Get a client from the pool
    const client = await pool.connect();
    
    try {
      // Check if the table already exists
      const checkTableQuery = `
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'assessment_ratings'
      `;
      
      const tableExists = await client.query(checkTableQuery);
      
      if (tableExists.rows.length > 0) {
        console.log('✅ Table assessment_ratings already exists');
        
        // Check if all required columns exist
        const checkColumnsQuery = `
          SELECT column_name 
          FROM information_schema.columns 
          WHERE table_name = 'assessment_ratings'
          AND column_name IN ('id', 'assessment_id', 'assessment_result_id', 'student_id', 'rating')
        `;
        
        const columns = await client.query(checkColumnsQuery);
        const requiredColumns = ['id', 'assessment_id', 'assessment_result_id', 'student_id', 'rating'];
        const existingColumns = columns.rows.map((row: any) => row.column_name);
        const missingColumns = requiredColumns.filter(col => !existingColumns.includes(col));
        
        if (missingColumns.length > 0) {
          console.log(`⚠️  Missing columns: ${missingColumns.join(', ')}`);
          console.log('Please check the table structure and add missing columns manually.');
        } else {
          console.log('✅ All required columns exist');
        }
        
        return;
      }
      
      // Start transaction
      await client.query('BEGIN');
      
      try {
        // Create the assessment_ratings table
        const createTableQuery = `
          CREATE TABLE assessment_ratings (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
            assessment_result_id UUID REFERENCES assessment_results(id) ON DELETE CASCADE,
            student_id UUID REFERENCES users(id) ON DELETE CASCADE,
            rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(assessment_result_id, student_id)
          )
        `;
        
        await client.query(createTableQuery);
        console.log('✅ Successfully created assessment_ratings table');
        
        // Create indexes for performance
        const createIndexesQueries = [
          `CREATE INDEX idx_assessment_ratings_assessment ON assessment_ratings(assessment_id)`,
          `CREATE INDEX idx_assessment_ratings_result ON assessment_ratings(assessment_result_id)`,
          `CREATE INDEX idx_assessment_ratings_student ON assessment_ratings(student_id)`,
        ];
        
        for (const indexQuery of createIndexesQueries) {
          await client.query(indexQuery);
        }
        console.log('✅ Successfully created indexes');
        
        // Create trigger for updated_at timestamp
        const createTriggerQuery = `
          CREATE TRIGGER update_assessment_ratings_timestamp 
          BEFORE UPDATE ON assessment_ratings
          FOR EACH ROW 
          EXECUTE PROCEDURE update_modified_column()
        `;
        
        // Check if the trigger function exists first
        const checkFunctionQuery = `
          SELECT EXISTS(
            SELECT 1 FROM pg_proc 
            WHERE proname = 'update_modified_column'
          )
        `;
        
        const functionExists = await client.query(checkFunctionQuery);
        
        if (functionExists.rows[0].exists) {
          await client.query(createTriggerQuery);
          console.log('✅ Successfully created updated_at trigger');
        } else {
          console.log('⚠️  update_modified_column function not found, creating it...');
          
          // Create the function
          const createFunctionQuery = `
            CREATE OR REPLACE FUNCTION update_modified_column()
            RETURNS TRIGGER AS $$
            BEGIN
               NEW.updated_at = CURRENT_TIMESTAMP;
               RETURN NEW;
            END;
            $$ LANGUAGE plpgsql
          `;
          
          await client.query(createFunctionQuery);
          await client.query(createTriggerQuery);
          console.log('✅ Successfully created function and trigger');
        }
        
        // Commit transaction
        await client.query('COMMIT');
        
        console.log('🎉 Migration completed successfully!');
        
      } catch (error) {
        // Rollback on error
        await client.query('ROLLBACK');
        throw error;
      }
      
    } finally {
      // Release the client back to the pool
      client.release();
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
      console.error('Stack trace:', error.stack);
    }
    process.exit(1);
  } finally {
    // Close the pool
    await pool.end();
  }
}

// Run the migration
addAssessmentRatingsTable()
  .then(() => {
    console.log('Migration script finished');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration script failed:', error);
    process.exit(1);
  });

