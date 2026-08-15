import { Pool } from 'pg';
import { hash } from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// Database connection configuration
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'dentura_360',
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

// Sample data - Users
const users = {
  admin: {
    email: 'admin@dentura360.com',
    password: 'Admin123!',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin'
  },
  instructors: [
    {
      email: 'dr.johnson@dentura360.com',
      password: 'Instructor1!',
      firstName: 'Robert',
      lastName: 'Johnson',
      role: 'instructor'
    },
    {
      email: 'dr.patel@dentura360.com',
      password: 'Instructor2!',
      firstName: 'Priya',
      lastName: 'Patel',
      role: 'instructor'
    }
  ],
  students: [
    {
      email: 'student1@dentura360.com',
      password: 'Student1!',
      firstName: 'John',
      lastName: 'Smith',
      role: 'student'
    },
    {
      email: 'student2@dentura360.com',
      password: 'Student2!',
      firstName: 'Maria',
      lastName: 'Garcia',
      role: 'student'
    },
    {
      email: 'student3@dentura360.com',
      password: 'Student3!',
      firstName: 'Wei',
      lastName: 'Chen',
      role: 'student'
    },
    {
      email: 'student4@dentura360.com',
      password: 'Student4!',
      firstName: 'Amara',
      lastName: 'Okafor',
      role: 'student'
    }
  ]
};

