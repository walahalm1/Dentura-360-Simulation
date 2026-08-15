import { NextResponse } from "next/server";
import { AssessmentResultRepository, AssessmentRepository } from "@/lib/repositories";
import { query } from "@/lib/db";

// GET /api/suggested-assessments - Get suggested assessments for a student
export async function GET(request: Request) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');
    
    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    if (userRole !== 'student') {
      return NextResponse.json(
        { error: "Only students can access suggested assessments" },
        { status: 403 }
      );
    }

    // Get student's performance data
    const studentResults = await AssessmentResultRepository.findByStudent(userId);
    
    if (studentResults.length === 0) {
      // If no results, suggest beginner assessments
      const beginnerAssessments = await AssessmentRepository.findAll({
        status: 'published',
        difficulty: 'easy'
      });
      
      return NextResponse.json({
        suggestions: beginnerAssessments.slice(0, 3).map(assessment => ({
          ...assessment,
          reason: "Recommended for new students",
          priority: "high",
          category: "beginner"
        })),
        analysis: {
          hasHistory: false,
          message: "Welcome! We recommend starting with these beginner assessments."
        }
      });
    }

    // Analyze student performance
    const performanceAnalysis = await analyzeStudentPerformance(studentResults);
    
    // Get suggested assessments based on analysis
    const suggestions = await getSuggestedAssessments(performanceAnalysis);
    
    return NextResponse.json({
      suggestions,
      analysis: performanceAnalysis
    });
    
  } catch (error) {
    console.error('Error getting suggested assessments:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving suggested assessments" },
      { status: 500 }
    );
  }
}

