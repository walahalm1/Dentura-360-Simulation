import { NextResponse } from "next/server";
import { ScenarioRepository } from "@/lib/repositories";

// GET /api/scenarios/[id] - Get a specific scenario
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: scenarioId } = await params;
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Check if detailed view with hotspots is requested
    const url = new URL(request.url);
    const includeHotspots = url.searchParams.get('includeHotspots') === 'true';
    
    let scenario;
    
    if (includeHotspots) {
      scenario = await ScenarioRepository.getWithHotspots(scenarioId);
    } else {
      scenario = await ScenarioRepository.findById(scenarioId);
    }
    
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
    
    return NextResponse.json(scenario);
    
  } catch (error) {
    console.error('Error getting scenario:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving the scenario" },
      { status: 500 }
    );
  }
}

// PUT /api/scenarios/[id] - Update a scenario
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: scenarioId } = await params;
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Get existing scenario
    const existingScenario = await ScenarioRepository.findById(scenarioId);
    
    if (!existingScenario) {
      return NextResponse.json(
        { error: "Scenario not found" },
        { status: 404 }
      );
    }
    
    // Check permissions
    // Only creator, admins, or instructors can update
    if (
      userRole !== 'admin' && 
      userRole !== 'instructor' && 
      existingScenario.createdBy !== userId
    ) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    
    // Update scenario
    const updatedScenario = await ScenarioRepository.update(scenarioId, body);
    
    return NextResponse.json(updatedScenario);
    
  } catch (error) {
    console.error('Error updating scenario:', error);
    return NextResponse.json(
      { error: "An error occurred while updating the scenario" },
      { status: 500 }
    );
  }
}

// DELETE /api/scenarios/[id] - Delete a scenario
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: scenarioId } = await params;
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Get existing scenario
    const existingScenario = await ScenarioRepository.findById(scenarioId);
    
    if (!existingScenario) {
      return NextResponse.json(
        { error: "Scenario not found" },
        { status: 404 }
      );
    }
    
    // Check permissions
    // Only creator, admins, or instructors can delete
    if (
      userRole !== 'admin' && 
      userRole !== 'instructor' && 
      existingScenario.createdBy !== userId
    ) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Delete scenario
    await ScenarioRepository.delete(scenarioId);
    
    return NextResponse.json(
      { message: "Scenario deleted successfully" }
    );
    
  } catch (error) {
    console.error('Error deleting scenario:', error);
    return NextResponse.json(
      { error: "An error occurred while deleting the scenario" },
      { status: 500 }
    );
  }
}