// Sample scenarios
const scenarios = [
  {
    title: 'Initial Patient Assessment',
    description: 'Learn to conduct an initial assessment of a dental patient, including taking history and performing basic examinations.',
    category: 'Patient Care',
    difficulty: 'easy',
    type: '360-image',
    estimatedDuration: 15,
    totalPoints: 50,
    tags: ['patient assessment', 'dental exam', 'beginner'],
    mediaUrl: '/360-assets/dental_exam_room_360.jpg',
    hotspots: [
      {
        title: 'Patient Records',
        content: 'Always review patient records before the examination. This gives you important context about their medical history.',
        type: 'info',
        yaw: 0.45,
        pitch: 0.2,
        points: 0
      },
      {
        title: 'Dental Chair Position',
        content: 'Ensure the dental chair is properly positioned for patient comfort and your access.',
        type: 'info',
        yaw: 0.1,
        pitch: -0.15,
        points: 0
      },
      {
        title: 'Initial Questions',
        content: 'What should you ask the patient first?',
        type: 'choice',
        yaw: -0.3,
        pitch: 0.1,
        points: 10,
        choices: [
          {
            text: 'Have you been experiencing any pain or discomfort?',
            correct: true,
            explanation: "Starting with the patient's current concerns helps prioritize the examination and builds rapport."
          },
          {
            text: 'When was your last dental appointment?',
            correct: false,
            explanation: "While important, this isn't the most urgent information needed at the start of the examination."
          },
          {
            text: 'Do you have dental insurance?',
            correct: false,
            explanation: 'This administrative question should be handled by front desk staff, not during the clinical examination.'
          }
        ]
      },
      {
        title: 'Dental Instruments',
        content: 'Which instrument would you use first for a basic examination?',
        type: 'choice',
        yaw: 0.25,
        pitch: -0.3,
        points: 10,
        choices: [
          {
            text: 'Dental mirror',
            correct: true,
            explanation: 'The dental mirror allows for indirect vision and helps retract tissues for better visibility.'
          },
          {
            text: 'Dental explorer',
            correct: false,
            explanation: "The explorer is used to detect caries and examine restoration margins, but isn't typically the first instrument used."
          },
          {
            text: 'Periodontal probe',
            correct: false,
            explanation: 'The periodontal probe measures pocket depths, which is done after the initial visual examination.'
          }
        ]
      }
    ]
  },
  {
    title: 'Dental Radiograph Interpretation',
    description: 'Practice interpreting dental radiographs and identifying common pathologies.',
    category: 'Diagnostics',
    difficulty: 'medium',
    type: '360-image',
    estimatedDuration: 20,
    totalPoints: 75,
    tags: ['radiographs', 'diagnostics', 'pathology'],
    mediaUrl: '/360-assets/dental_xray_room_360.jpg',
    hotspots: [
      {
        title: 'X-Ray Viewer',
        content: 'Examine the panoramic radiograph on the viewer.',
        type: 'interaction',
        yaw: 0.1,
        pitch: 0.05,
        points: 5
      },
      {
        title: 'Caries Detection',
        content: 'What does the radiolucent area between teeth #14 and #15 indicate?',
        type: 'choice',
        yaw: -0.2,
        pitch: 0.15,
        points: 15,
        choices: [
          {
            text: 'Interproximal caries',
            correct: true,
            explanation: 'The radiolucent (dark) area between the teeth indicates decay that has penetrated the enamel.'
          },
          {
            text: 'Normal contact point',
            correct: false,
            explanation: "Contact points don't appear as distinct radiolucent areas extending into the enamel."
          },
          {
            text: 'Cervical burnout',
            correct: false,
            explanation: 'Cervical burnout occurs at the neck of the tooth, not between teeth.'
          }
        ]
      },
      {
        title: 'Periapical Lesion',
        content: 'Identify the periapical radiolucency on tooth #30.',
        type: 'choice',
        yaw: 0.3,
        pitch: -0.1,
        points: 15,
        choices: [
          {
            text: 'Periapical abscess',
            correct: true,
            explanation: 'The well-defined radiolucent area around the apex of the tooth indicates an abscess.'
          },
          {
            text: 'Normal anatomy',
            correct: false,
            explanation: 'This is not normal anatomy; the radiolucent area indicates pathology.'
          },
          {
            text: 'Condensing osteitis',
            correct: false,
            explanation: 'Condensing osteitis appears radiopaque (white), not radiolucent.'
          }
        ]
      }
    ]
  },
  {
    title: 'Dental Emergency Management',
    description: 'Learn to handle common dental emergencies efficiently and effectively.',
    category: 'Emergency Care',
    difficulty: 'hard',
    type: '360-video',
    estimatedDuration: 30,
    totalPoints: 100,
    tags: ['emergency', 'trauma', 'urgent care'],
    mediaUrl: '/360-assets/dental_emergency_360.mp4',
    hotspots: [
      {
        title: 'Avulsed Tooth',
        content: 'The patient has arrived with an avulsed permanent tooth. What is your first action?',
        type: 'choice',
        yaw: -0.15,
        pitch: 0.2,
        points: 20,
        choices: [
          {
            text: "Check the condition of the tooth and how it's being stored",
            correct: true,
            explanation: 'The viability of the tooth depends on proper handling and storage. This should be assessed immediately.'
          },
          {
            text: 'Take a detailed medical history',
            correct: false,
            explanation: 'While important, saving the tooth is time-sensitive and should be prioritized.'
          },
          {
            text: 'Order a radiograph',
            correct: false,
            explanation: "Radiographs are needed before reimplantation but checking the tooth's condition is the first step."
          }
        ]
      },
      {
        title: 'Emergency Kit',
        content: 'Identify the emergency kit and know its contents.',
        type: 'interaction',
        yaw: 0.4,
        pitch: -0.1,
        points: 10
      },
      {
        title: 'Dental Trauma Assessment',
        content: 'What is the most important factor affecting prognosis in an avulsed permanent tooth?',
        type: 'choice',
        yaw: 0.1,
        pitch: 0.3,
        points: 25,
        choices: [
          {
            text: 'Extra-alveolar time',
            correct: true,
            explanation: 'The length of time the tooth is outside the socket is the most critical factor for successful reimplantation.'
          },
          {
            text: 'Patient age',
            correct: false,
            explanation: 'While age can affect prognosis, extra-alveolar time is more critical.'
          },
          {
            text: 'Root development',
            correct: false,
            explanation: 'Root development affects treatment approach but is secondary to extra-alveolar time.'
          }
        ]
      }
    ]
  }
];

