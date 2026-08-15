import { NextResponse } from "next/server";
import { AssessmentResultRepository } from "@/lib/repositories";
import { query } from "@/lib/db";
import { calculateHotspotScore } from "@/lib/scoring-utils";

// GET /api/assessment-results/[id]/responses - Get responses for an assessment result
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: resultId } = await params;
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    // Get assessment result
    const result = await AssessmentResultRepository.findById(resultId);
    
    if (!result) {
      return NextResponse.json(
        { error: "Assessment result not found" },
        { status: 404 }
      );
    }
    
    // Check permissions
    if (userRole === 'student' && result.studentId !== userId) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    if (userRole === 'instructor') {
      // Check if instructor created the assessment
      const assessment = await query(
        'SELECT created_by FROM assessments WHERE id = $1',
        [result.assessmentId]
      );
      
      if (!assessment.rows.length || assessment.rows[0].created_by !== userId) {
        return NextResponse.json(
          { error: "Insufficient permissions" },
          { status: 403 }
        );
      }
    }
    
    // Get responses
    const responses = await AssessmentResultRepository.getStudentResponses(resultId);
    
    return NextResponse.json(responses);
    
  } catch (error) {
    console.error('Error getting student responses:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving student responses" },
      { status: 500 }
    );
  }
}

// POST /api/assessment-results/[id]/responses - Add a response to an assessment result
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: resultId } = await params;
    const userId = request.headers.get('x-user-id');
    
    // Get assessment result
    const result = await AssessmentResultRepository.findById(resultId);
    
    if (!result) {
      return NextResponse.json(
        { error: "Assessment result not found" },
        { status: 404 }
      );
    }
    
    // Check permissions - only the student who took the assessment can add responses
    if (result.studentId !== userId) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }
    
    // Check if assessment is in progress
    // if (result.status !== 'in_progress') {
    //   return NextResponse.json(
    //     { error: "Cannot add responses to a completed assessment" },
    //     { status: 400 }
    //   );
    // }
    
    // Parse request body
    const body = await request.json();
    
    // Validate required fields
    const { hotspotId, choiceId } = body;
    
    if (!hotspotId) {
      return NextResponse.json(
        { error: "Hotspot ID is required" },
        { status: 400 }
      );
    }
    
    // Get hotspot details with choices
    const hotspotResult = await query(
      `SELECT 
        h.id, 
        h.type, 
        h.points,
        h.title,
        h.content,
        h.yaw,
        h.pitch,
        h.scenario_id as "scenarioId"
      FROM hotspots h
      WHERE h.id = $1`,
      [hotspotId]
    );
    
    if (!hotspotResult.rows.length) {
      return NextResponse.json(
        { error: "Hotspot not found" },
        { status: 404 }
      );
    }
    
    const hotspot = hotspotResult.rows[0];
    
    // Get hotspot choices if it's a choice hotspot
    let choices = [];
    if (hotspot.type === 'choice') {
      const choicesResult = await query(
        `SELECT 
          id,
          text,
          is_correct as "isCorrect",
          explanation
        FROM hotspot_choices 
        WHERE hotspot_id = $1`,
        [hotspotId]
      );
      choices = choicesResult.rows.map(choice => ({
        ...choice,
        correct: choice.isCorrect
      }));
    }
    
    // Check if the student already responded to this hotspot
    const existingResponse = await query(
      'SELECT id FROM student_responses WHERE assessment_result_id = $1 AND hotspot_id = $2',
      [resultId, hotspotId]
    );
    
    if (existingResponse.rows.length) {
      return NextResponse.json(
        { error: "Response already exists for this hotspot" },
        { status: 400 }
      );
    }
    
    // Use consistent scoring logic
    const hotspotWithChoices = {
      ...hotspot,
      choices: choices,
      position: {
        yaw: hotspot.yaw,
        pitch: hotspot.pitch
      }
    };
    
    const hotspotScore = calculateHotspotScore(
      hotspotWithChoices,
      choiceId,
      true // isFound
    );
    
    // Validate choice for choice hotspots
    if (hotspot.type === 'choice') {
      if (!choiceId) {
        return NextResponse.json(
          { error: "Choice ID is required for choice hotspots" },
          { status: 400 }
        );
      }
      
      // Check if choice belongs to the hotspot
      const choiceExists = choices.some(choice => choice.id === choiceId);
      if (!choiceExists) {
        return NextResponse.json(
          { error: "Choice not found or does not belong to the hotspot" },
          { status: 404 }
        );
      }
    }
    
    // Add response
    const response = await AssessmentResultRepository.addStudentResponse({
      assessmentResultId: resultId,
      hotspotId,
      choiceId: choiceId || undefined,
      isCorrect: hotspotScore.isCorrect,
      responseTime: body.responseTime,
      pointsEarned: hotspotScore.points
    });
    
    return NextResponse.json(response, { status: 201 });
    
  } catch (error) {
    console.error('Error adding student response:', error);
    return NextResponse.json(
      { error: "An error occurred while adding the student response" },
      { status: 500 }
    );
  }
}