// Analyze student performance patterns
async function analyzeStudentPerformance(results: any[]) {
  type DifficultyKey = 'easy' | 'medium' | 'hard';
  const difficultyKeys: DifficultyKey[] = ['easy', 'medium', 'hard'];

  const difficultyPerformance: Record<DifficultyKey, { attempts: number; averageScore: number; passed: number; passRate: number }> = {
    easy: { attempts: 0, averageScore: 0, passed: 0, passRate: 0 },
    medium: { attempts: 0, averageScore: 0, passed: 0, passRate: 0 },
    hard: { attempts: 0, averageScore: 0, passed: 0, passRate: 0 }
  };

  const difficultyTotals: Record<DifficultyKey, number> = {
    easy: 0,
    medium: 0,
    hard: 0
  };

  const categoryPerformance: Record<string, { attempts: number; averageScore: number; passed: number; passRate: number; _totalScore: number }> = {};

  const analysis = {
    overallScore: 0,
    averageScore: 0,
    passRate: 0,
    weakAreas: [] as string[],
    strongAreas: [] as string[],
    difficultyPerformance,
    categoryPerformance: {} as Record<string, { attempts: number; averageScore: number; passed: number; passRate: number }>,
    hasHistory: true,
    message: "",
    totalAttempts: 0,
    recentTrend: 'steady' as 'improving' | 'declining' | 'steady',
    recentAverage: 0
  };

  if (results.length === 0) {
    analysis.hasHistory = false;
    return analysis;
  }

  let totalScore = 0;
  let totalPassed = 0;

  for (const result of results) {
    const score = normalizeScore(result.score);
    const passingScore = normalizeScore(result.assessmentPassingScore ?? 0);
    const passed = score >= passingScore;

    totalScore += score;
    analysis.totalAttempts += 1;
    if (passed) totalPassed += 1;

    const difficulty = (result.assessmentDifficulty || 'medium') as DifficultyKey;
    const difficultyStat = difficultyPerformance[difficulty];
    difficultyStat.attempts += 1;
    difficultyTotals[difficulty] += score;
    if (passed) difficultyStat.passed += 1;

    const category = result.assessmentCategory || 'General';
    if (!categoryPerformance[category]) {
      categoryPerformance[category] = {
        attempts: 0,
        averageScore: 0,
        passed: 0,
        passRate: 0,
        _totalScore: 0
      };
    }
    categoryPerformance[category].attempts += 1;
    categoryPerformance[category]._totalScore += score;
    if (passed) categoryPerformance[category].passed += 1;
  }

  analysis.averageScore = Math.round(totalScore / results.length);
  analysis.overallScore = analysis.averageScore;
  analysis.passRate = analysis.totalAttempts ? Math.round((totalPassed / analysis.totalAttempts) * 100) : 0;

  difficultyKeys.forEach((key) => {
    const perf = difficultyPerformance[key];
    if (perf.attempts > 0) {
      perf.averageScore = Math.round(difficultyTotals[key] / perf.attempts);
      perf.passRate = Math.round((perf.passed / perf.attempts) * 100);
    }
  });

  Object.entries(categoryPerformance).forEach(([category, perf]) => {
    if (perf.attempts > 0) {
      perf.averageScore = Math.round(perf._totalScore / perf.attempts);
      perf.passRate = Math.round((perf.passed / perf.attempts) * 100);
    }
    analysis.categoryPerformance[category] = {
      attempts: perf.attempts,
      averageScore: perf.averageScore,
      passed: perf.passed,
      passRate: perf.passRate
    };
  });

  Object.entries(analysis.categoryPerformance).forEach(([category, perf]) => {
    if (perf.averageScore < 70 || perf.passRate < 60) {
      analysis.weakAreas.push(category);
    } else if (perf.averageScore >= 85 && perf.passRate >= 80) {
      analysis.strongAreas.push(category);
    }
  });

  const recentScores = results
    .slice(0, Math.min(6, results.length))
    .map((result) => normalizeScore(result.score));

  if (recentScores.length > 0) {
    const splitIndex = Math.max(1, Math.floor(recentScores.length / 2));
    const latestWindow = recentScores.slice(0, splitIndex);
    const previousWindow = recentScores.slice(splitIndex);
    const latestAvg = average(latestWindow);
    const previousAvg = previousWindow.length ? average(previousWindow) : latestAvg;
    analysis.recentAverage = Math.round(latestAvg);

    if (latestAvg - previousAvg >= 5) {
      analysis.recentTrend = 'improving';
    } else if (previousAvg - latestAvg >= 5) {
      analysis.recentTrend = 'declining';
    }
  }

  if (analysis.averageScore >= 85 && analysis.passRate >= 80) {
    analysis.message = "Excellent performance! Consider challenging yourself with advanced assessments.";
  } else if (analysis.averageScore >= 70) {
    analysis.message = "Good progress! Focus on areas where you can improve.";
  } else {
    analysis.message = "Let's reinforce foundational knowledge with targeted practice.";
  }

  return analysis;
}

