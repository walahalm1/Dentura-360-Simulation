
export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  roleId: number
  profileImageUrl?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Assessment {
  // Step 1: Assessment Details
  title: string
  description: string
  category: string
  difficulty: "easy" | "medium" | "hard"
  timeLimit?: number
  maxAttempts: number
  passingScore: number
  showResults: "after_completion" | "immediately"
  allowReview: boolean
  adaptiveSettings: {
    enabled: boolean
    difficultyAdjustment: boolean
    personalizedFeedback: boolean
    adaptiveSequencing: boolean
  }
  availableFrom: string
  dueDate: string
  createdBy: string
  createdAt: string
  updatedAt: string
  tags: string[]
  status: "draft" | "published" | "archived"
  type: "simulation" | "mixed"
  id: string

  // Step 2: Scenarios will be added here
  scenarios: Scenario[]
}


export interface Hotspot {
    id: string;
    position: { yaw: number; pitch: number };
    type: "info" | "interaction" | "choice";
    title: string;
    content: string;
    choices?: Array<{
      id: string;
      text: string;
      correct: boolean;
      explanation?: string;
    }>;
    questionId?: string;
    points?: number;
    pictureUrl?: string;
  }
  
  export interface Scenario {
    id: string;
    title: string;
    description: string;
    category: string;
    difficulty: "easy" | "medium" | "hard";
    type: "360-image" | "360-video" | "regular-image" | "regular-video";
    estimatedDuration: number;
    totalPoints: number;
    tags: string[];
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    mediaUrl: string;
    order: number;
    hotspots: Hotspot[];
  }
  export interface AssessmentResult {
    id: string
    assessmentId: string
    studentId: string
    score: number
    status: "completed" | "in_progress" | "failed"
    completedAt: string
    completedDuration: number // in seconds
    questionsCorrect: number
    questionsIncorrect: number
    itemsFound: number
    totalItems: number
    attempts: number
    feedback: string
    review: string
    createdAt: string
  }