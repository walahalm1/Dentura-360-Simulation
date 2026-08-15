import { NextResponse } from "next/server";
import { RatingRepository, AssessmentResultRepository } from "@/lib/repositories";

// GET /api/assessment-ratings - Get ratings for an assessment or assessment result
export async function GET(request: Request) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');
    
    const url = new URL(request.url);
    const assessmentId = url.searchParams.get('assessmentId');
    const assessmentResultId = url.searchParams.get('assessmentResultId');
    
    if (assessmentResultId && userId) {
      // Get rating for a specific assessment result by the current user
      const rating = await RatingRepository.findByResultAndStudent(assessmentResultId, userId);
      return NextResponse.json(rating || null);
    } else if (assessmentId) {
      // Get all ratings for an assessment (only for instructors/admins)
      if (userRole !== 'instructor' && userRole !== 'admin') {
        return NextResponse.json(
          { error: "Insufficient permissions" },
          { status: 403 }
        );
      }
      
      const ratings = await RatingRepository.findByAssessment(assessmentId);
      return NextResponse.json(ratings);
    } else {
      return NextResponse.json(
        { error: "Either assessmentId or assessmentResultId must be provided" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error getting ratings:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving ratings" },
      { status: 500 }
    );
  }
}

// POST /api/assessment-ratings - Create or update a rating
export async function POST(request: Request) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');
    
    if (!userId || userRole !== 'student') {
      return NextResponse.json(
        { error: "Only students can submit ratings" },
        { status: 403 }
      );
    }
    
    const body = await request.json();
    const { assessmentResultId, rating, note } = body;
    
    if (!assessmentResultId || !rating) {
      return NextResponse.json(
        { error: "assessmentResultId and rating are required" },
        { status: 400 }
      );
    }
    
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }
    
    // Validate note length if provided
    if (note && note.length > 1000) {
      return NextResponse.json(
        { error: "Note must be 1000 characters or less" },
        { status: 400 }
      );
    }
    
    // Verify the assessment result belongs to the student
    const assessmentResult = await AssessmentResultRepository.findById(assessmentResultId);
    
    if (!assessmentResult) {
      return NextResponse.json(
        { error: "Assessment result not found" },
        { status: 404 }
      );
    }
    
    if (assessmentResult.studentId !== userId) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Verify the assessment is completed
    if (assessmentResult.status !== 'completed' && assessmentResult.status !== 'failed') {
      return NextResponse.json(
        { error: "Can only rate completed assessments" },
        { status: 400 }
      );
    }
    
    // Create or update the rating
    const savedRating = await RatingRepository.createOrUpdate({
      assessmentId: assessmentResult.assessmentId,
      assessmentResultId,
      studentId: userId,
      rating,
      note: note || null
    });
    
    return NextResponse.json(savedRating, { status: 201 });
    
  } catch (error) {
    console.error('Error creating/updating rating:', error);
    return NextResponse.json(
      { error: "An error occurred while saving the rating" },
      { status: 500 }
    );
  }
}

