-- Add note column to assessment_ratings table
ALTER TABLE assessment_ratings 
ADD COLUMN IF NOT EXISTS note TEXT;

