import { NextResponse } from "next/server";
import { ScenarioRepository } from "@/lib/repositories";
import { query } from "@/lib/db";

// GET /api/scenarios/[id]/hotspots - Get all hotspots for a scenario
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: scenarioId } = await params;
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Get scenario
    const scenario = await ScenarioRepository.findById(scenarioId);
    
    if (!scenario) {
      return NextResponse.json(
        { error: "Scenario not found" },
        { status: 404 }
      );
    }
    
    // Check if user has access to this scenario
    // Admins and instructors can access any scenario
    // Students can only access published scenarios
    if (userRole === 'student' && !scenario.isPublished) {
      return NextResponse.json(
        { error: "Scenario not available" },
        { status: 403 }
      );
    }
    
    // For non-admins/instructors, only allow access to their own scenarios if not published
    if (
      userRole !== 'admin' && 
      userRole !== 'instructor' && 
      !scenario.isPublished && 
      scenario.createdBy !== userId
    ) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Get hotspots
    const result = await query(`
      SELECT 
        h.id,
        h.scenario_id AS "scenarioId",
        h.title,
        h.content,
        h.type,
        h.yaw,
        h.pitch,
        h.points,
        h.question_id AS "questionId",
        h.picture_url AS "pictureUrl"
      FROM hotspots h
      WHERE h.scenario_id = $1
    `, [scenarioId]);
    
    // Get choices for choice hotspots
    const hotspots = result.rows;
    const choiceHotspotIds = hotspots
      .filter(h => h.type === 'choice')
      .map(h => h.id);
    
    if (choiceHotspotIds.length > 0) {
      const choicesResult = await query(`
        SELECT 
          id,
          hotspot_id AS "hotspotId",
          text,
          is_correct AS "isCorrect",
          explanation
        FROM hotspot_choices
        WHERE hotspot_id = ANY($1)
      `, [choiceHotspotIds]);
      
      // Group choices by hotspot ID
      const choicesByHotspotId = choicesResult.rows.reduce((acc, choice) => {
        if (!acc[choice.hotspotId]) acc[choice.hotspotId] = [];
        acc[choice.hotspotId].push(choice);
        return acc;
      }, {} as Record<string, any[]>);
      
      // Add choices to hotspots
      hotspots.forEach((hotspot: any) => {
        if (hotspot.type === 'choice' && choicesByHotspotId[hotspot.id]) {
          hotspot.choices = choicesByHotspotId[hotspot.id].map((choice: any) => ({
            ...choice,
            correct: choice.isCorrect
          }));
        }
      });
    }
    
    // Return hotspots with proper position structure
    const hotspotsWithPosition = hotspots.map(hotspot => ({
      ...hotspot,
      position: {
        yaw: hotspot.yaw,
        pitch: hotspot.pitch
      }
    }));
    
    return NextResponse.json(hotspotsWithPosition);
    
  } catch (error) {
    console.error('Error getting hotspots:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving hotspots" },
      { status: 500 }
    );
  }
}

// POST /api/scenarios/[id]/hotspots - Create a new hotspot
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: scenarioId } = await params;
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Get scenario
    const scenario = await ScenarioRepository.findById(scenarioId);
    
    if (!scenario) {
      return NextResponse.json(
        { error: "Scenario not found" },
        { status: 404 }
      );
    }
    
    // Check permissions
    // Only creator, admins, or instructors can add hotspots
    if (
      userRole !== 'admin' && 
      userRole !== 'instructor' && 
      scenario.createdBy !== userId
    ) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    
    // Validate required fields
    const { title, type, position } = body;
    
    if (!title || !type || !position || position.yaw === undefined || position.pitch === undefined) {
      return NextResponse.json(
        { error: "Required fields missing" },
        { status: 400 }
      );
    }
    
    // Create hotspot
    const hotspot = await ScenarioRepository.createHotspot({
      ...body,
      scenarioId,
      position: position
    });
    
    // If it's a choice hotspot, create the choices
    if (type === 'choice' && body.choices && Array.isArray(body.choices)) {
      await Promise.all(body.choices.map(async (choice: any) => {
        await query(`
          INSERT INTO hotspot_choices (
            hotspot_id,
            text,
            is_correct,
            explanation
          ) VALUES ($1, $2, $3, $4)`,
          [hotspot.id, choice.text, choice.correct || choice.isCorrect, choice.explanation]
        );
      }));
      
      // Get the created choices
      const choicesResult = await query(`
        SELECT 
          id,
          hotspot_id AS "hotspotId",
          text,
          is_correct AS "isCorrect",
          explanation
        FROM hotspot_choices
        WHERE hotspot_id = $1`,
        [hotspot.id]
      );
      
      (hotspot as any).choices = choicesResult.rows.map((choice: any) => ({
        ...choice,
        correct: choice.isCorrect
      }));
    }
    
    // Return hotspot with proper position structure
    const hotspotWithPosition = {
      ...hotspot,
      position: {
        yaw: hotspot.yaw,
        pitch: hotspot.pitch
      }
    };
    
    return NextResponse.json(hotspotWithPosition, { status: 201 });
    
  } catch (error) {
    console.error('Error creating hotspot:', error);
    return NextResponse.json(
      { error: "An error occurred while creating the hotspot" },
      { status: 500 }
    );
  }
}
