import { NextResponse } from "next/server";
import { RatingRepository } from "@/lib/repositories";

// GET /api/assessment-ratings/[assessmentId]/stats - Get rating statistics for an assessment
export async function GET(
  request: Request,
  { params }: { params: Promise<{ assessmentId: string }> }
) {
  try {
    const { assessmentId } = await params;
    const userRole = request.headers.get('x-user-role');
    
    // Only instructors and admins can view rating statistics
    if (userRole !== 'instructor' && userRole !== 'admin') {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    const [averageRating, ratingCount] = await Promise.all([
      RatingRepository.getAverageRating(assessmentId),
      RatingRepository.getRatingCount(assessmentId)
    ]);
    
    return NextResponse.json({
      assessmentId,
      averageRating,
      ratingCount,
      hasRatings: ratingCount > 0
    });
    
  } catch (error) {
    console.error('Error getting rating statistics:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving rating statistics" },
      { status: 500 }
    );
  }
}

