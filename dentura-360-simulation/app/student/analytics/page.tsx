"use client"

import { useState, useEffect, useCallback } from "react"
import { useSelector } from "react-redux"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Clock, 
  Award, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Loader2,
  Star,
  Brain,
  Zap,
  BookOpen,
  Users,
  Timer,
  ArrowUp,
  ArrowDown,
  Minus,
  Sparkles,
  RefreshCw,
  AlertTriangle
} from "lucide-react"
import { RootState } from "@/store/store"
import type { PerformanceAnalytics, AiInsightSummary } from "@/types/analytics"

export default function AnalyticsPage() {
  const { user } = useSelector((state: RootState) => state.auth)
  const [analytics, setAnalytics] = useState<PerformanceAnalytics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [aiInsights, setAiInsights] = useState<AiInsightSummary | null>(null)
  const [aiGeneratedAt, setAiGeneratedAt] = useState<string | null>(null)
  const [aiIsLoading, setAiIsLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [hasRequestedInsights, setHasRequestedInsights] = useState(false)

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!user?.id) return
      
      setIsLoading(true)
      setError(null)
      
      try {
        const response = await fetch('/api/analytics/performance', {
          headers: {
            'x-user-id': user.id,
            'x-user-role': 'student'
          }
        })
        
        if (!response.ok) {
          throw new Error('Failed to fetch analytics')
        }
        
        const data = await response.json()
        setAnalytics(data.analytics)
      } catch (err) {
        console.error('Error fetching analytics:', err)
        setError('Failed to load performance analytics. Please try again later.')
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchAnalytics()
  }, [user?.id])

  useEffect(() => {
    setHasRequestedInsights(false)
    setAiInsights(null)
    setAiGeneratedAt(null)
    setAiError(null)
  }, [user?.id])

  const fetchAiInsights = useCallback(async () => {
    if (!user?.id) return
    setAiIsLoading(true)
    setAiError(null)
    try {
      const response = await fetch("/api/analytics/insights", {
        headers: {
          "x-user-id": user.id,
          "x-user-role": "student",
        },
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.error || "Failed to generate AI insights. Please try again.")
      }

      setAiInsights(data?.aiInsights ?? null)
      setAiGeneratedAt(data?.generatedAt ?? null)
      setAiError(data?.aiError ?? null)
    } catch (err) {
      console.error("Error fetching AI insights:", err)
      setAiError(err instanceof Error ? err.message : "Unable to load AI insights.")
      setAiInsights(null)
    } finally {
      setAiIsLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    if (analytics && user?.id && !hasRequestedInsights) {
      setHasRequestedInsights(true)
      fetchAiInsights()
    }
  }, [analytics, user?.id, hasRequestedInsights, fetchAiInsights])

  const formatTime = (seconds: number) => {
    if (!seconds) return "N/A"
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric"
    })
  }

  const getScoreColor = (score: number) => {
    // Score is already a percentage from the API
    if (score >= 85) return "text-green-600"
    if (score >= 70) return "text-yellow-600"
    return "text-red-600"
  }

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return <ArrowUp className="w-4 h-4 text-green-600" />
    if (current < previous) return <ArrowDown className="w-4 h-4 text-red-600" />
    return <Minus className="w-4 h-4 text-gray-400" />
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your performance analytics...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
            <p className="text-gray-500 mb-4">{error}</p>
            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
            <p className="text-gray-500">
              Complete some assessments to see your performance analytics.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Performance Analytics</h1>
        <p className="text-gray-600">
          Detailed insights into your learning progress and performance
        </p>
      </div>

      <Card className="mb-8 border-green-100 bg-green-50/70">
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-emerald-600" />
              AI-Powered Insights
            </CardTitle>
            <CardDescription>
              Personalized guidance powered by Groq AI to help you focus on what matters most.
            </CardDescription>
          </div>
          <Button variant="outline" onClick={fetchAiInsights} disabled={aiIsLoading}>
            {aiIsLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                Refresh insights
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {aiIsLoading && (
            <div className="flex items-center gap-3 text-gray-600">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
              <p>Analyzing your progress…</p>
            </div>
          )}

          {!aiIsLoading && aiError && (
            <div className="flex items-start gap-3 rounded-md border border-red-100 bg-red-50 p-3 text-sm text-red-700">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-medium">AI insights unavailable</p>
                <p>{aiError}</p>
              </div>
            </div>
          )}

          {!aiIsLoading && !aiError && aiInsights && (
            <div className="space-y-6">
              <p className="text-gray-800">{aiInsights.executiveSummary}</p>

              <div className="grid gap-6 md:grid-cols-2">
                <InsightList title="Key Strengths" items={aiInsights.keyStrengths} tone="positive" />
                <InsightList title="Growth Opportunities" items={aiInsights.growthOpportunities} tone="neutral" />
              </div>

              <InsightList title="Recommended Next Steps" items={aiInsights.recommendedNextSteps} tone="action" />

              {aiInsights.riskAlerts.length > 0 && (
                <InsightList title="Watch-outs" items={aiInsights.riskAlerts} tone="warning" />
              )}

              <p className="text-sm italic text-gray-600">💡 {aiInsights.encouragement}</p>

              <p className="text-xs text-gray-500">
                Generated with {aiInsights.model} {aiGeneratedAt ? `on ${new Date(aiGeneratedAt).toLocaleString()}` : ""}
              </p>
            </div>
          )}

          {!aiIsLoading && !aiError && !aiInsights && (
            <p className="text-sm text-gray-600">AI insights will appear here once available.</p>
          )}
        </CardContent>
      </Card>

      {/* Overview Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-blue-600" />
              Average Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${getScoreColor(analytics.overview.averageScore)}`}>
              {analytics.overview.averageScore}%
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Across {analytics.overview.totalAssessments} assessments
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Completion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {analytics.overview.completionRate}%
            </div>
            <div className="text-sm text-gray-500 mt-1">
              {analytics.overview.passedAssessments} passed, {analytics.overview.failedAssessments} failed
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-600" />
              Best Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">
              {analytics.overview.highestScore}%
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Personal best
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-purple-600" />
              Total Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">
              {formatTime(analytics.timeAnalysis.totalTimeSpent)}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Time invested in learning
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="difficulty">Difficulty</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  Strengths & Weaknesses
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analytics.strengths.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-green-600 mb-2">Strengths</h4>
                    <div className="flex flex-wrap gap-2">
                      {analytics.strengths.map((strength, index) => (
                        <Badge key={index} variant="outline" className="text-green-600 border-green-200">
                          {strength}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {analytics.weaknesses.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-red-600 mb-2">Areas to Improve</h4>
                    <div className="flex flex-wrap gap-2">
                      {analytics.weaknesses.map((weakness, index) => (
                        <Badge key={index} variant="outline" className="text-red-600 border-red-200">
                          {weakness}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.recommendations.map((recommendation, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 shrink-0"></div>
                      <p className="text-sm text-gray-700">{recommendation}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Difficulty Tab */}
        <TabsContent value="difficulty" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            {Object.entries(analytics.difficultyBreakdown).map(([difficulty, data]) => (
              <Card key={difficulty}>
                <CardHeader>
                  <CardTitle className="capitalize flex items-center gap-2">
                    <Badge variant={difficulty === 'easy' ? 'default' : difficulty === 'medium' ? 'secondary' : 'destructive'}>
                      {difficulty}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${getScoreColor(data.averageScore)}`}>
                      {data.averageScore}%
                    </div>
                    <div className="text-sm text-gray-500">Average Score</div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Attempts</span>
                      <span>{data.count}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Passed</span>
                      <span>{data.passed}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Success Rate</span>
                      <span>{data.count > 0 ? Math.round((data.passed / data.count) * 100) : 0}%</span>
                    </div>
                  </div>
                  
                  <Progress value={data.averageScore} className="h-2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(analytics.categoryBreakdown).map(([category, data]) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="text-base">{category}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${getScoreColor(data.averageScore)}`}>
                      {data.averageScore}%
                    </div>
                    <div className="text-sm text-gray-500">Average Score</div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Attempts</span>
                      <span>{data.count}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Passed</span>
                      <span>{data.passed}</span>
                    </div>
                  </div>
                  
                  <Progress value={data.averageScore} className="h-2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Progress Tab */}
        <TabsContent value="progress" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Progress Over Time
              </CardTitle>
              <CardDescription>
                Your assessment scores over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.progressTrend.map((entry, index) => {
                  const previousScore = index > 0 ? analytics.progressTrend[index - 1].score : entry.score
                  const trendIcon = getTrendIcon(entry.score, previousScore)
                  
                  return (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${getScoreColor(entry.score).replace('text-', 'bg-')}`}></div>
                        <div>
                          <div className="font-medium">{entry.assessment}</div>
                          <div className="text-sm text-gray-500">{formatDate(entry.date)}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`font-bold ${getScoreColor(entry.score)}`}>
                          {entry.score}%
                        </span>
                        {index > 0 && trendIcon}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Time Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Average Time</span>
                  <span className="font-medium">{formatTime(analytics.timeAnalysis.averageTime)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Fastest</span>
                  <span className="font-medium">{formatTime(analytics.timeAnalysis.fastestCompletion)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Slowest</span>
                  <span className="font-medium">{formatTime(analytics.timeAnalysis.slowestCompletion)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Assessment Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Total Assessments</span>
                  <span className="font-medium">{analytics.overview.totalAssessments}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Total Attempts</span>
                  <span className="font-medium">{analytics.overview.totalAttempts}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Success Rate</span>
                  <span className="font-medium">{analytics.overview.completionRate}%</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

type InsightTone = "positive" | "neutral" | "action" | "warning"

interface InsightListProps {
  title: string
  items: string[]
  tone?: InsightTone
}

function InsightList({ title, items, tone = "neutral" }: InsightListProps) {
  if (!items || items.length === 0) return null

  const toneClasses: Record<InsightTone, string> = {
    positive: "border-emerald-100 bg-emerald-50/70 text-emerald-800",
    neutral: "border-slate-100 bg-white text-slate-800",
    action: "border-blue-100 bg-blue-50/70 text-blue-900",
    warning: "border-amber-100 bg-amber-50/80 text-amber-900",
  }

  const bulletColor: Record<InsightTone, string> = {
    positive: "bg-emerald-500",
    neutral: "bg-slate-400",
    action: "bg-blue-500",
    warning: "bg-amber-500",
  }

  return (
    <div className={`rounded-lg border p-4 text-sm ${toneClasses[tone]}`}>
      <p className="mb-3 text-sm font-semibold">{title}</p>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="flex items-start gap-3">
            <span className={`mt-2 h-2 w-2 rounded-full ${bulletColor[tone]}`}></span>
            <span className="leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
