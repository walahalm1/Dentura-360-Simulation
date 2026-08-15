-- Migration: Add assessment_ratings table
-- Date: 2024
-- Description: Adds a separate table for students to rate assessments after completion
-- This allows students to provide 1-5 star ratings for assessments they have completed

-- Create the assessment_ratings table
CREATE TABLE IF NOT EXISTS assessment_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  assessment_result_id UUID REFERENCES assessment_results(id) ON DELETE CASCADE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(assessment_result_id, student_id)
);

-- Create indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_assessment_ratings_assessment ON assessment_ratings(assessment_id);
CREATE INDEX IF NOT EXISTS idx_assessment_ratings_result ON assessment_ratings(assessment_result_id);
CREATE INDEX IF NOT EXISTS idx_assessment_ratings_student ON assessment_ratings(student_id);

-- Create or replace the update_modified_column function if it doesn't exist
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = CURRENT_TIMESTAMP;
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at timestamp
DROP TRIGGER IF EXISTS update_assessment_ratings_timestamp ON assessment_ratings;
CREATE TRIGGER update_assessment_ratings_timestamp 
BEFORE UPDATE ON assessment_ratings
FOR EACH ROW 
EXECUTE PROCEDURE update_modified_column();

-- Add comment to table
COMMENT ON TABLE assessment_ratings IS 'Stores student ratings (1-5 stars) for completed assessments';
COMMENT ON COLUMN assessment_ratings.rating IS 'Student rating of the assessment (1-5 stars)';
COMMENT ON COLUMN assessment_ratings.assessment_result_id IS 'Reference to the specific assessment result being rated';
COMMENT ON COLUMN assessment_ratings.student_id IS 'Reference to the student who provided the rating';

