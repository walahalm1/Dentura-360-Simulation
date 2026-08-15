import { query } from "@/lib/db"
import type { PerformanceAnalytics, PerformanceAnalyticsResponse } from "@/types/analytics"

export async function getDetailedPerformanceAnalytics(userId: string): Promise<PerformanceAnalyticsResponse> {
  const results = await query(
    `
    SELECT 
      ar.*,
      a.title as assessment_title,
      a.category as assessment_category,
      a.difficulty as assessment_difficulty,
      a.passing_score as passing_score,
      a.type as assessment_type,
      (SELECT COALESCE(SUM(s.total_points), 0) 
       FROM assessment_scenarios ascen 
       JOIN scenarios s ON ascen.scenario_id = s.id 
       WHERE ascen.assessment_id = ar.assessment_id) as max_points,
      CASE 
        WHEN ar.score IS NOT NULL AND (SELECT COALESCE(SUM(s.total_points), 0) 
                                      FROM assessment_scenarios ascen 
                                      JOIN scenarios s ON ascen.scenario_id = s.id 
                                      WHERE ascen.assessment_id = ar.assessment_id) > 0 
        THEN ROUND(((ar.score::numeric / (SELECT COALESCE(SUM(s.total_points), 0) 
                                        FROM assessment_scenarios ascen 
                                        JOIN scenarios s ON ascen.scenario_id = s.id 
                                        WHERE ascen.assessment_id = ar.assessment_id)) * 100)::numeric, 2)
        ELSE 0 
      END as percentage_score
    FROM assessment_results ar
    JOIN assessments a ON ar.assessment_id = a.id
    WHERE ar.student_id = $1
    ORDER BY ar.created_at DESC
  `,
    [userId]
  )

  if (results.rows.length === 0) {
    return {
      hasData: false,
      message: "No assessment data available yet",
      analytics: null,
      generatedAt: new Date().toISOString(),
    }
  }

  const analytics: PerformanceAnalytics = {
    overview: {
      totalAssessments: results.rows.length,
      averageScore: 0,
      highestScore: 0,
      lowestScore: 100,
      totalAttempts: 0,
      passedAssessments: 0,
      failedAssessments: 0,
      completionRate: 0,
    },
    difficultyBreakdown: {
      easy: { count: 0, averageScore: 0, passed: 0, totalScore: 0 },
      medium: { count: 0, averageScore: 0, passed: 0, totalScore: 0 },
      hard: { count: 0, averageScore: 0, passed: 0, totalScore: 0 },
    },
    categoryBreakdown: {},
    timeAnalysis: {
      averageTime: 0,
      fastestCompletion: 0,
      slowestCompletion: 0,
      totalTimeSpent: 0,
    },
    progressTrend: [],
    strengths: [],
    weaknesses: [],
    recommendations: [],
  }

  let totalScore = 0
  let totalTime = 0
  let validTimes = 0

  for (const result of results.rows) {
    const score = result.percentage_score || 0
    const passed = score >= result.passing_score
    const difficulty = result.assessment_difficulty
    const category = result.assessment_category || "Uncategorized"
    const completedDuration = result.completed_duration || 0

    totalScore += score
    analytics.overview.highestScore = Math.max(analytics.overview.highestScore, score)
    analytics.overview.lowestScore = Math.min(analytics.overview.lowestScore, score)
    analytics.overview.totalAttempts += result.attempts || 1

    if (passed) {
      analytics.overview.passedAssessments++
    } else {
      analytics.overview.failedAssessments++
    }

    if (difficulty in analytics.difficultyBreakdown) {
      const diffData = analytics.difficultyBreakdown[difficulty as keyof typeof analytics.difficultyBreakdown]
      diffData.count++
      diffData.totalScore += score
      if (passed) diffData.passed++
    }

    if (!analytics.categoryBreakdown[category]) {
      analytics.categoryBreakdown[category] = { count: 0, averageScore: 0, passed: 0, totalScore: 0 }
    }
    analytics.categoryBreakdown[category].count++
    analytics.categoryBreakdown[category].totalScore += score
    if (passed) analytics.categoryBreakdown[category].passed++

    if (completedDuration > 0) {
      totalTime += completedDuration
      validTimes++
      if (analytics.timeAnalysis.fastestCompletion === 0 || completedDuration < analytics.timeAnalysis.fastestCompletion) {
        analytics.timeAnalysis.fastestCompletion = completedDuration
      }
      if (completedDuration > analytics.timeAnalysis.slowestCompletion) {
        analytics.timeAnalysis.slowestCompletion = completedDuration
      }
    }

    analytics.progressTrend.push({
      date: result.created_at,
      score,
      assessment: result.assessment_title,
    })
  }

  analytics.overview.averageScore = Math.round(totalScore / results.rows.length)
  analytics.overview.completionRate = Math.round((analytics.overview.passedAssessments / results.rows.length) * 100)

  Object.keys(analytics.difficultyBreakdown).forEach((difficulty) => {
    const data = analytics.difficultyBreakdown[difficulty as keyof typeof analytics.difficultyBreakdown]
    if (data.count > 0) {
      data.averageScore = Math.round(data.totalScore / data.count)
    }
  })

  Object.keys(analytics.categoryBreakdown).forEach((category) => {
    const data = analytics.categoryBreakdown[category]
    if (data.count > 0) {
      data.averageScore = Math.round(data.totalScore / data.count)
    }
  })

  if (validTimes > 0) {
    analytics.timeAnalysis.averageTime = Math.round(totalTime / validTimes)
    analytics.timeAnalysis.totalTimeSpent = totalTime
  }

  Object.entries(analytics.categoryBreakdown).forEach(([category, data]) => {
    if (data.averageScore >= 85) {
      analytics.strengths.push(category)
    } else if (data.averageScore < 70) {
      analytics.weaknesses.push(category)
    }
  })

  if (analytics.overview.averageScore < 70) {
    analytics.recommendations.push("Focus on foundational concepts with easier assessments")
  } else if (analytics.overview.averageScore >= 85) {
    analytics.recommendations.push("Ready for advanced challenges and complex scenarios")
  } else {
    analytics.recommendations.push("Continue practicing to improve consistency")
  }

  if (analytics.weaknesses.length > 0) {
    analytics.recommendations.push(`Focus on improving: ${analytics.weaknesses.join(", ")}`)
  }

  if (analytics.strengths.length > 0) {
    analytics.recommendations.push(`Leverage your strengths in: ${analytics.strengths.join(", ")}`)
  }

  analytics.progressTrend.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  return {
    hasData: true,
    analytics,
    generatedAt: new Date().toISOString(),
  }
}