// Sample assessments
const assessments = [
  {
    title: 'Basic Dental Examination Skills',
    description: 'This assessment tests your ability to perform basic dental examinations and interact with patients effectively.',
    category: 'Clinical Skills',
    difficulty: 'easy',
    timeLimit: 30,
    maxAttempts: 3,
    passingScore: 70,
    showResults: 'after_completion',
    allowReview: true,
    adaptiveEnabled: false,
    adaptiveDifficultyAdjustment: false,
    adaptivePersonalizedFeedback: false,
    adaptiveSequencing: false,
    tags: ['basic skills', 'examination', 'patient interaction'],
    status: 'published',
    type: 'simulation',
    scenarioIds: [0] // Will be replaced with actual IDs
  },
  {
    title: 'Diagnostic Radiography Interpretation',
    description: 'Test your skills in identifying common dental pathologies from radiographs.',
    category: 'Diagnostics',
    difficulty: 'medium',
    timeLimit: 45,
    maxAttempts: 2,
    passingScore: 75,
    showResults: 'immediately',
    allowReview: true,
    adaptiveEnabled: true,
    adaptiveDifficultyAdjustment: true,
    adaptivePersonalizedFeedback: true,
    adaptiveSequencing: false,
    tags: ['radiography', 'diagnostics', 'pathology'],
    status: 'published',
    type: 'simulation',
    scenarioIds: [1] // Will be replaced with actual IDs
  },
  {
    title: 'Comprehensive Dental Care',
    description: 'A comprehensive assessment covering patient examination, diagnostics, and emergency management.',
    category: 'Comprehensive',
    difficulty: 'hard',
    timeLimit: 60,
    maxAttempts: 2,
    passingScore: 80,
    showResults: 'after_completion',
    allowReview: true,
    adaptiveEnabled: true,
    adaptiveDifficultyAdjustment: true,
    adaptivePersonalizedFeedback: true,
    adaptiveSequencing: true,
    tags: ['comprehensive', 'advanced', 'clinical skills'],
    status: 'published',
    type: 'simulation',
    scenarioIds: [0, 1, 2] // Will be replaced with actual IDs
  }
];

