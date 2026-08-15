import { NextResponse } from "next/server";
import { ScenarioRepository } from "@/lib/repositories";

// GET /api/scenarios - Get all scenarios
export async function GET(request: Request) {
  try {
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Parse query parameters
    const url = new URL(request.url);
    const isPublished = url.searchParams.get('isPublished') === 'true' ? true :
                      url.searchParams.get('isPublished') === 'false' ? false :
                      undefined;
    const difficulty = url.searchParams.get('difficulty') as 'easy' | 'medium' | 'hard' | null;
    const difficultyFilter = difficulty === null ? undefined : difficulty;
    const includeHotspots = url.searchParams.get('includeHotspots') === 'true' ? true :
                      url.searchParams.get('includeHotspots') === 'false' ? false :
                      undefined;
    let createdBy: string | undefined;
    
    // If student role, only return published scenarios
    if (userRole === 'student') {
      // Students can only see published scenarios
      const scenarios = await ScenarioRepository.findAll({ isPublished: true });
      return NextResponse.json(scenarios);
    }
    
    // Check for createdBy filter
    if (url.searchParams.get('createdBy')) {
      createdBy = url.searchParams.get('createdBy') || undefined;
    }
    // console.log("includeHotspots in the route", includeHotspots,isPublished,difficultyFilter,createdBy);
    // Get scenarios with filters
    let scenarios;
    if (includeHotspots) {
      scenarios = await ScenarioRepository.findAllWithHotspots({
        isPublished,
        difficulty: difficultyFilter,
        createdBy
      });
    } else {
      // console.log("includeHotspots is false",isPublished,difficultyFilter,createdBy);
      scenarios = await ScenarioRepository.findAll({
        isPublished,
        difficulty: difficultyFilter,
        createdBy
      });
    }

    
    return NextResponse.json(scenarios);
    
  } catch (error) {
    console.error('Error getting scenarios:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving scenarios" },
      { status: 500 }
    );
  }
}

// POST /api/scenarios - Create a new scenario
export async function POST(request: Request) {
  try {
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Only instructors and admins can create scenarios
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
      type,
      totalPoints,
      mediaUrl
    } = body;
    
    if (!title || !difficulty || !type || !mediaUrl) {
      return NextResponse.json(
        { error: "Required fields missing" },
        { status: 400 }
      );
    }
    
    // Create scenario
    const scenario = await ScenarioRepository.create({
      ...body,
      createdBy: userId,
      isPublished: body.isPublished || false,
      totalPoints: totalPoints || 0,
      tags: body.tags || []
    });
    
    return NextResponse.json(scenario, { status: 201 });
    
  } catch (error) {
    console.error('Error creating scenario:', error);
    return NextResponse.json(
      { error: "An error occurred while creating the scenario" },
      { status: 500 }
    );
  }
}
