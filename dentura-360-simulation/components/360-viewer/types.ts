export type Difficulty = "easy" | "medium" | "hard";
export type ScenarioType = "360-image" | "360-video" | "regular-image" | "regular-video";
export type HotspotType = "info" | "interaction" | "choice";

export interface Assessment {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  timeLimit?: number;
  maxAttempts: number;
  passingScore: number;
  status: "draft" | "published" | "archived";
  availableFrom?: string;
  dueDate?: string;
  scenarios: Array<{
    id: string;
    title: string;
    description: string;
    type: ScenarioType;
    mediaUrl: string;
    hotspots: Array<{
      id: string;
      title: string;
      content: string;
      type: HotspotType;
      yaw: number;
      pitch: number;
      points: number;
      pictureUrl: string;
      choices?: Array<{
        id: string;
        text: string;
        correct: boolean;
        explanation: string;
      }>;
    }>;
    order: number;
  }>;
}

export interface AssessmentResult {
  id: string;
  assessmentId: string;
  studentId: string;
  score: number;
  status: "completed" | "in_progress" | "failed";
  completedAt?: string;
  completedDuration?: number;
  questionsCorrect: number;
  questionsIncorrect: number;
  itemsFound: number;
  totalItems: number;
  attempts: number;
  feedback?: string;
  review?: string;
}

export interface HeaderSnapshot {
  itemsFound: number;
  totalItems: number;
  questionsCorrect: number;
  questionsIncorrect: number;
  sceneScore: number;
  totalScore: number;
  remainingSeconds: number;
}