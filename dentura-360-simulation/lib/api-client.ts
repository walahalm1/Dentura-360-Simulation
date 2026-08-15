/**
 * API Client for making requests to the backend API
 */

import { Assessment } from "@/types/assessment";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

/**
 * Base API request function with error handling
 */
async function apiRequest<T>(
  url: string, 
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${BASE_URL}${url}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  if (!response.ok) {
    // Handle API errors
    let errorMessage = `API Error: ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData.error) {
        errorMessage = errorData.error;
      }
    } catch (e) {
      // If we can't parse the error as JSON, use the status text
      errorMessage = `API Error: ${response.statusText}`;
    }
    
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * User API endpoints
 */
export const UserApi = {
  /**
   * Get all users (admin only)
   */
  getUsers: async (filters?: { role?: string; isActive?: boolean }) => {
    let url = '/api/users';
    
    if (filters) {
      const params = new URLSearchParams();
      if (filters.role) params.append('role', filters.role);
      if (filters.isActive !== undefined) params.append('isActive', filters.isActive.toString());
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
    }
    
    return apiRequest(url);
  },
  
  /**
   * Get a specific user by ID
   */
  getUserById: async (id: string) => {
    return apiRequest(`/api/users/${id}`);
  },
};

/**
 * Assessment API endpoints
 */
export const AssessmentApi = {
  /**
   * Get all assessments with optional filters
   */
  getAssessments: async (filters?: { 
    status?: 'draft' | 'published' | 'archived'; 
    createdBy?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
  }) => {
    let url = '/api/assessments';
    console.log("getting assessments ")
    if (filters) {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.createdBy) params.append('createdBy', filters.createdBy);
      if (filters.difficulty) params.append('difficulty', filters.difficulty);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      console.log("the url :", url)
    }
    
    return apiRequest(url);
  },
  
  /**
   * Get a specific assessment by ID
   */
  getAssessmentById: async (id: string, options?: { includeScenarios?: boolean, includeHotspots?: boolean }) => {
    let url = `/api/assessments/${id}`;
    if (options?.includeScenarios) {
      url += '?includeScenarios=true';
    }
    if (options?.includeHotspots) {
      url += '&includeHotspots=true';
    }
    return apiRequest(url);
  },
  
  /**
   * Get an assessment with its scenarios
   */
  getAssessmentWithScenarios: async (id: string) => {
    return apiRequest(`/api/assessments/${id}?includeScenarios=true`);
  },
  createAssessment: async (assessment: Assessment) => {
    return apiRequest(`/api/assessments`, {
      method: 'POST',
      body: JSON.stringify(assessment)
    });
  },
};

/**
 * Scenario API endpoints
 */
export const ScenarioApi = {
  /**
   * Get all scenarios with optional filters
   */
  getScenarios: async (filters?: { 
    isPublished?: boolean;
    createdBy?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    includeHotspots?: boolean;
  }) => {
    let url = '/api/scenarios';
    console.log("the filters :", filters)
    if (filters) {
      const params = new URLSearchParams();
      if (filters.isPublished !== undefined) params.append('isPublished', filters.isPublished.toString());
      if (filters.createdBy) params.append('createdBy', filters.createdBy);
      if (filters.difficulty && filters.difficulty !== null) params.append('difficulty', filters.difficulty);
      if (filters.includeHotspots !== undefined) params.append('includeHotspots', filters.includeHotspots.toString());
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      console.log("the url :", url)
    }
    
    return apiRequest(url);
  },
  
  /**
   * Get a specific scenario by ID
   */
  getScenarioById: async (id: string) => {
    return apiRequest(`/api/scenarios/${id}`);
  },
  
  /**
   * Get a scenario with its hotspots
   */
  getScenarioWithHotspots: async (id: string) => {
    return apiRequest(`/api/scenarios/${id}/hotspots`);
  },
  
  /**
   * Create a new scenario
   */
  createScenario: async (scenario: {
    title: string;
    description: string;
    category: string;
    difficulty: 'easy' | 'medium' | 'hard';
    type: '360-image' | '360-video' | 'regular-image' | 'regular-video';
    estimatedDuration: number;
    totalPoints: number;
    tags: string[];
    isPublished: boolean;
    mediaUrl: string;
  }) => {
    return apiRequest('/api/scenarios', {
      method: 'POST',
      body: JSON.stringify(scenario)
    });
  },
};

/**
 * Assessment Results API endpoints
 */
export const AssessmentResultApi = {
  /**
   * Get results for a specific student
   */
  getStudentResults: async (studentId: string) => {
    return apiRequest(`/api/assessment-results?studentId=${studentId}`);
  },
  
  /**
   * Get a specific assessment result
   */
  getResultById: async (id: string) => {
    return apiRequest(`/api/assessment-results/${id}`);
  },
  
  /**
   * Get student responses for a specific assessment result
   */
  getStudentResponses: async (assessmentResultId: string) => {
    return apiRequest(`/api/assessment-results/${assessmentResultId}/responses`);
  },

  /**
   * Get detailed assessment result with responses and assessment details
   */
  getDetailedResult: async (resultId: string) => {
    return apiRequest(`/api/assessment-results/${resultId}?includeResponses=true&includeAssessmentDetails=true`);
  },

  /**
   * Create a new assessment result
   */
  createAssessmentResult: async (data: { assessmentId: string; status: string }) => {
    return apiRequest('/api/assessment-results', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  /**
   * Update an assessment result
   */
  updateAssessmentResult: async (id: string, data: any) => {
    return apiRequest(`/api/assessment-results/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  /**
   * Add a student response to an assessment result
   */
  addStudentResponse: async (assessmentResultId: string, data: { hotspotId: string; choiceId?: string }) => {
    return apiRequest(`/api/assessment-results/${assessmentResultId}/responses`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
};

/**
 * Suggested Assessments API endpoints
 */
export const SuggestedAssessmentsApi = {
  /**
   * Get suggested assessments for a student
   */
  getSuggestedAssessments: async () => {
    return apiRequest('/api/suggested-assessments');
  },
};

/**
 * Analytics API endpoints
 */
export const AnalyticsApi = {
  /**
   * Get performance analytics for a student
   */
  getPerformanceAnalytics: async () => {
    return apiRequest('/api/analytics/performance');
  },

  /**
   * Get comprehensive analytics for instructors
   */
  getInstructorAnalytics: async (filters?: {
    timeRange?: '7d' | '30d' | '90d' | '1y';
    assessmentId?: string;
    studentId?: string;
  }) => {
    let url = '/api/analytics/instructor';
    
    if (filters) {
      const params = new URLSearchParams();
      if (filters.timeRange) params.append('timeRange', filters.timeRange);
      if (filters.assessmentId) params.append('assessmentId', filters.assessmentId);
      if (filters.studentId) params.append('studentId', filters.studentId);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
    }
    
    return apiRequest(url);
  },
};

/**
 * Assessment Ratings API endpoints
 */
export const AssessmentRatingApi = {
  /**
   * Get rating for a specific assessment result
   */
  getRating: async (assessmentResultId: string) => {
    return apiRequest(`/api/assessment-ratings?assessmentResultId=${assessmentResultId}`);
  },

  /**
   * Get all ratings for an assessment (instructor/admin only)
   */
  getAssessmentRatings: async (assessmentId: string) => {
    return apiRequest(`/api/assessment-ratings?assessmentId=${assessmentId}`);
  },

  /**
   * Submit or update a rating for an assessment result
   */
  submitRating: async (assessmentResultId: string, rating: number, note?: string | null) => {
    return apiRequest('/api/assessment-ratings', {
      method: 'POST',
      body: JSON.stringify({ assessmentResultId, rating, note: note || null })
    });
  },

  /**
   * Get rating statistics for an assessment (instructor/admin only)
   */
  getRatingStats: async (assessmentId: string) => {
    return apiRequest(`/api/assessment-ratings/${assessmentId}/stats`);
  },
};

/**
 * Export all API clients
 */
export const apiClient = {
  users: UserApi,
  assessments: AssessmentApi,
  scenarios: ScenarioApi,
  assessmentResults: AssessmentResultApi,
  suggestedAssessments: SuggestedAssessmentsApi,
  analytics: AnalyticsApi,
  assessmentRatings: AssessmentRatingApi,
};

export default apiClient;
