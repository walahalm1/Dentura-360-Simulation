import { Scenario } from "./scenario"

export interface Assessment {
  // Step 1: Assessment Details
  id: string
  title: string
  description?: string
  category?: string
  difficulty: "easy" | "medium" | "hard"
  timeLimit?: number
  maxAttempts: number
  passingScore: number
  showResults: "after_completion" | "immediately"
  allowReview: boolean
  adaptiveEnabled: boolean
  adaptiveDifficultyAdjustment: boolean
  adaptivePersonalizedFeedback: boolean
  adaptiveSequencing: boolean
  availableFrom?: string
  dueDate?: string
  createdBy?: string
  createdAt: string
  updatedAt: string
  tags?: string[]
  status: "draft" | "published" | "archived"
  type: "simulation" | "mixed"
  scenarioCount?: number // Added for UI display

  // Step 2: Scenarios will be added here
  scenarios?: Scenario[]
}

export interface AssessmentResult {
  id: string
  assessmentId: string
  studentId: string
  score: number
  status: "completed" | "in_progress" | "failed"
  completedAt: string
  completedDuration: number
  questionsCorrect: number
  questionsIncorrect: number
  itemsFound: number
  totalItems: number
  attempts: number
  feedback: string
  review: string
}
export interface Step {
  number: number
  title: string
  description: string
}