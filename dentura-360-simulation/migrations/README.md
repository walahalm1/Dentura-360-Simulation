# Database Migrations

This directory contains SQL migration files for the Dentura 360 Simulation database.

## Available Migrations

### 001_add_assessment_ratings_table.sql

Adds the `assessment_ratings` table to enable students to rate assessments after completion.

**What it does:**
- Creates the `assessment_ratings` table
- Adds indexes for performance optimization
- Creates/updates the `update_modified_column()` function
- Adds a trigger to automatically update the `updated_at` timestamp

**When to run:**
- When you need to add the assessment rating feature to an existing database
- After deploying the rating feature to production

## Running Migrations

### Option 1: Using the TypeScript Migration Script (Recommended)

```bash
npm run migrate:ratings
```

This script will:
- Check if the table already exists
- Create the table and indexes if they don't exist
- Handle errors gracefully with rollback
- Provide detailed logging

### Option 2: Manual SQL Execution

You can also run the SQL file directly using `psql` or any PostgreSQL client:

```bash
psql -U postgres -d dentura_360 -f migrations/001_add_assessment_ratings_table.sql
```

Or using environment variables:

```bash
psql -U $DB_USER -h $DB_HOST -d $DB_NAME -f migrations/001_add_assessment_ratings_table.sql
```

### Option 3: Using a Database GUI Tool

1. Open your PostgreSQL client (pgAdmin, DBeaver, etc.)
2. Connect to your database
3. Open and execute the SQL file: `migrations/001_add_assessment_ratings_table.sql`

## Migration Safety

The migration scripts are designed to be **idempotent** - they can be run multiple times safely:
- They check if tables/columns already exist before creating them
- They use `IF NOT EXISTS` clauses where possible
- They won't cause errors if run on an already-migrated database

## Verifying the Migration

After running the migration, you can verify it was successful by checking:

```sql
-- Check if table exists
SELECT table_name 
FROM information_schema.tables 
WHERE table_name = 'assessment_ratings';

-- Check table structure
\d assessment_ratings

-- Check indexes
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE tablename = 'assessment_ratings';
```

## Rollback

If you need to rollback this migration:

```sql
-- Drop the trigger
DROP TRIGGER IF EXISTS update_assessment_ratings_timestamp ON assessment_ratings;

-- Drop indexes
DROP INDEX IF EXISTS idx_assessment_ratings_assessment;
DROP INDEX IF EXISTS idx_assessment_ratings_result;
DROP INDEX IF EXISTS idx_assessment_ratings_student;

-- Drop the table
DROP TABLE IF EXISTS assessment_ratings;
```

**Warning:** Dropping the table will delete all rating data. Make sure to backup your data first if needed.

