// Type definitions for database models
// These align with our PostgreSQL schema

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  roleId: number;
  profileImageUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Role {
  id: number;
  name: string;
  description?: string;
  createdAt: Date;
}

export interface Scenario {
  id: string;
  title: string;
  description?: string;
  category?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: '360-image' | '360-video' | 'regular-image' | 'regular-video';
  estimatedDuration?: number;
  totalPoints: number;
  tags?: string[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  mediaUrl: string;
}

export interface Hotspot {
  id: string;
  scenarioId: string;
  title: string;
  content?: string;
  type: 'info' | 'interaction' | 'choice';
  yaw: number;
  pitch: number;
  points?: number;
  questionId?: string;
  pictureUrl?: string;
}

export interface HotspotChoice {
  id: string;
  hotspotId: string;
  text: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface Assessment {
  id: string;
  title: string;
  description?: string;
  category?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit?: number;
  maxAttempts: number;
  passingScore: number;
  showResults: 'after_completion' | 'immediately';
  allowReview: boolean;
  adaptiveEnabled: boolean;
  adaptiveDifficultyAdjustment: boolean;
  adaptivePersonalizedFeedback: boolean;
  adaptiveSequencing: boolean;
  availableFrom?: Date;
  dueDate?: Date;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
  tags?: string[];
  status: 'draft' | 'published' | 'archived';
  type: 'simulation' | 'mixed';
  scenarioCount?: number; // Added for UI display
}

export interface AssessmentScenario {
  assessmentId: string;
  scenarioId: string;
  scenarioOrder: number;
}

export interface AssessmentResult {
  id: string;
  assessmentId: string;
  studentId: string;
  score?: number;
  status: 'completed' | 'in_progress' | 'failed';
  completedAt?: Date;
  completedDuration?: number;
  questionsCorrect: number;
  questionsIncorrect: number;
  itemsFound: number;
  totalItems: number;
  attempts: number;
  feedback?: string;
  review?: string;
  createdAt: Date;
}

export interface StudentResponse {
  id: string;
  assessmentResultId: string;
  hotspotId: string;
  choiceId?: string;
  isCorrect?: boolean;
  responseTime?: number;
  pointsEarned: number;
  createdAt: Date;
}

export interface AnalyticsEvent {
  id: string;
  userId: string;
  eventType: string;
  eventData?: any;
  sessionId?: string;
  assessmentId?: string;
  scenarioId?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}
