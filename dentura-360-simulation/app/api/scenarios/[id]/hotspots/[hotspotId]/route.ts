import { NextResponse } from "next/server";
import { ScenarioRepository } from "@/lib/repositories";
import { query } from "@/lib/db";

// PUT /api/scenarios/[id]/hotspots/[hotspotId] - Update a hotspot
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; hotspotId: string }> }
) {
  try {
    const { id: scenarioId, hotspotId } = await params;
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
    
    // Prepare update data with proper position handling
    const updateData = {
      ...body,
      // Handle position structure
      yaw: body.position?.yaw || body.yaw,
      pitch: body.position?.pitch || body.pitch
    };
    
    // Remove position object if it exists since we're extracting yaw/pitch
    if (updateData.position) {
      delete updateData.position;
    }
    
    // Update hotspot
    const updatedHotspot = await ScenarioRepository.updateHotspot(hotspotId, updateData);
    
    if (!updatedHotspot) {
      return NextResponse.json(
        { error: "Hotspot not found" },
        { status: 404 }
      );
    }
    
    // If it's a choice hotspot and choices are provided, update them
    if (body.type === 'choice' && body.choices && Array.isArray(body.choices)) {
      // Delete existing choices
      await query('DELETE FROM hotspot_choices WHERE hotspot_id = $1', [hotspotId]);
      
      // Create new choices
      await Promise.all(body.choices.map(async (choice: any) => {
        await query(`
          INSERT INTO hotspot_choices (
            hotspot_id,
            text,
            is_correct,
            explanation
          ) VALUES ($1, $2, $3, $4)`,
          [hotspotId, choice.text, choice.correct || choice.isCorrect, choice.explanation]
        );
      }));
      
      // Get the updated choices
      const choicesResult = await query(`
        SELECT 
          id,
          hotspot_id AS "hotspotId",
          text,
          is_correct AS "isCorrect",
          explanation
        FROM hotspot_choices
        WHERE hotspot_id = $1`,
        [hotspotId]
      );
      
      (updatedHotspot as any).choices = choicesResult.rows.map((choice: any) => ({
        ...choice,
        correct: choice.isCorrect
      }));
    }
    
    // Return hotspot with proper position structure
    const hotspotWithPosition = {
      ...updatedHotspot,
      position: {
        yaw: updatedHotspot.yaw,
        pitch: updatedHotspot.pitch
      }
    };
    
    return NextResponse.json(hotspotWithPosition);
    
  } catch (error) {
    console.error('Error updating hotspot:', error);
    return NextResponse.json(
      { error: "An error occurred while updating the hotspot" },
      { status: 500 }
    );
  }
}

// DELETE /api/scenarios/[id]/hotspots/[hotspotId] - Delete a hotspot
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; hotspotId: string }> }
) {
  try {
    const { id: scenarioId, hotspotId } = await params;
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
    
    // Delete hotspot
    const success = await ScenarioRepository.deleteHotspot(hotspotId);
    
    if (!success) {
      return NextResponse.json(
        { error: "Hotspot not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true });
    
  } catch (error) {
    console.error('Error deleting hotspot:', error);
    return NextResponse.json(
      { error: "An error occurred while deleting the hotspot" },
      { status: 500 }
    );
  }
}
