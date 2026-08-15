export interface StudentPerformance {
  studentId: string
  studentName: string
  email: string
  scenarioId: string
  scenarioTitle: string
  completedAt: string
  totalScore: number
  maxScore: number
  timeSpent: number // in minutes
  questionsCorrect: number
  questionsIncorrect: number
  itemsFound: number
  totalItems: number
  attempts: number
}

export interface QuestionAnalytics {
  questionId: string
  questionTitle: string
  category: string
  difficulty: "easy" | "medium" | "hard"
  totalAttempts: number
  correctAttempts: number
  incorrectAttempts: number
  averageTime: number
  successRate: number
}

export interface ScenarioAnalytics {
  scenarioId: string
  scenarioTitle: string
  category: string
  totalStudents: number
  completedStudents: number
  averageScore: number
  averageTime: number
  completionRate: number
  difficultyRating: number
}

export interface ClassAnalytics {
  totalStudents: number
  activeStudents: number
  totalScenarios: number
  completedScenarios: number
  averageClassScore: number
  totalTimeSpent: number
  topPerformers: Array<{
    studentId: string
    studentName: string
    averageScore: number
  }>
  strugglingStudents: Array<{
    studentId: string
    studentName: string
    averageScore: number
  }>
}

export interface AnalyticsFilters {
  dateRange: {
    start: string
    end: string
  }
  scenarios: string[]
  students: string[]
  categories: string[]
}

export interface PerformanceBreakdownEntry {
  count: number
  averageScore: number
  passed: number
  totalScore: number
}

export interface PerformanceTimeAnalysis {
  averageTime: number
  fastestCompletion: number
  slowestCompletion: number
  totalTimeSpent: number
}

export interface ProgressTrendEntry {
  date: string
  score: number
  assessment: string
}

export interface PerformanceAnalytics {
  overview: {
    totalAssessments: number
    averageScore: number
    highestScore: number
    lowestScore: number
    totalAttempts: number
    passedAssessments: number
    failedAssessments: number
    completionRate: number
  }
  difficultyBreakdown: {
    easy: PerformanceBreakdownEntry
    medium: PerformanceBreakdownEntry
    hard: PerformanceBreakdownEntry
  }
  categoryBreakdown: Record<string, PerformanceBreakdownEntry>
  timeAnalysis: PerformanceTimeAnalysis
  progressTrend: ProgressTrendEntry[]
  strengths: string[]
  weaknesses: string[]
  recommendations: string[]
}

export interface PerformanceAnalyticsResponse {
  hasData: boolean
  analytics: PerformanceAnalytics | null
  generatedAt: string
  message?: string
}

export interface AiInsightSummary {
  executiveSummary: string
  keyStrengths: string[]
  growthOpportunities: string[]
  recommendedNextSteps: string[]
  riskAlerts: string[]
  encouragement: string
  model: string
}