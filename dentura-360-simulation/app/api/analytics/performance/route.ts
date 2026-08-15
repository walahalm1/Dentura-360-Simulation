import { NextResponse } from "next/server";
import { getDetailedPerformanceAnalytics } from "@/lib/analytics/performance";

// GET /api/analytics/performance - Get detailed performance analytics for a student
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
        { error: "Only students can access performance analytics" },
        { status: 403 }
      );
    }

    const performanceData = await getDetailedPerformanceAnalytics(userId);
    return NextResponse.json(performanceData);
  } catch (error) {
    console.error('Error getting performance analytics:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving performance analytics" },
      { status: 500 }
    );
  }
}
