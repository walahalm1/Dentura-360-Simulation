import { NextResponse } from "next/server";
import { AssessmentResultRepository, AssessmentRepository } from "@/lib/repositories";
import { calculateScoringMetrics } from "@/lib/scoring-utils";

// GET /api/assessment-results/[id] - Get a specific assessment result
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: resultId } = await params;
    const userRole = request.headers.get('x-user-role') as 'student' | 'instructor' | 'admin' | null;
    const userId = request.headers.get('x-user-id');
    
    // Get assessment result
    const result = await AssessmentResultRepository.findById(resultId);
    
    if (!result) {
      return NextResponse.json(
        { error: "Assessment result not found" },
        { status: 404 }
      );
    }
    
    // Check if user has access to this result
    // Students can only see their own results
    if (userRole === 'student' && result.studentId !== userId) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Instructors can only see results for their assessments
    if (userRole === 'instructor') {
      const assessment = await AssessmentRepository.findById(result.assessmentId);
      
      if (!assessment || (assessment.createdBy !== userId)) {
        return NextResponse.json(
          { error: "Insufficient permissions" },
          { status: 403 }
        );
      }
    }
    
    // Check if detailed view with student responses is requested
    const url = new URL(request.url);
    const includeResponses = url.searchParams.get('includeResponses') === 'true';
    const includeAssessmentDetails = url.searchParams.get('includeAssessmentDetails') === 'true';
    
    if (includeResponses || includeAssessmentDetails) {
      const responses = await AssessmentResultRepository.getStudentResponses(resultId);
      let assessmentDetails = null;
      
      if (includeAssessmentDetails) {
        // Get full assessment details with scenarios and hotspots
        assessmentDetails = await AssessmentRepository.getWithScenariosAndHotspots(result.assessmentId);
      }
      
      return NextResponse.json({
        ...result,
        responses,
        assessment: assessmentDetails
      });
    }
    
    return NextResponse.json(result);
    
  } catch (error) {
    console.error('Error getting assessment result:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving the assessment result" },
      { status: 500 }
    );
  }
}

// PUT /api/assessment-results/[id] - Update an assessment result
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: resultId } = await params;
    const userRole = request.headers.get('x-user-role') as 'student' | 'instructor' | 'admin' | null;
    const userId = request.headers.get('x-user-id');
    
    // Get existing result
    const existingResult = await AssessmentResultRepository.findById(resultId);
    
    if (!existingResult) {
      return NextResponse.json(
        { error: "Assessment result not found" },
        { status: 404 }
      );
    }
    
    // Students can only update their own in-progress results
    if (userRole === 'student') {
      if (existingResult.studentId !== userId) {
        return NextResponse.json(
          { error: "Insufficient permissions" },
          { status: 403 }
        );
      }
      
      // Students can't update completed results
      // if (existingResult.status !== 'in_progress') {
      //   return NextResponse.json(
      //     { error: "Cannot update completed assessment" },
      //     { status: 400 }
      //   );
      // }
    }
    
    // Instructors can only update results for their assessments
    if (userRole === 'instructor') {
      const assessment = await AssessmentRepository.findById(existingResult.assessmentId);
      
      if (!assessment || (assessment.createdBy !== userId)) {
        return NextResponse.json(
          { error: "Insufficient permissions" },
          { status: 403 }
        );
      }
    }
    
    // Parse request body
    const body = await request.json();
    
    // If student is submitting the assessment, use the data from frontend
    if (userRole === 'student' && body.status === 'completed' && existingResult.status === 'in_progress') {
      // Get assessment details for passing score check
      const assessment = await AssessmentRepository.getWithScenariosAndHotspots(existingResult.assessmentId);
      
      if (!assessment) {
        return NextResponse.json(
          { error: "Assessment not found" },
          { status: 404 }
        );
      }
      
      // Use the data sent from frontend (raw score points)
      const rawScore = body.score || 0;
      
      // Calculate the maximum possible score for this assessment
      const maxScore = assessment.scenarios.reduce((total, scenario) => {
        return total + scenario.hotspots.reduce((sum, hotspot) => sum + (hotspot.points || 0), 0);
      }, 0);
      
      // Calculate the percentage score (rawScore / maxScore * 100)
      const percentageScore = maxScore > 0 ? (rawScore / maxScore) * 100 : 0;
      
      // Compare percentage score against passing score percentage (e.g., 80%)
      const passed = percentageScore >= assessment.passingScore;
      
      // Update the body to store the percentage score for database storage
      body.score = Math.round(percentageScore);
      
      // Set completion time if not provided
      if (!body.completedAt) {
        body.completedAt = new Date();
      }
      
      // Calculate duration if not provided
      if (!body.completedDuration) {
        const startedAt = new Date(existingResult.createdAt);
        const completedAt = body.completedAt instanceof Date ? body.completedAt : new Date(body.completedAt);
        body.completedDuration = Math.round((completedAt.getTime() - startedAt.getTime()) / 1000);
      }
      
      // Set final status based on passing score
      body.status = passed ? 'completed' : 'failed';
    }
    
    // Update result
    const updatedResult = await AssessmentResultRepository.update(resultId, body);
    
    return NextResponse.json(updatedResult);
    
  } catch (error) {
    console.error('Error updating assessment result:', error);
    return NextResponse.json(
      { error: "An error occurred while updating the assessment result" },
      { status: 500 }
    );
  }
}

// Import for the query function
import { query } from "@/lib/db";
