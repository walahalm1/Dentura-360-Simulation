import { Assessment, AssessmentResult } from '@/types/assessment';

// Flexible interfaces for assessment data that might be missing some fields
interface BaseAssessment {
  id: string;
  passingScore: number;
}

interface BaseAssessmentResult {
  id: string;
  assessmentId: string;
  score: number;
  status: 'completed' | 'in_progress' | 'failed';
}

/**
 * Determines if an assessment result is passed based on score vs passing score
 * Note: This function assumes result.score is already a percentage score
 */
export function isAssessmentPassed(result: BaseAssessmentResult, assessment: BaseAssessment): boolean {
  if (!result || !assessment) return false;
  
  // If the result has a status, use that as the primary indicator
  if (result.status === 'completed') {
    // Both result.score and assessment.passingScore should be percentages
    return Number(result.score) >= Number(assessment.passingScore);
  }
  
  if (result.status === 'failed') {
    return false;
  }
  
  // For in_progress or other statuses, check score if available
  if (result.score !== undefined && result.score !== null) {
    return Number(result.score) >= Number(assessment.passingScore);
  }
  
  return false;
}

/**
 * Gets the appropriate badge variant for an assessment result
 */
export function getResultBadgeVariant(result: BaseAssessmentResult, assessment: BaseAssessment): "default" | "secondary" | "destructive" {
  if (!result || !assessment) return "secondary";
  
  if (result.status === 'in_progress') {
    return "secondary";
  }
  
  if (isAssessmentPassed(result, assessment)) {
    return "default"; // Green for passed
  }
  
  return "destructive"; // Red for failed
}

/**
 * Gets the appropriate text for an assessment result status
 */
export function getResultStatusText(result: BaseAssessmentResult, assessment: BaseAssessment): string {
  if (!result || !assessment) return "Unknown";
  
  if (result.status === 'in_progress') {
    return "In Progress";
  }
  
  if (result.status === 'completed' || result.status === 'failed') {
    return isAssessmentPassed(result, assessment) ? "Passed" : "Failed";
  }
  
  return "Unknown";
}


/**
 * Calculates statistics for assessment results
 */
export function calculateAssessmentStats(
  results: BaseAssessmentResult[], 
  assessments: BaseAssessment[]
): {
  completed: BaseAssessmentResult[];
  passed: BaseAssessmentResult[];
  failed: BaseAssessmentResult[];
  inProgress: BaseAssessmentResult[];
  averageScore: number;
  successRate: number;
} {
  const completed = results.filter(result => 
    result.status === "completed" || result.status === "failed"
  );
  
  const passed = completed.filter(result => {
    const assessment = assessments.find(a => a.id === result.assessmentId);
    return assessment && isAssessmentPassed(result, assessment);
  });
  
  const failed = completed.filter(result => {
    const assessment = assessments.find(a => a.id === result.assessmentId);
    return assessment && !isAssessmentPassed(result, assessment);
  });
  
  const inProgress = results.filter(result => result.status === "in_progress");
  
  // Calculate average score, filtering out invalid scores
  const validScores = completed
    .map(result => {
      const score = typeof result.score === 'string' ? parseFloat(result.score) : Number(result.score);
      return isNaN(score) || score === null || score === undefined ? null : score;
    })
    .filter((score): score is number => score !== null && score !== undefined);
  
  const averageScore = validScores.length > 0
    ? Math.round(validScores.reduce((sum, score) => sum + score, 0) / validScores.length)
    : NaN; // Use NaN to indicate no valid scores
  
  const successRate = completed.length > 0 
    ? Math.round((passed.length / completed.length) * 100)
    : 0;
  
  return {
    completed,
    passed,
    failed,
    inProgress,
    averageScore,
    successRate
  };
}

/**
 * Formats a date string for display
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

/**
 * Formats time duration in minutes for display
 */
export function formatTime(minutes: number): string {
  if (!minutes) return "0m";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}