// Get suggested assessments based on performance analysis
async function getSuggestedAssessments(analysis: any) {
  const allAssessments = await AssessmentRepository.findAll({ status: 'published' });
  const suggestionMap = new Map<string, any>();

  const priorityWeights: Record<'high' | 'medium' | 'low', number> = {
    high: 90,
    medium: 60,
    low: 30
  };

  const addSuggestion = (
    assessment: any,
    reason: string,
    priority: 'high' | 'medium' | 'low',
    category: string,
    bonusScore: number = 0
  ) => {
    if (!assessment) return;
    const score = priorityWeights[priority] + bonusScore;
    const existing = suggestionMap.get(assessment.id);
    if (existing && existing.score >= score) return;
    suggestionMap.set(assessment.id, {
      ...assessment,
      reason,
      priority,
      category,
      score
    });
  };

  const difficultyRank = (difficulty?: string | null) => {
    switch (difficulty) {
      case 'easy':
        return 1;
      case 'hard':
        return 3;
      case 'medium':
      default:
        return 2;
    }
  };

  const sortByEase = (a: any, b: any) => difficultyRank(a.difficulty) - difficultyRank(b.difficulty);
  const sortByRigour = (a: any, b: any) => (b.passingScore ?? 0) - (a.passingScore ?? 0);

  // Target weak areas with tailored remediation
  analysis.weakAreas.forEach((weakArea: string) => {
    const stats = analysis.categoryPerformance[weakArea];
    const areaAssessments = allAssessments
      .filter((assessment) => assessment.category === weakArea)
      .sort(sortByEase);

    if (areaAssessments.length > 0) {
      addSuggestion(
        areaAssessments[0],
        `Focus on ${weakArea} (avg ${stats.averageScore}% · pass ${stats.passRate}%)`,
        'high',
        'improvement',
        Math.max(0, 70 - stats.averageScore)
      );
    }
  });

  // Offer progression based on mastery of easier difficulties
  const easyPerf = analysis.difficultyPerformance.easy;
  if (easyPerf.attempts >= 2 && easyPerf.passRate >= 75) {
    const mediumAssessments = allAssessments
      .filter((assessment) => assessment.difficulty === 'medium')
      .sort(sortByRigour);
    if (mediumAssessments.length) {
      addSuggestion(
        mediumAssessments[0],
        "You're consistently passing easy assessments—step up to medium difficulty.",
        'medium',
        'progression',
        easyPerf.passRate / 2
      );
    }
  }

  const mediumPerf = analysis.difficultyPerformance.medium;
  if (mediumPerf.attempts >= 2 && mediumPerf.passRate >= 70 && analysis.averageScore >= 80) {
    const hardAssessments = allAssessments
      .filter((assessment) => assessment.difficulty === 'hard')
      .sort(sortByRigour);
    if (hardAssessments.length) {
      addSuggestion(
        hardAssessments[0],
        "Strong medium performance detected—try an advanced challenge.",
        'medium',
        'progression',
        mediumPerf.passRate / 2
      );
    }
  }

  // Reinforce strong areas with deeper practice
  analysis.strongAreas.forEach((strongArea: string) => {
    const areaAssessments = allAssessments
      .filter(
        (assessment) =>
          assessment.category === strongArea &&
          (assessment.difficulty === 'medium' || assessment.difficulty === 'hard')
      )
      .sort(sortByRigour);
    if (areaAssessments.length) {
      addSuggestion(
        areaAssessments[0],
        `Advance your expertise in ${strongArea}.`,
        'low',
        'advancement',
        10
      );
    }
  });

  // Introduce new categories for breadth if performance is steady
  if (analysis.averageScore >= 70) {
    const attemptedCategories = Object.keys(analysis.categoryPerformance);
    const uniqueCategories = Array.from(new Set(allAssessments.map((a) => a.category).filter(Boolean)));
    const newCategories = uniqueCategories.filter((category) => category && !attemptedCategories.includes(category));

    newCategories.slice(0, 2).forEach((category) => {
      const explorationOptions = allAssessments
        .filter((assessment) => assessment.category === category)
        .sort(sortByEase);
      if (explorationOptions.length) {
        addSuggestion(
          explorationOptions[0],
          `Explore a new area: ${category}.`,
          'medium',
          'exploration',
          5
        );
      }
    });
  }

  // Remediation for low pass rate or declining trend
  if (analysis.passRate < 60 || analysis.recentTrend === 'declining') {
    const foundationAssessments = allAssessments
      .filter((assessment) => assessment.difficulty === 'easy')
      .sort(sortByEase)
      .slice(0, 2);

    foundationAssessments.forEach((assessment) => {
      addSuggestion(
        assessment,
        analysis.recentTrend === 'declining'
          ? "Recent scores are trending down. Revisit foundational content."
          : "Improve overall pass rate with targeted foundational practice.",
        'high',
        'remediation',
        15
      );
    });
  }

  if (!suggestionMap.size) {
    const generalAssessments = allAssessments
      .filter((assessment) => assessment.difficulty === 'easy')
      .slice(0, 3);
    generalAssessments.forEach((assessment) =>
      addSuggestion(assessment, "Recommended to continue building confidence.", 'medium', 'general')
    );
  }

  return Array.from(suggestionMap.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ score, ...rest }) => rest);
}

function normalizeScore(value: any): number {
  if (value === null || value === undefined) return 0;
  const numeric = typeof value === 'string' ? parseFloat(value) : Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function average(values: number[]): number {
  if (!values.length) return 0;
  const total = values.reduce((sum, value) => sum + value, 0);
  return total / values.length;
}
