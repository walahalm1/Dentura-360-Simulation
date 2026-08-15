import { NextResponse } from "next/server";
import { AssessmentRepository, ScenarioRepository } from "@/lib/repositories";

// GET /api/assessments - Get all assessments
export async function GET(request: Request) {
  try {
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Parse query parameters
    const url = new URL(request.url);
    const status = url.searchParams.get('status') as 'draft' | 'published' | 'archived' | null;
    const difficulty = url.searchParams.get('difficulty') as 'easy' | 'medium' | 'hard' | null;
    const statusFilter = status === null ? undefined : status;
    const difficultyFilter = difficulty === null ? undefined : difficulty;

    let createdBy: string | undefined;
    
    // If not admin or instructor, only return assessments created by the user
    if (userRole == 'admin' || userRole == 'instructor') {
      createdBy = userId || undefined;
    } else if (url.searchParams.get('createdBy')) {
      createdBy = url.searchParams.get('createdBy') || undefined;
    }
    

    // Get assessments with filters
    const assessments = await AssessmentRepository.findAll({
      status: statusFilter,
      difficulty: difficultyFilter,
      createdBy: createdBy || undefined
    });
    
    return NextResponse.json(assessments);
    
  } catch (error) {
    console.error('Error getting assessments:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving assessments" },
      { status: 500 }
    );
  }
}

// POST /api/assessments - Create a new assessment
export async function POST(request: Request) {
  try {
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    console.log("Creating assessment",userId,userRole);
    
    // Only instructors and admins can create assessments
    if (userRole !== 'admin' && userRole !== 'instructor') {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    
    // Validate required fields
    const { 
      title, 
      difficulty, 
      maxAttempts, 
      passingScore, 
      showResults, 
      allowReview,
      status,
      type
    } = body;
    
    if (!title || !difficulty || !maxAttempts || !passingScore || !showResults || !status || !type) {
      return NextResponse.json(
        { error: "Required fields missing" },
        { status: 400 }
      );
    }
    
    // Create assessment with scenarios and hotspots
    const assessment = await AssessmentRepository.createWithScenarios({
      ...body,
      createdBy: userId,
      // Default values for adaptive settings if not provided
      adaptiveEnabled: body.adaptiveEnabled || false,
      adaptiveDifficultyAdjustment: body.adaptiveDifficultyAdjustment || false,
      adaptivePersonalizedFeedback: body.adaptivePersonalizedFeedback || false,
      adaptiveSequencing: body.adaptiveSequencing || false,
      // Include scenarios if provided
      scenarios: body.scenarios || []
    });
    
    return NextResponse.json(assessment, { status: 201 });
    
  } catch (error) {
    console.error('Error creating assessment:', error);
    return NextResponse.json(
      { error: "An error occurred while creating the assessment" },
      { status: 500 }
    );
  }
}
