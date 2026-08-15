-- PostgreSQL database schema for Dentura 360 Simulation

-- User roles table
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert default roles
INSERT INTO roles (name, description) VALUES 
  ('admin', 'System administrator with full access'),
  ('instructor', 'Can create and manage assessments and scenarios'),
  ('student', 'Can take assessments and view their progress');

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role_id INTEGER REFERENCES roles(id) NOT NULL,
  profile_image_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Scenarios table
CREATE TABLE scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
  type VARCHAR(50) CHECK (type IN ('360-image', '360-video', 'regular-image', 'regular-video')),
  estimated_duration INTEGER,
  total_points INTEGER NOT NULL DEFAULT 0,
  tags TEXT[],
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  media_url TEXT NOT NULL
);

-- Hotspots table
CREATE TABLE hotspots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  type VARCHAR(50) CHECK (type IN ('info', 'interaction', 'choice')),
  yaw DECIMAL(10, 6) NOT NULL,
  pitch DECIMAL(10, 6) NOT NULL,
  points INTEGER DEFAULT 0 CHECK (points >= 0),
  question_id UUID,
  picture_url TEXT
);

-- Hotspot choices table
CREATE TABLE hotspot_choices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hotspot_id UUID REFERENCES hotspots(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  is_correct BOOLEAN DEFAULT FALSE,
  explanation TEXT
);

-- Assessments table
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
  time_limit INTEGER,
  max_attempts INTEGER NOT NULL DEFAULT 1,
  passing_score DECIMAL(5, 2) NOT NULL DEFAULT 70.0,
  show_results VARCHAR(50) CHECK (show_results IN ('after_completion', 'immediately')),
  allow_review BOOLEAN DEFAULT TRUE,
  adaptive_enabled BOOLEAN DEFAULT FALSE,
  adaptive_difficulty_adjustment BOOLEAN DEFAULT FALSE,
  adaptive_personalized_feedback BOOLEAN DEFAULT FALSE,
  adaptive_sequencing BOOLEAN DEFAULT FALSE,
  available_from TIMESTAMP WITH TIME ZONE,
  due_date TIMESTAMP WITH TIME ZONE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  tags TEXT[],
  status VARCHAR(20) CHECK (status IN ('draft', 'published', 'archived')),
  type VARCHAR(20) CHECK (type IN ('simulation', 'mixed'))
);

-- Assessment scenarios (junction table for many-to-many relationship)
CREATE TABLE assessment_scenarios (
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE,
  scenario_order INTEGER NOT NULL,
  PRIMARY KEY (assessment_id, scenario_id)
);

-- Assessment results table
CREATE TABLE assessment_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  score DECIMAL(5, 2) DEFAULT 0 CHECK (score >= 0),
  status VARCHAR(20) CHECK (status IN ('completed', 'in_progress', 'failed')),
  completed_at TIMESTAMP WITH TIME ZONE,
  completed_duration INTEGER, -- in seconds
  questions_correct INTEGER DEFAULT 0 CHECK (questions_correct >= 0),
  questions_incorrect INTEGER DEFAULT 0 CHECK (questions_incorrect >= 0),
  items_found INTEGER DEFAULT 0 CHECK (items_found >= 0),
  total_items INTEGER DEFAULT 0 CHECK (total_items >= 0),
  attempts INTEGER DEFAULT 1 CHECK (attempts >= 1),
  feedback TEXT,
  review TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Student responses to hotspots
CREATE TABLE student_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_result_id UUID REFERENCES assessment_results(id) ON DELETE CASCADE,
  hotspot_id UUID REFERENCES hotspots(id) ON DELETE CASCADE,
  choice_id UUID REFERENCES hotspot_choices(id) ON DELETE SET NULL,
  is_correct BOOLEAN,
  response_time INTEGER, -- in seconds
  points_earned INTEGER DEFAULT 0 CHECK (points_earned >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Assessment ratings table (students can rate assessments after completion)
CREATE TABLE assessment_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
  assessment_result_id UUID REFERENCES assessment_results(id) ON DELETE CASCADE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(assessment_result_id, student_id)
);

-- Analytics table for tracking student behavior and performance
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  event_type VARCHAR(100) NOT NULL,
  event_data JSONB,
  session_id UUID,
  assessment_id UUID REFERENCES assessments(id) ON DELETE SET NULL,
  scenario_id UUID REFERENCES scenarios(id) ON DELETE SET NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance optimization
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_assessment_status ON assessments(status);
CREATE INDEX idx_assessment_results_student ON assessment_results(student_id);
CREATE INDEX idx_assessment_results_assessment ON assessment_results(assessment_id);
CREATE INDEX idx_assessment_ratings_assessment ON assessment_ratings(assessment_id);
CREATE INDEX idx_assessment_ratings_result ON assessment_ratings(assessment_result_id);
CREATE INDEX idx_assessment_ratings_student ON assessment_ratings(student_id);
CREATE INDEX idx_hotspots_scenario ON hotspots(scenario_id);
CREATE INDEX idx_analytics_user ON analytics_events(user_id);
CREATE INDEX idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_assessment ON analytics_events(assessment_id);
CREATE INDEX idx_analytics_created_at ON analytics_events(created_at);

-- Functions for updated_at timestamps
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = CURRENT_TIMESTAMP;
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at timestamps
CREATE TRIGGER update_users_timestamp BEFORE UPDATE ON users
FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

CREATE TRIGGER update_scenarios_timestamp BEFORE UPDATE ON scenarios
FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

CREATE TRIGGER update_assessments_timestamp BEFORE UPDATE ON assessments
FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

CREATE TRIGGER update_assessment_ratings_timestamp BEFORE UPDATE ON assessment_ratings
FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