// Main seeding function
async function seedDatabase() {
  console.log('Starting database seeding...');
  
  try {
    // Store created IDs for reference
    const createdIds = {
      users: {} as Record<string, string | string[]>,
      scenarios: [] as string[],
      assessments: [] as string[]
    };

    // 1. Create users
    console.log('Creating users...');
    
    // Get role IDs first
    const roleResult = await pool.query('SELECT id, name FROM roles');
    const roleMap = roleResult.rows.reduce((map, role) => {
      map[role.name] = role.id;
      return map;
    }, {} as Record<string, number>);
    
    // Create admin
    const adminPasswordHash = await hash(users.admin.password, 12);
    const adminResult = await pool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role_id, is_active)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        users.admin.email,
        adminPasswordHash,
        users.admin.firstName, 
        users.admin.lastName,
        roleMap[users.admin.role],
        true
      ]
    );
    createdIds.users.admin = adminResult.rows[0].id;
    
    // Create instructors
    const instructorIds: string[] = [];
    for (const instructor of users.instructors) {
      const passwordHash = await hash(instructor.password, 12);
      const result = await pool.query(
        `INSERT INTO users (email, password_hash, first_name, last_name, role_id, is_active)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [
          instructor.email,
          passwordHash,
          instructor.firstName,
          instructor.lastName,
          roleMap[instructor.role],
          true
        ]
      );
      instructorIds.push(result.rows[0].id);
    }
    createdIds.users.instructors = instructorIds;
    
    // Create students
    const studentIds: string[] = [];
    for (const student of users.students) {
      const passwordHash = await hash(student.password, 12);
      const result = await pool.query(
        `INSERT INTO users (email, password_hash, first_name, last_name, role_id, is_active)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [
          student.email,
          passwordHash,
          student.firstName,
          student.lastName,
          roleMap[student.role],
          true
        ]
      );
      studentIds.push(result.rows[0].id);
    }
    createdIds.users.students = studentIds;
    
    console.log('Users created successfully');
    
    // 2. Create scenarios with hotspots
    console.log('Creating scenarios and hotspots...');
    
    // Use first instructor for created_by
    const instructorId = instructorIds[0];
    
    for (const scenario of scenarios) {
      // Create scenario
      const scenarioResult = await pool.query(
        `INSERT INTO scenarios (
           title, description, category, difficulty, type, 
           estimated_duration, total_points, tags, is_published, 
           created_by, media_url
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING id`,
        [
          scenario.title,
          scenario.description,
          scenario.category,
          scenario.difficulty,
          scenario.type,
          scenario.estimatedDuration,
          scenario.totalPoints,
          scenario.tags,
          true, // published
          instructorId,
          scenario.mediaUrl
        ]
      );
      
      const scenarioId = scenarioResult.rows[0].id;
      createdIds.scenarios.push(scenarioId);
      
      // Create hotspots for this scenario
      for (const hotspot of scenario.hotspots) {
        const hotspotResult = await pool.query(
          `INSERT INTO hotspots (
             scenario_id, title, content, type, 
             yaw, pitch, points
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING id`,
          [
            scenarioId,
            hotspot.title,
            hotspot.content,
            hotspot.type,
            hotspot.yaw,
            hotspot.pitch,
            hotspot.points
          ]
        );
        
        const hotspotId = hotspotResult.rows[0].id;
        
        // Create choices for choice hotspots
        if (hotspot.type === 'choice' && hotspot.choices) {
          for (const choice of hotspot.choices) {
            await pool.query(
              `INSERT INTO hotspot_choices (
                 hotspot_id, text, is_correct, explanation
               )
               VALUES ($1, $2, $3, $4)`,
              [
                hotspotId,
                choice.text,
                choice.correct,
                choice.explanation
              ]
            );
          }
        }
      }
    }
    
    console.log('Scenarios and hotspots created successfully');
    
    // 3. Create assessments
    console.log('Creating assessments...');
    
    for (const assessment of assessments) {
      // Create assessment
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 30); // Due in 30 days
      
      const availableFrom = new Date();
      
      const assessmentResult = await pool.query(
        `INSERT INTO assessments (
           title, description, category, difficulty, 
           time_limit, max_attempts, passing_score, show_results,
           allow_review, adaptive_enabled, adaptive_difficulty_adjustment,
           adaptive_personalized_feedback, adaptive_sequencing,
           available_from, due_date, created_by, tags, status, type
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
         RETURNING id`,
        [
          assessment.title,
          assessment.description,
          assessment.category,
          assessment.difficulty,
          assessment.timeLimit,
          assessment.maxAttempts,
          assessment.passingScore,
          assessment.showResults,
          assessment.allowReview,
          assessment.adaptiveEnabled,
          assessment.adaptiveDifficultyAdjustment,
          assessment.adaptivePersonalizedFeedback,
          assessment.adaptiveSequencing,
          availableFrom,
          dueDate,
          instructorId,
          assessment.tags,
          assessment.status,
          assessment.type
        ]
      );
      
      const assessmentId = assessmentResult.rows[0].id;
      createdIds.assessments.push(assessmentId);
      
      // Add scenarios to assessment
      for (let i = 0; i < assessment.scenarioIds.length; i++) {
        const scenarioIndex = assessment.scenarioIds[i];
        const scenarioId = createdIds.scenarios[scenarioIndex];
        
        await pool.query(
          `INSERT INTO assessment_scenarios (
             assessment_id, scenario_id, scenario_order
           )
           VALUES ($1, $2, $3)`,
          [
            assessmentId,
            scenarioId,
            i + 1 // Order starts at 1
          ]
        );
      }
    }
    
    console.log('Assessments created successfully');
    
    // 4. Create some assessment results for students
    console.log('Creating sample assessment results...');
    
    // For each student, create results for the first assessment
    const firstAssessmentId = createdIds.assessments[0];
    
    for (const studentId of studentIds.slice(0, 2)) { // Only for first two students
      // Create a completed assessment result
      const completedAt = new Date();
      
      await pool.query(
        `INSERT INTO assessment_results (
           assessment_id, student_id, score, status, 
           completed_at, completed_duration, questions_correct,
           questions_incorrect, items_found, total_items, attempts
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          firstAssessmentId,
          studentId,
          85, // Score
          'completed',
          completedAt,
          1200, // 20 minutes in seconds
          4, // Correct answers
          1, // Incorrect answers
          5, // Items found
          5, // Total items
          1 // First attempt
        ]
      );
    }
    
    // One student with an in-progress assessment
    if (studentIds.length > 2) {
      await pool.query(
        `INSERT INTO assessment_results (
           assessment_id, student_id, status, 
           questions_correct, questions_incorrect, items_found,
           total_items, attempts
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          firstAssessmentId,
          studentIds[2],
          'in_progress',
          2, // Correct answers so far
          0, // Incorrect answers so far
          2, // Items found so far
          5, // Total items
          1 // First attempt
        ]
      );
    }
    
    console.log('Sample assessment results created successfully');
    console.log('Database seeding completed successfully!');
    
    // Log created IDs for reference
    console.log('Created IDs:', JSON.stringify(createdIds, null, 2));
    
  } catch (error) {
    console.error('Error during database seeding:', error);
    throw error;
  } finally {
    // Close database connection
    await pool.end();
  }
}

// Run the seeding
seedDatabase()
  .then(() => {
    console.log('Database seeding completed.');
    process.exit(0);
  })
  .catch(error => {
    console.error('Database seeding failed:', error);
    process.exit(1);
  });
