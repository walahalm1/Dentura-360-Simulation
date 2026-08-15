export interface Choice {
  id: string
  text: string
  correct: boolean
  explanation?: string
}

export interface Question {
  id: string
  title: string
  content: string
  type: "multiple-choice" | "true-false" | "single-choice"
  choices: Choice[]
  category: string
  difficulty: "easy" | "medium" | "hard"
  points: number
  tags: string[]
  createdAt: Date
  updatedAt: Date
  createdBy: string
  // Hotspot-specific properties
  position: { yaw: number; pitch: number }
  hotspotType: "info" | "interaction" | "choice" | "navigation"
  navigationTarget?: string
}

export interface QuestionBank {
  id: string
  name: string
  description: string
  questions: Question[]
  createdAt: Date
  updatedAt: Date
  createdBy: string
}

export interface QuestionFormData {
  title: string
  content: string
  type: "multiple-choice" | "true-false" | "single-choice"
  choices: Omit<Choice, "id">[]
  category: string
  difficulty: "easy" | "medium" | "hard"
  points: number
  tags: string[]
  // Hotspot-specific properties
  position: { yaw: number; pitch: number }
  hotspotType: "info" | "interaction" | "choice" | "navigation"
  navigationTarget?: string
}
