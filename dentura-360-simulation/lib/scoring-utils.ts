import { Scenario, Hotspot } from '@/types/scenario';

export interface ScoringMetrics {
  totalScore: number;
  maxScore: number;
  questionsCorrect: number;
  questionsIncorrect: number;
  totalQuestions: number;
  itemsFound: number;
  totalItems: number;
  percentage: number;
}

export interface HotspotScore {
  hotspotId: string;
  points: number;
  maxPoints: number;
  isCorrect: boolean;
  type: 'info' | 'interaction' | 'choice';
}

/**
 * Calculate the maximum possible score for a scenario
 */
export function calculateMaxScenarioScore(scenario: Scenario): number {
  return scenario.hotspots.reduce((total, hotspot) => {
    return total + (hotspot.points || 0);
  }, 0);
}

/**
 * Calculate the maximum possible score for an assessment
 */
export function calculateMaxAssessmentScore(scenarios: Scenario[]): number {
  return scenarios.reduce((total, scenario) => {
    return total + calculateMaxScenarioScore(scenario);
  }, 0);
}

/**
 * Calculate score for a hotspot interaction
 */
export function calculateHotspotScore(
  hotspot: Hotspot,
  selectedChoiceId?: string,
  isFound: boolean = true
): HotspotScore {
  const maxPoints = hotspot.points || 0;
  let points = 0;
  let isCorrect = false;

  if (!isFound) {
    return {
      hotspotId: hotspot.id,
      points: 0,
      maxPoints,
      isCorrect: false,
      type: hotspot.type
    };
  }

  switch (hotspot.type) {
    case 'info':
    case 'interaction':
      // For info and interaction hotspots, award full points for finding them
      points = maxPoints;
      isCorrect = true;
      break;
    
    case 'choice':
      // For choice hotspots, only award points if correct choice is selected
      if (selectedChoiceId) {
        const selectedChoice = hotspot.choices?.find(choice => choice.id === selectedChoiceId);
        if (selectedChoice?.correct) {
          points = maxPoints;
          isCorrect = true;
        }
      }
      break;
  }

  return {
    hotspotId: hotspot.id,
    points,
    maxPoints,
    isCorrect,
    type: hotspot.type
  };
}

/**
 * Calculate comprehensive scoring metrics for an assessment
 */
export function calculateScoringMetrics(
  scenarios: Scenario[],
  answeredQuestions: Array<{
    sceneId: string;
    hotspotId: string;
    selectedChoiceId?: string;
    isCorrect: boolean;
    points: number;
  }>,
  foundItems: Array<{
    sceneId: string;
    hotspotId: string;
    type: string;
  }>
): ScoringMetrics {
  const maxScore = calculateMaxAssessmentScore(scenarios);
  
  // Calculate total score from answered questions
  const totalScore = answeredQuestions.reduce((sum, answer) => sum + answer.points, 0);
  
  // Count questions
  const totalQuestions = scenarios.reduce((count, scenario) => {
    return count + scenario.hotspots.filter(h => h.type === 'choice').length;
  }, 0);
  
  const questionsCorrect = answeredQuestions.filter(a => a.isCorrect).length;
  const questionsIncorrect = answeredQuestions.length - questionsCorrect;
  
  // Count items found
  const totalItems = scenarios.reduce((count, scenario) => scenario.hotspots.length, 0);
  const itemsFound = foundItems.length;
  
  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  return {
    totalScore,
    maxScore,
    questionsCorrect,
    questionsIncorrect,
    totalQuestions,
    itemsFound,
    totalItems,
    percentage
  };
}

/**
 * Calculate score for a single scenario
 */
export function calculateScenarioScore(
  scenario: Scenario,
  answeredQuestions: Array<{
    sceneId: string;
    hotspotId: string;
    selectedChoiceId?: string;
    isCorrect: boolean;
    points: number;
  }>,
  foundItems: Array<{
    sceneId: string;
    hotspotId: string;
    type: string;
  }>
): { score: number; maxScore: number; percentage: number } {
  const maxScore = calculateMaxScenarioScore(scenario);
  
  // Filter answers and items for this scenario
  const scenarioAnswers = answeredQuestions.filter(a => a.sceneId === scenario.id);
  const scenarioItems = foundItems.filter(item => item.sceneId === scenario.id);
  
  // Calculate score from answers
  const answerScore = scenarioAnswers.reduce((sum, answer) => sum + answer.points, 0);
  
  // Calculate score from found items (info/interaction hotspots)
  const itemScore = scenarioItems.reduce((sum, item) => {
    const hotspot = scenario.hotspots.find(h => h.id === item.hotspotId);
    if (hotspot && (hotspot.type === 'info' || hotspot.type === 'interaction')) {
      return sum + (hotspot.points || 0);
    }
    return sum;
  }, 0);
  
  const totalScore = answerScore + itemScore;
  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  return {
    score: totalScore,
    maxScore,
    percentage
  };
}

/**
 * Validate scoring data consistency
 */
export function validateScoringData(
  scenarios: Scenario[],
  answeredQuestions: any[],
  foundItems: any[]
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check if all answered questions reference valid hotspots
  for (const answer of answeredQuestions) {
    const scenario = scenarios.find(s => s.id === answer.sceneId);
    if (!scenario) {
      errors.push(`Scenario ${answer.sceneId} not found for answer`);
      continue;
    }
    
    const hotspot = scenario.hotspots.find(h => h.id === answer.hotspotId);
    if (!hotspot) {
      errors.push(`Hotspot ${answer.hotspotId} not found in scenario ${answer.sceneId}`);
    }
  }

  // Check if all found items reference valid hotspots
  for (const item of foundItems) {
    const scenario = scenarios.find(s => s.id === item.sceneId);
    if (!scenario) {
      errors.push(`Scenario ${item.sceneId} not found for found item`);
      continue;
    }
    
    const hotspot = scenario.hotspots.find(h => h.id === item.hotspotId);
    if (!hotspot) {
      errors.push(`Hotspot ${item.hotspotId} not found in scenario ${item.sceneId}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}
