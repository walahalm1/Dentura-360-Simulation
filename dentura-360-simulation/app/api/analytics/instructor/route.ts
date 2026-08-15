import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');
    
    // Check if user is instructor or admin
    if (userRole !== 'instructor' && userRole !== 'admin') {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    const url = new URL(request.url);
    const timeRange = url.searchParams.get('timeRange') || '30d';
    const assessmentId = url.searchParams.get('assessmentId');
    const studentId = url.searchParams.get('studentId');

    // Calculate date range
    const now = new Date();
    let startDate: Date;
    
    switch (timeRange) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '1y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

     // Get instructor's assessments
     const instructorAssessments = await query(`
       SELECT id, title, category, difficulty, created_at
       FROM assessments 
       WHERE created_by = $1::uuid AND status = 'published'
       ORDER BY created_at DESC
     `, [userId]);

    const assessmentIds = instructorAssessments.rows.map(a => a.id);

    if (assessmentIds.length === 0) {
      return NextResponse.json({
        overview: {
          totalStudents: 0,
          activeStudents: 0,
          totalAssessments: 0,
          completedAssessments: 0,
          averageClassScore: 0,
          totalTimeSpent: 0
        },
        studentPerformances: [],
        assessmentAnalytics: [],
        questionAnalytics: [],
        topPerformers: [],
        strugglingStudents: []
      });
    }

     // Build query conditions
     let whereConditions = ['ar.assessment_id = ANY($1::uuid[])', 'ar.created_at >= $2::timestamp'];
     let queryParams: any[] = [assessmentIds, startDate.toISOString()];

     if (assessmentId) {
       whereConditions.push('ar.assessment_id = $3::uuid');
       queryParams.push(assessmentId);
     }

     if (studentId) {
       whereConditions.push('ar.student_id = $' + (queryParams.length + 1) + '::uuid');
       queryParams.push(studentId);
     }

    const whereClause = whereConditions.join(' AND ');

     // Get comprehensive student performance data
     const studentPerformanceQuery = `
       SELECT 
         ar.id as result_id,
         ar.student_id,
         CONCAT(u.first_name, ' ', u.last_name) as student_name,
         u.email as student_email,
         ar.assessment_id,
         a.title as assessment_title,
         a.category as assessment_category,
         a.difficulty as assessment_difficulty,
         ar.score,
         -- Calculate max score from assessment scenarios
         (SELECT COALESCE(SUM(s.total_points), 0) 
          FROM assessment_scenarios ascen 
          JOIN scenarios s ON ascen.scenario_id = s.id 
          WHERE ascen.assessment_id = ar.assessment_id) as max_score,
         -- Use completed_duration from database (in seconds, convert to minutes)
         CASE 
           WHEN ar.completed_duration IS NOT NULL 
           THEN ROUND((ar.completed_duration::numeric / 60)::numeric, 2)
           ELSE 0 
         END as time_spent,
         ar.status,
         ar.completed_at,
         ar.created_at,
         ar.attempts,
         -- Calculate performance metrics
         -- Note: ar.score is already stored as a percentage (0-100), so use it directly
         CASE 
           WHEN ar.score IS NOT NULL 
           THEN ROUND(ar.score::numeric, 2)
           ELSE 0 
         END as percentage_score,
         -- Get question performance (using 'choice' type for questions)
         (SELECT COUNT(*) FROM student_responses sr 
          JOIN hotspots h ON sr.hotspot_id = h.id 
          WHERE sr.assessment_result_id = ar.id AND h.type = 'choice' AND sr.is_correct = true) as questions_correct,
         (SELECT COUNT(*) FROM student_responses sr 
          JOIN hotspots h ON sr.hotspot_id = h.id 
          WHERE sr.assessment_result_id = ar.id AND h.type = 'choice' AND sr.is_correct = false) as questions_incorrect,
         -- Get hotspot performance (using 'interaction' type for hotspots)
         (SELECT COUNT(*) FROM student_responses sr 
          JOIN hotspots h ON sr.hotspot_id = h.id 
          WHERE sr.assessment_result_id = ar.id AND h.type = 'interaction' AND sr.is_correct = true) as hotspots_found,
         (SELECT COUNT(*) FROM hotspots h 
          JOIN assessment_scenarios ascen ON h.scenario_id = ascen.scenario_id 
          WHERE ascen.assessment_id = ar.assessment_id AND h.type = 'interaction') as total_hotspots
       FROM assessment_results ar
       JOIN users u ON ar.student_id = u.id
       JOIN assessments a ON ar.assessment_id = a.id
       WHERE ${whereClause}
       ORDER BY ar.completed_at DESC NULLS LAST, ar.created_at DESC
     `;

    const studentPerformanceData = await query(studentPerformanceQuery, queryParams);

     // Get class overview metrics
     const overviewQuery = `
       SELECT 
         COUNT(DISTINCT ar.student_id) as total_students,
         COUNT(DISTINCT CASE WHEN ar.completed_at IS NOT NULL THEN ar.student_id END) as active_students,
         COUNT(DISTINCT ar.assessment_id) as total_assessments,
         COUNT(CASE WHEN ar.status = 'completed' THEN 1 END) as completed_assessments,
         AVG(CASE 
           WHEN ar.score IS NOT NULL 
           THEN ar.score::numeric
           ELSE NULL 
         END) as average_class_score,
         SUM(COALESCE(ar.completed_duration, 0))::numeric / 60.0 as total_time_spent
       FROM assessment_results ar
       WHERE ${whereClause}
     `;

    const overviewData = await query(overviewQuery, queryParams);

     // Get assessment analytics
     const assessmentAnalyticsQuery = `
       SELECT 
         a.id as assessment_id,
         a.title as assessment_title,
         a.category,
         a.difficulty,
         COUNT(DISTINCT ar.student_id) as total_students,
         COUNT(CASE WHEN ar.status = 'completed' THEN 1 END) as completed_students,
         AVG(CASE 
           WHEN ar.score IS NOT NULL 
           THEN ar.score::numeric
           ELSE NULL 
         END) as average_score,
         AVG(COALESCE(ar.completed_duration, 0))::numeric / 60.0 as average_time,
         ROUND(
           (COUNT(CASE WHEN ar.status = 'completed' THEN 1 END)::numeric / 
            NULLIF(COUNT(DISTINCT ar.student_id), 0)) * 100, 2
         ) as completion_rate
       FROM assessments a
       LEFT JOIN assessment_results ar ON a.id = ar.assessment_id
       WHERE a.created_by = $1::uuid AND a.status = 'published'
       ${assessmentId ? 'AND a.id = $2::uuid' : ''}
       GROUP BY a.id, a.title, a.category, a.difficulty
       ORDER BY a.created_at DESC
     `;

    const assessmentAnalyticsData = await query(assessmentAnalyticsQuery, 
      assessmentId ? [userId, assessmentId] : [userId]);

     // Get question analytics
     const questionAnalyticsQuery = `
       SELECT 
         h.id as hotspot_id,
         h.title as question_title,
         h.content as question_content,
         a.category as assessment_category,
         a.difficulty as assessment_difficulty,
         COUNT(sr.id) as total_attempts,
         COUNT(CASE WHEN sr.is_correct = true THEN 1 END) as correct_attempts,
         COUNT(CASE WHEN sr.is_correct = false THEN 1 END) as incorrect_attempts,
         AVG(sr.response_time) as average_time,
         ROUND(
           (COUNT(CASE WHEN sr.is_correct = true THEN 1 END)::numeric / 
            NULLIF(COUNT(sr.id), 0)) * 100, 2
         ) as success_rate
       FROM hotspots h
       JOIN assessment_scenarios ascen ON h.scenario_id = ascen.scenario_id
       JOIN assessments a ON ascen.assessment_id = a.id
       LEFT JOIN student_responses sr ON h.id = sr.hotspot_id
       WHERE a.created_by = $1::uuid AND h.type = 'choice'
       ${assessmentId ? 'AND a.id = $2::uuid' : ''}
       GROUP BY h.id, h.title, h.content, a.category, a.difficulty
       ORDER BY success_rate ASC
     `;

    const questionAnalyticsData = await query(questionAnalyticsQuery, 
      assessmentId ? [userId, assessmentId] : [userId]);

    // Format student performances
    const studentPerformances = studentPerformanceData.rows.map(row => ({
      resultId: row.result_id,
      studentId: row.student_id,
      studentName: row.student_name,
      studentEmail: row.student_email,
      assessmentId: row.assessment_id,
      assessmentTitle: row.assessment_title,
      assessmentCategory: row.assessment_category,
      assessmentDifficulty: row.assessment_difficulty,
      score: row.score,
      maxScore: row.max_score,
      percentageScore: row.percentage_score,
      timeSpent: row.time_spent,
      status: row.status,
      completedAt: row.completed_at,
      createdAt: row.created_at,
      attempts: row.attempts,
      questionsCorrect: row.questions_correct,
      questionsIncorrect: row.questions_incorrect,
      hotspotsFound: row.hotspots_found,
      totalHotspots: row.total_hotspots
    }));

    // Calculate top performers and struggling students from studentPerformances
    const studentStats = new Map<string, { studentId: string; studentName: string; completedScores: number[]; failedScores: number[]; totalCompleted: number; totalFailed: number }>();
    
    // Group by student and collect scores (both completed and failed)
    studentPerformances.forEach(performance => {
      // Handle percentageScore as string or number
      const percentageScoreValue = performance.percentageScore;
      if (percentageScoreValue !== null && percentageScoreValue !== undefined && percentageScoreValue !== '') {
        const existing = studentStats.get(performance.studentId);
        const percentageScore = typeof percentageScoreValue === 'string' 
          ? parseFloat(percentageScoreValue) 
          : Number(percentageScoreValue);
        
        // Skip if not a valid number
        if (isNaN(percentageScore)) {
          return;
        }
        
        if (performance.status === 'completed') {
          if (existing) {
            existing.completedScores.push(percentageScore);
            existing.totalCompleted++;
          } else {
            studentStats.set(performance.studentId, {
              studentId: performance.studentId,
              studentName: performance.studentName,
              completedScores: [percentageScore],
              failedScores: [],
              totalCompleted: 1,
              totalFailed: 0
            });
          }
        } else if (performance.status === 'failed') {
          if (existing) {
            existing.failedScores.push(percentageScore);
            existing.totalFailed++;
          } else {
            studentStats.set(performance.studentId, {
              studentId: performance.studentId,
              studentName: performance.studentName,
              completedScores: [],
              failedScores: [percentageScore],
              totalCompleted: 0,
              totalFailed: 1
            });
          }
        }
      }
    });

    // Calculate averages - use completed scores for average, but include failed in total count
    const studentAverages = Array.from(studentStats.values()).map(stat => {
      const allScores = [...stat.completedScores, ...stat.failedScores];
      const averageScore = allScores.length > 0 
        ? allScores.reduce((sum, score) => sum + score, 0) / allScores.length 
        : 0;
      const completedAverage = stat.completedScores.length > 0
        ? stat.completedScores.reduce((sum, score) => sum + score, 0) / stat.completedScores.length
        : 0;
      
      return {
        studentId: stat.studentId,
        studentName: stat.studentName,
        averageScore, // Average of all assessments (completed + failed)
        completedAverage, // Average of only completed assessments
        totalAssessments: stat.totalCompleted + stat.totalFailed,
        totalCompleted: stat.totalCompleted,
        totalFailed: stat.totalFailed
      };
    });

    // Top performers: students with at least 1 completed assessment and high average score
    // Prioritize students with multiple completed assessments, but include high-scoring single assessments
    const topPerformers = studentAverages
      .filter(s => s.totalCompleted >= 1 && s.completedAverage >= 70)
      .sort((a, b) => {
        // First sort by number of completed assessments (more is better)
        if (b.totalCompleted !== a.totalCompleted) {
          return b.totalCompleted - a.totalCompleted;
        }
        // Then by average score
        return b.completedAverage - a.completedAverage;
      })
      .slice(0, 5)
      .map(s => ({
        studentId: s.studentId,
        studentName: s.studentName,
        averageScore: s.completedAverage, // Use completed average for top performers
        totalAssessments: s.totalAssessments
      }));

    // Struggling students: students with average score below 70% (including failed assessments)
    // Include students with failed assessments or low completed scores
    const strugglingStudents = studentAverages
      .filter(s => {
        // Include if: average of all assessments < 70, OR has failed assessments, OR completed average < 70
        return s.averageScore < 70 || s.totalFailed > 0 || (s.totalCompleted > 0 && s.completedAverage < 70);
      })
      .sort((a, b) => {
        // Sort by average score (lowest first)
        if (a.averageScore !== b.averageScore) {
          return a.averageScore - b.averageScore;
        }
        // Then by number of failed assessments (more failed = more struggling)
        return b.totalFailed - a.totalFailed;
      })
      .slice(0, 10)
      .map(s => ({
        studentId: s.studentId,
        studentName: s.studentName,
        averageScore: s.averageScore, // Use overall average (includes failed) for struggling students
        totalAssessments: s.totalAssessments
      }));

    // Format the response
    const response = {
      overview: {
        totalStudents: parseInt(overviewData.rows[0]?.total_students || '0'),
        activeStudents: parseInt(overviewData.rows[0]?.active_students || '0'),
        totalAssessments: parseInt(overviewData.rows[0]?.total_assessments || '0'),
        completedAssessments: parseInt(overviewData.rows[0]?.completed_assessments || '0'),
        averageClassScore: parseFloat(overviewData.rows[0]?.average_class_score || '0'),
        totalTimeSpent: parseFloat(overviewData.rows[0]?.total_time_spent || '0')
      },
      studentPerformances,
      assessmentAnalytics: assessmentAnalyticsData.rows.map(row => ({
        assessmentId: row.assessment_id,
        assessmentTitle: row.assessment_title,
        category: row.category,
        difficulty: row.difficulty,
        totalStudents: parseInt(row.total_students || '0'),
        completedStudents: parseInt(row.completed_students || '0'),
        averageScore: parseFloat(row.average_score || '0'),
        averageTime: parseFloat(row.average_time || '0'),
        completionRate: parseFloat(row.completion_rate || '0')
      })),
      questionAnalytics: questionAnalyticsData.rows.map(row => ({
        questionId: row.hotspot_id,
        questionTitle: row.question_title,
        questionContent: row.question_content,
        category: row.assessment_category,
        difficulty: row.assessment_difficulty,
        totalAttempts: parseInt(row.total_attempts || '0'),
        correctAttempts: parseInt(row.correct_attempts || '0'),
        incorrectAttempts: parseInt(row.incorrect_attempts || '0'),
        averageTime: parseFloat(row.average_time || '0'),
        successRate: parseFloat(row.success_rate || '0')
      })),
      topPerformers,
      strugglingStudents
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error getting instructor analytics:', error);
    return NextResponse.json(
      { error: "An error occurred while retrieving analytics data" },
      { status: 500 }
    );
  }
}
