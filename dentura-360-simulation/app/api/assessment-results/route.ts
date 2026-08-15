import { NextResponse } from "next/server";
import { AssessmentResultRepository, AssessmentRepository } from "@/lib/repositories";

// GET /api/assessment-results - Get all assessment results for a student or by assessment
export async function GET(request: Request) {
  try {
    const userRole = request.headers.get('x-user-role') as 'student' | 'instructor' | 'admin' | null;
    const userId = request.headers.get('x-user-id');
    
    // Parse query parameters
    const url = new URL(request.url);
    const assessmentId = url.searchParams.get('assessmentId');
    const studentId = url.searchParams.get('studentId') || userId;
    
    // Students can only see their own results
    if (userRole === 'student' && studentId !== userId) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    let results;
    
    // If assessmentId is provided, get results for that assessment
    if (assessmentId) {
      // Instructors can see results for their assessments
      if (userRole === 'instructor') {
        // Check if instructor created the assessment
        const assessment = await AssessmentRepository.findById(assessmentId);
        
        if (!assessment || (assessment.createdBy !== userId && userRole !== 'admin')) {
          return NextResponse.json(
            { error: "Insufficient permissions" },
            { status: 403 }
          );
        }
      }
      
      // Get results for assessment (admin, instructor) or student's results for assessment (student)
      const sqlQuery = `
        SELECT 
          ar.id,
          ar.assessment_id AS "assessmentId",
          ar.student_id AS "studentId",
          ar.score,
          ar.status,
          ar.completed_at AS "completedAt",
          ar.completed_duration AS "completedDuration",
          ar.questions_correct AS "questionsCorrect",
          ar.questions_incorrect AS "questionsIncorrect",
          ar.items_found AS "itemsFound",
          ar.total_items AS "totalItems",
          ar.attempts,
          ar.feedback,
          ar.review,
          ar.created_at AS "createdAt",
          u.first_name AS "studentFirstName",
          u.last_name AS "studentLastName",
          a.title AS "assessmentTitle"
        FROM assessment_results ar
        JOIN users u ON ar.student_id = u.id
        JOIN assessments a ON ar.assessment_id = a.id
        WHERE ar.assessment_id = $1 ${userRole === 'student' ? 'AND ar.student_id = $2' : ''}
        ORDER BY ar.created_at DESC
      `;
      
      const params = userRole === 'student' ? [assessmentId, studentId] : [assessmentId];
      
      const result = await query(sqlQuery, params);
      results = result.rows;
    } else if (studentId) {
      // Get results for student
      results = await AssessmentResultRepository.findByStudent(studentId);
    } else {
      // No filters provided
      return NextResponse.json(
        { error: "Either assessmentId or studentId must be provided" },
        { status: 400 }
      );
    }
    
    return NextResponse.json(results);
    
  } catch (error) {
    console.error('Error getting assessment results:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving assessment results" },
      { status: 500 }
    );
  }
}

// POST /api/assessment-results - Create a new assessment result
export async function POST(request: Request) {
  try {
    const userId = request.headers.get('x-user-id');
    
    // Parse request body
    const body = await request.json();
    
    // Validate required fields
    const { 
      assessmentId,
      status,
      score = 0,
      questionsCorrect = 0,
      questionsIncorrect = 0,
      itemsFound = 0,
      totalItems = 0,
      completedAt,
      completedDuration = 0
    } = body;
    
    if (!assessmentId || !status) {
      return NextResponse.json(
        { error: "Required fields missing" },
        { status: 400 }
      );
    }
    
    // Check if assessment exists
    const assessment = await AssessmentRepository.findById(assessmentId);
    
    if (!assessment) {
      return NextResponse.json(
        { error: "Assessment not found" },
        { status: 404 }
      );
    }
    
    // Check if assessment is published
    if (assessment.status !== 'published') {
      return NextResponse.json(
        { error: "Assessment is not available" },
        { status: 400 }
      );
    }
    
    // Check if student already has a result for this assessment
    const existingResult = await AssessmentResultRepository.findByStudentAndAssessment(
      userId!,
      assessmentId
    );
    
    if (existingResult) {
      // If student has reached max attempts, don't allow new attempt
      if (existingResult.attempts >= assessment.maxAttempts) {
        return NextResponse.json(
          { error: "Maximum attempts reached for this assessment" },
          { status: 400 }
        );
      }
      
      // If there's an in_progress attempt, use that instead of creating a new one
      if (existingResult.status === 'in_progress') {
        return NextResponse.json(existingResult);
      }
      
      // Otherwise, create a new attempt
      const newAttempts = existingResult.attempts + 1;
      
      // Create a new assessment result
      const result = await AssessmentResultRepository.create({
        assessmentId,
        studentId: userId!,
        status,
        score,
        questionsCorrect,
        questionsIncorrect,
        itemsFound,
        totalItems,
        completedAt: completedAt ? new Date(completedAt) : undefined,
        completedDuration,
        attempts: newAttempts
      });
      
      return NextResponse.json(result, { status: 201 });
    }
    
    // Create a new assessment result
    const result = await AssessmentResultRepository.create({
      assessmentId,
      studentId: userId!,
      status,
      score,
      questionsCorrect,
      questionsIncorrect,
      itemsFound,
      totalItems,
      completedAt: completedAt ? new Date(completedAt) : undefined,
      completedDuration,
      attempts: 1
    });
    
    return NextResponse.json(result, { status: 201 });
    
  } catch (error) {
    console.error('Error creating assessment result:', error);
    return NextResponse.json(
      { error: "An error occurred while creating the assessment result" },
      { status: 500 }
    );
  }
}

// Import needed for the query function
import { query } from "@/lib/db";
