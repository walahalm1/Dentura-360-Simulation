import { NextResponse } from "next/server";
import { AssessmentRepository } from "@/lib/repositories";

// GET /api/assessments/[id] - Get a specific assessment
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: assessmentId } = await params;
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Get assessment
    const assessment = await AssessmentRepository.findById(assessmentId);
    
    if (!assessment) {
      return NextResponse.json(
        { error: "Assessment not found" },
        { status: 404 }
      );
    }
    
    // Check if user has access to this assessment
    // Admins and instructors can access any assessment
    // Students can only access published assessments
    if (userRole === 'student' && assessment.status !== 'published') {
      return NextResponse.json(
        { error: "Assessment not available" },
        { status: 403 }
      );
    }
    
    // For non-admins/instructors, only allow access to their own assessments if not published
    if (
      userRole !== 'admin' && 
      userRole !== 'instructor' && 
      assessment.status !== 'published' && 
      assessment.createdBy !== userId
    ) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Check if detailed view with scenarios is requested
    const url = new URL(request.url);
    const includeScenarios = url.searchParams.get('includeScenarios') === 'true';
    const includeHotspots = url.searchParams.get('includeHotspots') === 'true';
    
    if (includeScenarios && includeHotspots) {
      const assessmentWithScenariosAndHotspots = await AssessmentRepository.getWithScenariosAndHotspots(assessmentId);
      return NextResponse.json(assessmentWithScenariosAndHotspots);
    } else if (includeScenarios) {
      const assessmentWithScenarios = await AssessmentRepository.getWithScenarios(assessmentId);
      return NextResponse.json(assessmentWithScenarios);
    }
    
    return NextResponse.json(assessment);
    
  } catch (error) {
    console.error('Error getting assessment:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving the assessment" },
      { status: 500 }
    );
  }
}

// PUT /api/assessments/[id] - Update an assessment
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: assessmentId } = await params;
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Get existing assessment
    const existingAssessment = await AssessmentRepository.findById(assessmentId);
    
    if (!existingAssessment) {
      return NextResponse.json(
        { error: "Assessment not found" },
        { status: 404 }
      );
    }
    
    // Check permissions
    // Only creator, admins, or instructors can update
    if (
      userRole !== 'admin' && 
      userRole !== 'instructor' && 
      existingAssessment.createdBy !== userId
    ) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    
    // Update assessment
    const updatedAssessment = await AssessmentRepository.update(assessmentId, body);
    
    return NextResponse.json(updatedAssessment);
    
  } catch (error) {
    console.error('Error updating assessment:', error);
    return NextResponse.json(
      { error: "An error occurred while updating the assessment" },
      { status: 500 }
    );
  }
}

// DELETE /api/assessments/[id] - Delete an assessment
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: assessmentId } = await params;
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Get existing assessment
    const existingAssessment = await AssessmentRepository.findById(assessmentId);
    
    if (!existingAssessment) {
      return NextResponse.json(
        { error: "Assessment not found" },
        { status: 404 }
      );
    }
    
    // Check permissions
    // Only creator, admins, or instructors can delete
    if (
      userRole !== 'admin' && 
      userRole !== 'instructor' && 
      existingAssessment.createdBy !== userId
    ) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Delete assessment
    await AssessmentRepository.delete(assessmentId);
    
    return NextResponse.json(
      { message: "Assessment deleted successfully" }
    );
    
  } catch (error) {
    console.error('Error deleting assessment:', error);
    return NextResponse.json(
      { error: "An error occurred while deleting the assessment" },
      { status: 500 }
    );
  }
}
