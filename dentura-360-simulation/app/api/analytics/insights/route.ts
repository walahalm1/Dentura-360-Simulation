import { NextResponse } from "next/server"
import { getDetailedPerformanceAnalytics } from "@/lib/analytics/performance"
import type { AiInsightSummary, PerformanceAnalytics } from "@/types/analytics"

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions"
const DEFAULT_MODEL = process.env.GROQ_MODEL || "llama-3.1-70b-versatile"

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id")
    const userRole = request.headers.get("x-user-role")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    if (userRole !== "student") {
      return NextResponse.json({ error: "Only students can access AI insights" }, { status: 403 })
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "Groq AI is not configured. Add GROQ_API_KEY to use this feature." },
        { status: 503 }
      )
    }

    const performanceData = await getDetailedPerformanceAnalytics(userId)

    if (!performanceData.analytics) {
      return NextResponse.json({
        hasData: false,
        aiInsights: null,
        analyticsGeneratedAt: performanceData.generatedAt,
        message: performanceData.message || "No analytics available yet",
      })
    }

    let aiInsights: AiInsightSummary | null = null
    let aiError: string | null = null

    try {
      aiInsights = await generateAiInsights(performanceData.analytics)
    } catch (error) {
      console.error("Groq AI unavailable:", error)
      aiError = "Groq AI is temporarily unavailable. Please try again in a few minutes."
    }

    return NextResponse.json({
      hasData: true,
      aiInsights,
      aiError,
      analyticsGeneratedAt: performanceData.generatedAt,
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error generating AI insights:", error)
    return NextResponse.json({ error: "Unable to generate AI insights right now." }, { status: 500 })
  }
}

async function generateAiInsights(analytics: PerformanceAnalytics): Promise<AiInsightSummary> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured")
  }

  const startTime = Date.now()
  const payload = {
    model: DEFAULT_MODEL,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are an encouraging dental simulation coach. Summarize the student's progress with data-driven insights. Keep tone supportive and concise.",
      },
      {
        role: "user",
        content: `Student performance analytics:\n${JSON.stringify(analytics)}`,
      },
      {
        role: "user",
        content:
          "Return JSON with keys: executiveSummary (string), keyStrengths (array of up to 3 short strings), growthOpportunities (array of up to 3 short strings), recommendedNextSteps (array of 3 actionable steps), riskAlerts (array, may be empty), encouragement (string mantra). Avoid markdown.",
      },
    ],
  }

  const response = await callGroqWithRetry(
    () =>
      fetch(GROQ_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
      }),
    4
  )

  const latency = Date.now() - startTime
  console.info("[Groq] chat.completions success", {
    latencyMs: latency,
    model: payload.model,
  })

  if (!response.ok) {
    const errorText = await response.text()
    const sanitizedText = sanitizeErrorText(errorText)
    throw new Error(`Groq API error (${response.status}): ${sanitizedText}`)
  }

  const completion = await response.json()
  const content = completion?.choices?.[0]?.message?.content

  if (!content) {
    throw new Error("Groq API returned an empty response")
  }

  try {
    const parsed = JSON.parse(content)
    return normalizeInsights(parsed)
  } catch (error) {
    console.warn("Failed to parse Groq response as JSON. Raw content:", content)
    throw error
  }
}

function normalizeInsights(payload: Partial<AiInsightSummary>): AiInsightSummary {
  return {
    executiveSummary: payload.executiveSummary?.trim() || "Performance insights unavailable.",
    keyStrengths: sanitizeArray(payload.keyStrengths),
    growthOpportunities: sanitizeArray(payload.growthOpportunities),
    recommendedNextSteps: sanitizeArray(payload.recommendedNextSteps),
    riskAlerts: sanitizeArray(payload.riskAlerts),
    encouragement: payload.encouragement?.trim() || "Keep practicing — every scenario sharpens your clinical instincts.",
    model: DEFAULT_MODEL,
  }
}

function sanitizeArray(value?: string[] | string): string[] {
  if (!value) return []
  if (Array.isArray(value)) {
    return value
      .map((entry) => entry?.toString().trim())
      .filter(Boolean)
      .slice(0, 4)
  }
  return [value.toString().trim()].filter(Boolean)
}

function sanitizeErrorText(text: string) {
  return text.replace(/<[^>]+>/g, "").slice(0, 200).trim() || "Unknown Groq error"
}

async function callGroqWithRetry(fetcher: () => Promise<Response>, maxRetries = 3): Promise<Response> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetcher()
      if (!needsRetry(response.status) || attempt === maxRetries - 1) {
        return response
      }
      await delayWithBackoff(attempt)
    } catch (error) {
      if (attempt === maxRetries - 1) {
        throw error
      }
      await delayWithBackoff(attempt)
    }
  }
  throw new Error("Groq request failed after retries")
}

function needsRetry(status: number) {
  return status === 429 || status >= 500
}

async function delayWithBackoff(attempt: number) {
  const delaySeconds = Math.min(2 ** attempt + Math.random(), 30)
  await new Promise((resolve) => setTimeout(resolve, delaySeconds * 1000))
}

