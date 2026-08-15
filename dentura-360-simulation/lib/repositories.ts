import { query, transaction } from './db';
import { 
  User, 
  Assessment, 
  Scenario, 
  Hotspot, 
  HotspotChoice, 
  AssessmentResult, 
  StudentResponse 
} from './models';

// User repository
export const UserRepository = {
  async findById(id: string): Promise<User | null> {
    const result = await query(
      `SELECT 
        id, 
        email, 
        password_hash AS "passwordHash", 
        first_name AS "firstName", 
        last_name AS "lastName", 
        role_id AS "roleId", 
        profile_image_url AS "profileImageUrl", 
        is_active AS "isActive", 
        created_at AS "createdAt", 
        updated_at AS "updatedAt"
      FROM users WHERE id = $1`,
      [id]
    );
    return result.rowCount ? result.rows[0] : null;
  },

  async findByEmail(email: string): Promise<User | null> {
    const result = await query(
      `SELECT 
        id, 
        email, 
        password_hash AS "passwordHash", 
        first_name AS "firstName", 
        last_name AS "lastName", 
        role_id AS "roleId", 
        profile_image_url AS "profileImageUrl", 
        is_active AS "isActive", 
        created_at AS "createdAt", 
        updated_at AS "updatedAt"
      FROM users WHERE email = $1`,
      [email]
    );
    return result.rowCount ? result.rows[0] : null;
  },

  async create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const result = await query(
      `INSERT INTO users (
        email, 
        password_hash, 
        first_name, 
        last_name, 
        role_id, 
        profile_image_url, 
        is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7) 
      RETURNING 
        id, 
        email, 
        password_hash AS "passwordHash", 
        first_name AS "firstName", 
        last_name AS "lastName", 
        role_id AS "roleId", 
        profile_image_url AS "profileImageUrl", 
        is_active AS "isActive", 
        created_at AS "createdAt", 
        updated_at AS "updatedAt"`,
      [
        user.email, 
        user.passwordHash, 
        user.firstName, 
        user.lastName, 
        user.roleId, 
        user.profileImageUrl, 
        user.isActive
      ]
    );
    return result.rows[0];
  },

  async update(id: string, user: Partial<User>): Promise<User | null> {
    // Build the SET clause dynamically based on provided fields
    const updates: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;
    
    if (user.email !== undefined) {
      updates.push(`email = $${paramCounter++}`);
      values.push(user.email);
    }
    if (user.passwordHash !== undefined) {
      updates.push(`password_hash = $${paramCounter++}`);
      values.push(user.passwordHash);
    }
    if (user.firstName !== undefined) {
      updates.push(`first_name = $${paramCounter++}`);
      values.push(user.firstName);
    }
    if (user.lastName !== undefined) {
      updates.push(`last_name = $${paramCounter++}`);
      values.push(user.lastName);
    }
    if (user.roleId !== undefined) {
      updates.push(`role_id = $${paramCounter++}`);
      values.push(user.roleId);
    }
    if (user.profileImageUrl !== undefined) {
      updates.push(`profile_image_url = $${paramCounter++}`);
      values.push(user.profileImageUrl);
    }
    if (user.isActive !== undefined) {
      updates.push(`is_active = $${paramCounter++}`);
      values.push(user.isActive);
    }
    
    if (updates.length === 0) return this.findById(id);
    
    values.push(id);
    
    const result = await query(
      `UPDATE users 
      SET ${updates.join(', ')} 
      WHERE id = $${paramCounter} 
      RETURNING 
        id, 
        email, 
        password_hash AS "passwordHash", 
        first_name AS "firstName", 
        last_name AS "lastName", 
        role_id AS "roleId", 
        profile_image_url AS "profileImageUrl", 
        is_active AS "isActive", 
        created_at AS "createdAt", 
        updated_at AS "updatedAt"`,
      values
    );
    
    return result.rowCount ? result.rows[0] : null;
  },

  async delete(id: string): Promise<boolean> {
    const result = await query('DELETE FROM users WHERE id = $1', [id]);
    return result.rowCount ? result.rowCount > 0 : false;
  },

  async findAll(options?: { role?: string; isActive?: boolean }): Promise<User[]> {
    let sql = `
      SELECT 
        id, 
        email, 
        password_hash AS "passwordHash", 
        first_name AS "firstName", 
        last_name AS "lastName", 
        role_id AS "roleId", 
        profile_image_url AS "profileImageUrl", 
        is_active AS "isActive", 
        created_at AS "createdAt", 
        updated_at AS "updatedAt"
      FROM users
    `;
    
    const conditions: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;
    
    if (options?.role !== undefined) {
      conditions.push(`role_id = (SELECT id FROM roles WHERE name = $${paramCounter++})`);
      values.push(options.role);
    }
    
    if (options?.isActive !== undefined) {
      conditions.push(`is_active = $${paramCounter++}`);
      values.push(options.isActive);
    }
    
    if (conditions.length) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    
    sql += ' ORDER BY created_at DESC';
    
    const result = await query(sql, values);
    return result.rows;
  }
};

// Assessment repository
export const AssessmentRepository = {
  async findById(id: string): Promise<Assessment | null> {
    const result = await query(
      `SELECT 
        id,
        title,
        description,
        category,
        difficulty,
        time_limit AS "timeLimit",
        max_attempts AS "maxAttempts",
        passing_score AS "passingScore",
        show_results AS "showResults",
        allow_review AS "allowReview",
        adaptive_enabled AS "adaptiveEnabled",
        adaptive_difficulty_adjustment AS "adaptiveDifficultyAdjustment",
        adaptive_personalized_feedback AS "adaptivePersonalizedFeedback",
        adaptive_sequencing AS "adaptiveSequencing",
        available_from AS "availableFrom",
        due_date AS "dueDate",
        created_by AS "createdBy",
        created_at AS "createdAt",
        updated_at AS "updatedAt",
        tags,
        status,
        type,
        COALESCE(sc_count.scenario_count, 0) AS "scenarioCount"
      FROM assessments a
      LEFT JOIN (
        SELECT assessment_id, COUNT(*) as scenario_count
        FROM assessment_scenarios
        GROUP BY assessment_id
      ) sc_count ON a.id = sc_count.assessment_id
      WHERE a.id = $1
      `,
      [id]
    );
    
    return result.rowCount ? result.rows[0] : null;
  },
  
  async findAll(filters?: { 
    status?: 'draft' | 'published' | 'archived'; 
    createdBy?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
  }): Promise<Assessment[]> {
    let sql = `
      SELECT 
        a.id,
        a.title,
        a.description,
        a.category,
        a.difficulty,
        a.time_limit AS "timeLimit",
        a.max_attempts AS "maxAttempts",
        a.passing_score AS "passingScore",
        a.show_results AS "showResults",
        a.allow_review AS "allowReview",
        a.adaptive_enabled AS "adaptiveEnabled",
        a.adaptive_difficulty_adjustment AS "adaptiveDifficultyAdjustment",
        a.adaptive_personalized_feedback AS "adaptivePersonalizedFeedback",
        a.adaptive_sequencing AS "adaptiveSequencing",
        a.available_from AS "availableFrom",
        a.due_date AS "dueDate",
        a.created_by AS "createdBy",
        a.created_at AS "createdAt",
        a.updated_at AS "updatedAt",
        a.tags,
        a.status,
        a.type,
        COALESCE(sc_count.scenario_count, 0) AS "scenarioCount"
      FROM assessments a
      LEFT JOIN (
        SELECT assessment_id, COUNT(*) as scenario_count
        FROM assessment_scenarios
        GROUP BY assessment_id
      ) sc_count ON a.id = sc_count.assessment_id
    `;
    
    const conditions: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;
    
    if (filters?.status !== undefined) {
      conditions.push(`a.status = $${paramCounter++}`);
      values.push(filters.status);
    }
    console.log(filters)
    if (filters?.createdBy !== undefined) {
      conditions.push(`a.created_by = $${paramCounter++}`);
      values.push(filters.createdBy);
    }
    
    if (filters?.difficulty !== undefined) {
      conditions.push(`a.difficulty = $${paramCounter++}`);
      values.push(filters.difficulty);
    }
    
    if (conditions.length) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    
    sql += ' ORDER BY a.created_at DESC';
    
    const result = await query(sql, values);
    return result.rows;
  },
  
  async create(assessment: Omit<Assessment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Assessment> {
    return await transaction(async (client) => {
      // Create the assessment
      const assessmentResult = await client.query(
        `INSERT INTO assessments (
          title,
          description,
          category,
          difficulty,
          time_limit,
          max_attempts,
          passing_score,
          show_results,
          allow_review,
          adaptive_enabled,
          adaptive_difficulty_adjustment,
          adaptive_personalized_feedback,
          adaptive_sequencing,
          available_from,
          due_date,
          created_by,
          tags,
          status,
          type
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19) 
        RETURNING 
          id,
          title,
          description,
          category,
          difficulty,
          time_limit AS "timeLimit",
          max_attempts AS "maxAttempts",
          passing_score AS "passingScore",
          show_results AS "showResults",
          allow_review AS "allowReview",
          adaptive_enabled AS "adaptiveEnabled",
          adaptive_difficulty_adjustment AS "adaptiveDifficultyAdjustment",
          adaptive_personalized_feedback AS "adaptivePersonalizedFeedback",
          adaptive_sequencing AS "adaptiveSequencing",
          available_from AS "availableFrom",
          due_date AS "dueDate",
          created_by AS "createdBy",
          created_at AS "createdAt",
          updated_at AS "updatedAt",
          tags,
          status,
          type`,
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
          assessment.availableFrom,
          assessment.dueDate,
          assessment.createdBy,
          assessment.tags,
          assessment.status,
          assessment.type
        ]
      );
      
      return assessmentResult.rows[0];
    });
  },

  async createWithScenarios(assessment: Omit<Assessment, 'id' | 'createdAt' | 'updatedAt'> & { scenarios?: any[] }): Promise<Assessment> {
    return await transaction(async (client) => {
      // Create the assessment first
      const assessmentResult = await client.query(
        `INSERT INTO assessments (
          title,
          description,
          category,
          difficulty,
          time_limit,
          max_attempts,
          passing_score,
          show_results,
          allow_review,
          adaptive_enabled,
          adaptive_difficulty_adjustment,
          adaptive_personalized_feedback,
          adaptive_sequencing,
          available_from,
          due_date,
          created_by,
          tags,
          status,
          type
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19) 
        RETURNING 
          id,
          title,
          description,
          category,
          difficulty,
          time_limit AS "timeLimit",
          max_attempts AS "maxAttempts",
          passing_score AS "passingScore",
          show_results AS "showResults",
          allow_review AS "allowReview",
          adaptive_enabled AS "adaptiveEnabled",
          adaptive_difficulty_adjustment AS "adaptiveDifficultyAdjustment",
          adaptive_personalized_feedback AS "adaptivePersonalizedFeedback",
          adaptive_sequencing AS "adaptiveSequencing",
          available_from AS "availableFrom",
          due_date AS "dueDate",
          created_by AS "createdBy",
          created_at AS "createdAt",
          updated_at AS "updatedAt",
          tags,
          status,
          type`,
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
          assessment.availableFrom,
          assessment.dueDate,
          assessment.createdBy,
          assessment.tags,
          assessment.status,
          assessment.type
        ]
      );
      
      const createdAssessment = assessmentResult.rows[0];
      
      // Create scenarios if provided
      if (assessment.scenarios && assessment.scenarios.length > 0) {
        for (let i = 0; i < assessment.scenarios.length; i++) {
          const scenarioData = assessment.scenarios[i];
          let createdScenario;
          
          // Check if scenario already exists by ID
          if (scenarioData.id) {
            const existingScenarioResult = await client.query(
              'SELECT * FROM scenarios WHERE id = $1',
              [scenarioData.id]
            );
            
            if (existingScenarioResult.rows.length > 0) {
              // Scenario already exists, use it
              createdScenario = existingScenarioResult.rows[0];
            } else {
              // Scenario doesn't exist, create it
              const scenarioResult = await client.query(
                `INSERT INTO scenarios (
                  id,
                  title,
                  description,
                  category,
                  difficulty,
                  type,
                  estimated_duration,
                  total_points,
                  tags,
                  is_published,
                  created_by,
                  media_url
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) 
                RETURNING 
                  id,
                  title,
                  description,
                  category,
                  difficulty,
                  type,
                  estimated_duration AS "estimatedDuration",
                  total_points AS "totalPoints",
                  tags,
                  is_published AS "isPublished",
                  created_at AS "createdAt",
                  updated_at AS "updatedAt",
                  created_by AS "createdBy",
                  media_url AS "mediaUrl"`,
                [
                  scenarioData.id,
                  scenarioData.title,
                  scenarioData.description,
                  scenarioData.category,
                  scenarioData.difficulty,
                  scenarioData.type,
                  scenarioData.estimatedDuration,
                  scenarioData.totalPoints,
                  scenarioData.tags,
                  scenarioData.isPublished,
                  assessment.createdBy,
                  scenarioData.mediaUrl
                ]
              );
              createdScenario = scenarioResult.rows[0];
              
              // Create hotspots only for new scenarios
              if (scenarioData.hotspots && scenarioData.hotspots.length > 0) {
                for (const hotspotData of scenarioData.hotspots) {
                  const hotspotResult = await client.query(
                    `INSERT INTO hotspots (
                      scenario_id,
                      title,
                      content,
                      type,
                      yaw,
                      pitch,
                      points,
                      question_id,
                      picture_url
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
                    RETURNING 
                      id,
                      scenario_id AS "scenarioId",
                      title,
                      content,
                      type,
                      yaw,
                      pitch,
                      points,
                      question_id AS "questionId",
                      picture_url AS "pictureUrl"`,
                    [
                      createdScenario.id,
                      hotspotData.title,
                      hotspotData.content,
                      hotspotData.type,
                      hotspotData.position?.yaw || hotspotData.yaw||0,
                      hotspotData.position?.pitch || hotspotData.pitch||0,
                      hotspotData.points,
                      hotspotData.questionId,
                      hotspotData.pictureUrl
                    ]
                  );
                  
                  const createdHotspot = hotspotResult.rows[0];
                  
                  // Create hotspot choices if provided
                  if (hotspotData.choices && hotspotData.choices.length > 0) {
                    for (const choiceData of hotspotData.choices) {
                      await client.query(
                        `INSERT INTO hotspot_choices (
                          hotspot_id,
                          text,
                          is_correct,
                          explanation
                        ) VALUES ($1, $2, $3, $4)`,
                        [
                          createdHotspot.id,
                          choiceData.text,
                          choiceData.correct,
                          choiceData.explanation
                        ]
                      );
                    }
                  }
                }
              }
            }
          } else {
            // No ID provided, create new scenario
            const scenarioResult = await client.query(
              `INSERT INTO scenarios (
                title,
                description,
                category,
                difficulty,
                type,
                estimated_duration,
                total_points,
                tags,
                is_published,
                created_by,
                media_url
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) 
              RETURNING 
                id,
                title,
                description,
                category,
                difficulty,
                type,
                estimated_duration AS "estimatedDuration",
                total_points AS "totalPoints",
                tags,
                is_published AS "isPublished",
                created_at AS "createdAt",
                updated_at AS "updatedAt",
                created_by AS "createdBy",
                media_url AS "mediaUrl"`,
              [
                scenarioData.title,
                scenarioData.description,
                scenarioData.category,
                scenarioData.difficulty,
                scenarioData.type,
                scenarioData.estimatedDuration,
                scenarioData.totalPoints,
                scenarioData.tags,
                scenarioData.isPublished,
                assessment.createdBy,
                scenarioData.mediaUrl
              ]
            );
            createdScenario = scenarioResult.rows[0];
            
            // Create hotspots for new scenarios
            if (scenarioData.hotspots && scenarioData.hotspots.length > 0) {
              for (const hotspotData of scenarioData.hotspots) {
                const hotspotResult = await client.query(
                  `INSERT INTO hotspots (
                    scenario_id,
                    title,
                    content,
                    type,
                    yaw,
                    pitch,
                    points,
                    question_id,
                    picture_url
                  ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
                  RETURNING 
                    id,
                    scenario_id AS "scenarioId",
                    title,
                    content,
                    type,
                    yaw,
                    pitch,
                    points,
                    question_id AS "questionId",
                    picture_url AS "pictureUrl"`,
                  [
                    createdScenario.id,
                    hotspotData.title,
                    hotspotData.content,
                    hotspotData.type,
                    hotspotData.position?.yaw || hotspotData.yaw||0,
                    hotspotData.position?.pitch || hotspotData.pitch||0,
                    hotspotData.points,
                    hotspotData.questionId,
                    hotspotData.pictureUrl
                  ]
                );
                
                const createdHotspot = hotspotResult.rows[0];
                
                // Create hotspot choices if provided
                if (hotspotData.choices && hotspotData.choices.length > 0) {
                  for (const choiceData of hotspotData.choices) {
                    await client.query(
                      `INSERT INTO hotspot_choices (
                        hotspot_id,
                        text,
                        is_correct,
                        explanation
                      ) VALUES ($1, $2, $3, $4)`,
                      [
                        createdHotspot.id,
                        choiceData.text,
                        choiceData.correct,
                        choiceData.explanation
                      ]
                    );
                  }
                }
              }
            }
          }
          
          // Link scenario to assessment
          await client.query(
            'INSERT INTO assessment_scenarios (assessment_id, scenario_id, scenario_order) VALUES ($1, $2, $3)',
            [createdAssessment.id, createdScenario.id, i + 1]
          );
        }
      }
      
      return createdAssessment;
    });
  },
  
  async update(id: string, assessment: Partial<Assessment>): Promise<Assessment | null> {
    // Map assessment properties to database columns
    const fieldMap: Record<string, string> = {
      title: 'title',
      description: 'description',
      category: 'category',
      difficulty: 'difficulty',
      timeLimit: 'time_limit',
      maxAttempts: 'max_attempts',
      passingScore: 'passing_score',
      showResults: 'show_results',
      allowReview: 'allow_review',
      adaptiveEnabled: 'adaptive_enabled',
      adaptiveDifficultyAdjustment: 'adaptive_difficulty_adjustment',
      adaptivePersonalizedFeedback: 'adaptive_personalized_feedback',
      adaptiveSequencing: 'adaptive_sequencing',
      availableFrom: 'available_from',
      dueDate: 'due_date',
      tags: 'tags',
      status: 'status',
      type: 'type'
    };
    
    // Build updates array based on provided fields
    const updates: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;
    
    for (const [key, value] of Object.entries(assessment)) {
      if (key in fieldMap && value !== undefined) {
        updates.push(`${fieldMap[key]} = $${paramCounter++}`);
        values.push(value);
      }
    }
    
    if (updates.length === 0) return this.findById(id);
    
    values.push(id);
    
    const result = await query(
      `UPDATE assessments
      SET ${updates.join(', ')}
      WHERE id = $${paramCounter}
      RETURNING 
        id,
        title,
        description,
        category,
        difficulty,
        time_limit AS "timeLimit",
        max_attempts AS "maxAttempts",
        passing_score AS "passingScore",
        show_results AS "showResults",
        allow_review AS "allowReview",
        adaptive_enabled AS "adaptiveEnabled",
        adaptive_difficulty_adjustment AS "adaptiveDifficultyAdjustment",
        adaptive_personalized_feedback AS "adaptivePersonalizedFeedback",
        adaptive_sequencing AS "adaptiveSequencing",
        available_from AS "availableFrom",
        due_date AS "dueDate",
        created_by AS "createdBy",
        created_at AS "createdAt",
        updated_at AS "updatedAt",
        tags,
        status,
        type`,
      values
    );
    
    return result.rowCount ? result.rows[0] : null;
  },

  async delete(id: string): Promise<boolean> {
    return await transaction(async (client) => {
      // Delete assessment scenarios
      await client.query('DELETE FROM assessment_scenarios WHERE assessment_id = $1', [id]);
      
      // Delete assessment results
      await client.query('DELETE FROM assessment_results WHERE assessment_id = $1', [id]);
      
      // Delete the assessment
      const result = await client.query('DELETE FROM assessments WHERE id = $1', [id]);
      
      return result.rowCount ? result.rowCount > 0 : false;
    });
  },

  async getWithScenarios(id: string): Promise<Assessment & { scenarios: Array<Scenario & { order: number }> }> {
    const assessment = await this.findById(id);
    if (!assessment) throw new Error(`Assessment with ID ${id} not found`);
    
    const scenariosResult = await query(`
      SELECT 
        s.*,
        a_s.scenario_order AS order
      FROM scenarios s
      JOIN assessment_scenarios a_s ON s.id = a_s.scenario_id
      WHERE a_s.assessment_id = $1
      ORDER BY a_s.scenario_order
    `, [id]);
    
    return {
      ...assessment,
      scenarios: scenariosResult.rows.map(row => ({
        ...row,
        isPublished: row.is_published,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        createdBy: row.created_by,
        mediaUrl: row.media_url,
        estimatedDuration: row.estimated_duration,
        totalPoints: row.total_points
      }))
    };
  },

  async getWithScenariosAndHotspots(id: string): Promise<Assessment & { scenarios: Array<Scenario & { order: number; hotspots: Array<Hotspot & { choices?: HotspotChoice[] }> }> }> {
    const assessment = await this.findById(id);
    if (!assessment) throw new Error(`Assessment with ID ${id} not found`);
    
    const scenariosResult = await query(`
      SELECT 
        s.*,
        a_s.scenario_order AS order
      FROM scenarios s
      JOIN assessment_scenarios a_s ON s.id = a_s.scenario_id
      WHERE a_s.assessment_id = $1
      ORDER BY a_s.scenario_order
    `, [id]);
    
    const scenarios = scenariosResult.rows.map(row => ({
      ...row,
      isPublished: row.is_published,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      createdBy: row.created_by,
      mediaUrl: row.media_url,
      estimatedDuration: row.estimated_duration,
      totalPoints: row.total_points
    }));

    // Get hotspots for each scenario
    for (const scenario of scenarios) {
      const hotspotsResult = await query(`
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
      `, [scenario.id]);
      
      const hotspots = hotspotsResult.rows;
      
      // Get choices for hotspots of type 'choice'
      const choiceHotspotIds = hotspots
        .filter(hotspot => hotspot.type === 'choice')
        .map(hotspot => hotspot.id);
      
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
        
        // Assign choices to their respective hotspots
        const choicesByHotspotId = choicesResult.rows.reduce((acc, choice) => {
          if (!acc[choice.hotspotId]) acc[choice.hotspotId] = [];
          acc[choice.hotspotId].push({
            ...choice,
            correct: choice.isCorrect
          });
          return acc;
        }, {} as Record<string, any[]>);
        
        hotspots.forEach(hotspot => {
          if (choicesByHotspotId[hotspot.id]) {
            hotspot.choices = choicesByHotspotId[hotspot.id];
          }
        });
      }
      
      // Add hotspots to scenario with proper position structure
      scenario.hotspots = hotspots.map(hotspot => ({
        ...hotspot,
        position: {
          yaw: hotspot.yaw,
          pitch: hotspot.pitch
        }
      }));
    }
    
    return {
      ...assessment,
      scenarios
    };
  },

  async addScenario(assessmentId: string, scenarioId: string, order: number): Promise<void> {
    await query(
      'INSERT INTO assessment_scenarios (assessment_id, scenario_id, scenario_order) VALUES ($1, $2, $3)',
      [assessmentId, scenarioId, order]
    );
  },

  async removeScenario(assessmentId: string, scenarioId: string): Promise<void> {
    await query(
      'DELETE FROM assessment_scenarios WHERE assessment_id = $1 AND scenario_id = $2',
      [assessmentId, scenarioId]
    );
  },
  
  async updateScenariosOrder(assessmentId: string, scenarioOrders: Array<{scenarioId: string, order: number}>): Promise<void> {
    await transaction(async (client) => {
      for (const { scenarioId, order } of scenarioOrders) {
        await client.query(
          'UPDATE assessment_scenarios SET scenario_order = $1 WHERE assessment_id = $2 AND scenario_id = $3',
          [order, assessmentId, scenarioId]
        );
      }
    });
  },

  async linkExistingScenarios(assessmentId: string, scenarioIds: string[]): Promise<void> {
    await transaction(async (client) => {
      // Remove existing links first
      await client.query('DELETE FROM assessment_scenarios WHERE assessment_id = $1', [assessmentId]);
      
      // Add new links
      for (let i = 0; i < scenarioIds.length; i++) {
        await client.query(
          'INSERT INTO assessment_scenarios (assessment_id, scenario_id, scenario_order) VALUES ($1, $2, $3)',
          [assessmentId, scenarioIds[i], i + 1]
        );
      }
    });
  }
};

// Scenario repository
export const ScenarioRepository = {
  async findById(id: string): Promise<Scenario | null> {
    const result = await query(
      `SELECT 
        id,
        title,
        description,
        category,
        difficulty,
        type,
        estimated_duration AS "estimatedDuration",
        total_points AS "totalPoints",
        tags,
        is_published AS "isPublished",
        created_at AS "createdAt",
        updated_at AS "updatedAt",
        created_by AS "createdBy",
        media_url AS "mediaUrl"
      FROM scenarios 
      WHERE id = $1`,
      [id]
    );
    
    return result.rowCount ? result.rows[0] : null;
  },
  
  async findAll(filters?: { 
    isPublished?: boolean;
    createdBy?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    includeHotspots?: boolean;
  }): Promise<Scenario[]> {
    let sql = `
      SELECT 
        s.id,
        s.title,
        s.description,
        s.category,
        s.difficulty,
        s.type,
        s.estimated_duration AS "estimatedDuration",
        s.total_points AS "totalPoints",
        s.tags,
        s.is_published AS "isPublished",
        s.created_at AS "createdAt",
        s.updated_at AS "updatedAt",
        s.created_by AS "createdBy",
        s.media_url AS "mediaUrl",
        COALESCE(hotspot_count, 0) AS "hotspotCount"
      FROM scenarios s
      LEFT JOIN (
        SELECT scenario_id, COUNT(*) as hotspot_count
        FROM hotspots
        GROUP BY scenario_id
      ) hotspot_count ON s.id = hotspot_count.scenario_id
    `;
    
    const conditions: string[] = [];
    const values: any[] = [];
    
    let paramCounter = 1;
    
    if (filters?.isPublished !== undefined) {
      conditions.push(`s.is_published = $${paramCounter++}`);
      values.push(filters.isPublished);
    }
    
    if (filters?.createdBy !== undefined) {
      conditions.push(`s.created_by = $${paramCounter++}`);
      values.push(filters.createdBy);
    }
    
    if (filters?.difficulty !== undefined && filters?.difficulty !== null) {
      conditions.push(`s.difficulty = $${paramCounter++}`);
      values.push(filters.difficulty);
    }
    
    
    if (conditions.length) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    
    sql += ' ORDER BY s.created_at DESC';
    
    const result = await query(sql, values);
    const scenarios = result.rows;
    // console.log("scenarios", scenarios);
    
    // If includeHotspots is true, fetch hotspots for each scenario
    if (filters?.includeHotspots) {
      for (const scenario of scenarios) {
        const hotspotsResult = await query(`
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
        `, [scenario.id]);
        
        const hotspots = hotspotsResult.rows;
        
        // Get choices for hotspots of type 'choice'
        const choiceHotspotIds = hotspots
          .filter(hotspot => hotspot.type === 'choice')
          .map(hotspot => hotspot.id);
        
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
          
          // Assign choices to their respective hotspots
          const choicesByHotspotId = choicesResult.rows.reduce((acc, choice) => {
            if (!acc[choice.hotspotId]) acc[choice.hotspotId] = [];
            acc[choice.hotspotId].push({
              ...choice,
              correct: choice.isCorrect
            });
            return acc;
          }, {} as Record<string, any[]>);
          
          hotspots.forEach(hotspot => {
            if (choicesByHotspotId[hotspot.id]) {
              hotspot.choices = choicesByHotspotId[hotspot.id];
            }
          });
        }
        
        // Add hotspots to scenario with proper position structure
        scenario.hotspots = hotspots.map(hotspot => ({
          ...hotspot,
          position: {
            yaw: hotspot.yaw,
            pitch: hotspot.pitch
          }
        }));
      }
    }
    
    return scenarios;
  },

  async findAllWithHotspots(filters?: { 
    isPublished?: boolean;
    createdBy?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
  }): Promise<Array<Scenario & { hotspots: Array<Hotspot & { choices?: HotspotChoice[] }> }>> {
    let sql = `
      SELECT 
        s.id,
        s.title,
        s.description,
        s.category,
        s.difficulty,
        s.type,
        s.estimated_duration AS "estimatedDuration",
        s.total_points AS "totalPoints",
        s.tags,
        s.is_published AS "isPublished",
        s.created_at AS "createdAt",
        s.updated_at AS "updatedAt",
        s.created_by AS "createdBy",
        s.media_url AS "mediaUrl"
      FROM scenarios s
    `;
    
    const conditions: string[] = [];
    const values: any[] = [];
    
    let paramCounter = 1;
    
    if (filters?.isPublished !== undefined) {
      conditions.push(`s.is_published = $${paramCounter++}`);
      values.push(filters.isPublished);
    }
    
    if (filters?.createdBy !== undefined) {
      conditions.push(`s.created_by = $${paramCounter++}`);
      values.push(filters.createdBy);
    }
    
    if (filters?.difficulty !== undefined) {
      conditions.push(`s.difficulty = $${paramCounter++}`);
      values.push(filters.difficulty);
    }
    
    if (conditions.length) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    
    sql += ' ORDER BY s.created_at DESC';
    
    const result = await query(sql, values);
    const scenarios = result.rows;
    
    // Get hotspots for each scenario
    for (const scenario of scenarios) {
      const hotspotsResult = await query(`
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
      `, [scenario.id]);
      
      const hotspots = hotspotsResult.rows;
      
      // Get choices for hotspots of type 'choice'
      const choiceHotspotIds = hotspots
        .filter(hotspot => hotspot.type === 'choice')
        .map(hotspot => hotspot.id);
      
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
        
        // Assign choices to their respective hotspots
        const choicesByHotspotId = choicesResult.rows.reduce((acc, choice) => {
          if (!acc[choice.hotspotId]) acc[choice.hotspotId] = [];
          acc[choice.hotspotId].push({
            ...choice,
            correct: choice.isCorrect
          });
          return acc;
        }, {} as Record<string, any[]>);
        
        hotspots.forEach(hotspot => {
          if (choicesByHotspotId[hotspot.id]) {
            hotspot.choices = choicesByHotspotId[hotspot.id];
          }
        });
      }
      
      // Add hotspots to scenario with proper position structure
      scenario.hotspots = hotspots.map(hotspot => ({
        ...hotspot,
        position: {
          yaw: hotspot.yaw,
          pitch: hotspot.pitch
        }
      }));
    }
    
    return scenarios;
  },
  
  async create(scenario: Omit<Scenario, 'id' | 'createdAt' | 'updatedAt'>): Promise<Scenario> {
    const result = await query(
      `INSERT INTO scenarios (
        title,
        description,
        category,
        difficulty,
        type,
        estimated_duration,
        total_points,
        tags,
        is_published,
        created_by,
        media_url
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) 
      RETURNING 
        id,
        title,
        description,
        category,
        difficulty,
        type,
        estimated_duration AS "estimatedDuration",
        total_points AS "totalPoints",
        tags,
        is_published AS "isPublished",
        created_at AS "createdAt",
        updated_at AS "updatedAt",
        created_by AS "createdBy",
        media_url AS "mediaUrl"`,
      [
        scenario.title,
        scenario.description,
        scenario.category,
        scenario.difficulty,
        scenario.type,
        scenario.estimatedDuration,
        scenario.totalPoints,
        scenario.tags,
        scenario.isPublished,
        scenario.createdBy,
        scenario.mediaUrl
      ]
    );
    
    return result.rows[0];
  },
  
  async update(id: string, scenario: Partial<Scenario>): Promise<Scenario | null> {
    // Map scenario properties to database columns
    const fieldMap: Record<string, string> = {
      title: 'title',
      description: 'description',
      category: 'category',
      difficulty: 'difficulty',
      type: 'type',
      estimatedDuration: 'estimated_duration',
      totalPoints: 'total_points',
      tags: 'tags',
      isPublished: 'is_published',
      mediaUrl: 'media_url'
    };
    
    // Build updates array based on provided fields
    const updates: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;
    
    for (const [key, value] of Object.entries(scenario)) {
      if (key in fieldMap && value !== undefined) {
        updates.push(`${fieldMap[key]} = $${paramCounter++}`);
        values.push(value);
      }
    }
    
    if (updates.length === 0) return this.findById(id);
    
    values.push(id);
    
    const result = await query(
      `UPDATE scenarios
      SET ${updates.join(', ')}
      WHERE id = $${paramCounter}
      RETURNING 
        id,
        title,
        description,
        category,
        difficulty,
        type,
        estimated_duration AS "estimatedDuration",
        total_points AS "totalPoints",
        tags,
        is_published AS "isPublished",
        created_at AS "createdAt",
        updated_at AS "updatedAt",
        created_by AS "createdBy",
        media_url AS "mediaUrl"`,
      values
    );
    
    return result.rowCount ? result.rows[0] : null;
  },

  async delete(id: string): Promise<boolean> {
    return await transaction(async (client) => {
      // Delete related hotspot choices
      await client.query(`
        DELETE FROM hotspot_choices 
        WHERE hotspot_id IN (SELECT id FROM hotspots WHERE scenario_id = $1)
      `, [id]);
      
      // Delete hotspots
      await client.query('DELETE FROM hotspots WHERE scenario_id = $1', [id]);
      
      // Delete from assessment_scenarios
      await client.query('DELETE FROM assessment_scenarios WHERE scenario_id = $1', [id]);
      
      // Delete the scenario
      const result = await client.query('DELETE FROM scenarios WHERE id = $1', [id]);
      
      return result.rowCount? result.rowCount > 0 : false;
    });
  },

  async getWithHotspots(id: string): Promise<Scenario & { hotspots: Array<Hotspot & { choices?: HotspotChoice[] }> }> {
    const scenario = await this.findById(id);
    if (!scenario) throw new Error(`Scenario with ID ${id} not found`);
    
    const hotspotsResult = await query(`
      SELECT 
        id,
        scenario_id AS "scenarioId",
        title,
        content,
        type,
        yaw,
        pitch,
        points,
        question_id AS "questionId",
        picture_url AS "pictureUrl"
      FROM hotspots 
      WHERE scenario_id = $1
    `, [id]);
    
    const hotspots = hotspotsResult.rows;
    
    // Get choices for hotspots of type 'choice'
    const choiceHotspotIds = hotspots
      .filter(hotspot => hotspot.type === 'choice')
      .map(hotspot => hotspot.id);
    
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
      
      // Assign choices to their respective hotspots
      const choicesByHotspotId = choicesResult.rows.reduce((acc, choice) => {
        if (!acc[choice.hotspotId]) acc[choice.hotspotId] = [];
        acc[choice.hotspotId].push({
          ...choice,
          correct: choice.isCorrect
        });
        return acc;
      }, {} as Record<string, any[]>);
      
      hotspots.forEach(hotspot => {
        if (choicesByHotspotId[hotspot.id]) {
          hotspot.choices = choicesByHotspotId[hotspot.id];
        }
      });
    }
    
    return {
      ...scenario,
      hotspots: hotspots.map(hotspot => ({
        ...hotspot,
        position: {
          yaw: hotspot.yaw,
          pitch: hotspot.pitch
        }
      }))
    };
  },
  
  async createHotspot(hotspot: Omit<Hotspot, 'id'>): Promise<Hotspot> {
    const result = await query(
      `INSERT INTO hotspots (
        scenario_id,
        title,
        content,
        type,
        yaw,
        pitch,
        points,
        question_id,
        picture_url
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
      RETURNING 
        id,
        scenario_id AS "scenarioId",
        title,
        content,
        type,
        yaw,
        pitch,
        points,
        question_id AS "questionId",
        picture_url AS "pictureUrl"`,
      [
        hotspot.scenarioId,
        hotspot.title,
        hotspot.content,
        hotspot.type,
        (hotspot as any).position?.yaw || (hotspot as any).yaw || 0,
        (hotspot as any).position?.pitch || (hotspot as any).pitch || 0,
        hotspot.points,
        hotspot.questionId,
        hotspot.pictureUrl
      ]
    );
    
    return result.rows[0];
  },
  
  async updateHotspot(id: string, hotspot: Partial<Hotspot>): Promise<Hotspot | null> {
    // Map hotspot properties to database columns
    const fieldMap: Record<string, string> = {
      scenarioId: 'scenario_id',
      title: 'title',
      content: 'content',
      type: 'type',
      yaw: 'yaw',
      pitch: 'pitch',
      points: 'points',
      questionId: 'question_id',
      pictureUrl: 'picture_url'
    };
    
    // Build updates array based on provided fields
    const updates: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;
    
    for (const [key, value] of Object.entries(hotspot)) {
      if (key in fieldMap && value !== undefined) {
        updates.push(`${fieldMap[key]} = $${paramCounter++}`);
        values.push(value);
      }
    }
    
    if (updates.length === 0) {
      const result = await query(
        `SELECT 
          id,
          scenario_id AS "scenarioId",
          title,
          content,
          type,
          yaw,
          pitch,
          points,
          question_id AS "questionId"
        FROM hotspots 
        WHERE id = $1`,
        [id]
      );
      return result.rowCount ? result.rows[0] : null;
    }
    
    values.push(id);
    
    const result = await query(
      `UPDATE hotspots
      SET ${updates.join(', ')}
      WHERE id = $${paramCounter}
      RETURNING 
        id,
        scenario_id AS "scenarioId",
        title,
        content,
        type,
        yaw,
        pitch,
        points,
        question_id AS "questionId"`,
      values
    );
    
    return result.rowCount ? result.rows[0] : null;
  },
  
  async deleteHotspot(id: string): Promise<boolean> {
    return await transaction(async (client) => {
      // Delete hotspot choices
      await client.query('DELETE FROM hotspot_choices WHERE hotspot_id = $1', [id]);
      
      // Delete the hotspot
      const result = await client.query('DELETE FROM hotspots WHERE id = $1', [id]);
      
      return result.rowCount ? result.rowCount > 0 : false;
    });
  }
};

// AssessmentResult repository
export const AssessmentResultRepository = {
  async findById(id: string): Promise<AssessmentResult | null> {
    const result = await query(
      `SELECT 
        id,
        assessment_id AS "assessmentId",
        student_id AS "studentId",
        score,
        status,
        completed_at AS "completedAt",
        completed_duration AS "completedDuration",
        questions_correct AS "questionsCorrect",
        questions_incorrect AS "questionsIncorrect",
        items_found AS "itemsFound",
        total_items AS "totalItems",
        attempts,
        feedback,
        review,
        created_at AS "createdAt"
      FROM assessment_results
      WHERE id = $1`,
      [id]
    );
    
    return result.rowCount ? result.rows[0] : null;
  },
  
  async findByStudentAndAssessment(studentId: string, assessmentId: string): Promise<AssessmentResult | null> {
    const result = await query(
      `SELECT 
        id,
        assessment_id AS "assessmentId",
        student_id AS "studentId",
        score,
        status,
        completed_at AS "completedAt",
        completed_duration AS "completedDuration",
        questions_correct AS "questionsCorrect",
        questions_incorrect AS "questionsIncorrect",
        items_found AS "itemsFound",
        total_items AS "totalItems",
        attempts,
        feedback,
        review,
        created_at AS "createdAt"
      FROM assessment_results
      WHERE student_id = $1 AND assessment_id = $2
      ORDER BY created_at DESC
      LIMIT 1`,
      [studentId, assessmentId]
    );
    
    return result.rowCount ? result.rows[0] : null;
  },
  
  async findByStudent(studentId: string): Promise<AssessmentResult[]> {
    const result = await query(
      `SELECT 
        ar.id,
        ar.assessment_id AS "assessmentId",
        ar.student_id AS "studentId",
        ar.score,
        ar.status,
        ar.completed_at AS "completedAt",
        ar.completed_duration AS "completedDuration",
        ar.questions_correct AS "questionsCorrect",
        ar.questions_incorrect AS "questionsIncorrect",
        ar.items_found AS "itemsFound",
        ar.total_items AS "totalItems",
        ar.attempts,
        ar.feedback,
        ar.review,
        ar.created_at AS "createdAt",
        a.title AS "assessmentTitle",
        a.category AS "assessmentCategory",
        a.difficulty AS "assessmentDifficulty",
        a.passing_score AS "assessmentPassingScore"
      FROM assessment_results ar
      JOIN assessments a ON ar.assessment_id = a.id
      WHERE ar.student_id = $1
      ORDER BY ar.created_at DESC`,
      [studentId]
    );
    
    return result.rows;
  },
  
  async create(result: Omit<AssessmentResult, 'id' | 'createdAt'>): Promise<AssessmentResult> {
    const dbResult = await query(
      `INSERT INTO assessment_results (
        assessment_id,
        student_id,
        score,
        status,
        completed_at,
        completed_duration,
        questions_correct,
        questions_incorrect,
        items_found,
        total_items,
        attempts,
        feedback,
        review
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) 
      RETURNING 
        id,
        assessment_id AS "assessmentId",
        student_id AS "studentId",
        score,
        status,
        completed_at AS "completedAt",
        completed_duration AS "completedDuration",
        questions_correct AS "questionsCorrect",
        questions_incorrect AS "questionsIncorrect",
        items_found AS "itemsFound",
        total_items AS "totalItems",
        attempts,
        feedback,
        review,
        created_at AS "createdAt"`,
      [
        result.assessmentId,
        result.studentId,
        result.score,
        result.status,
        result.completedAt,
        result.completedDuration,
        result.questionsCorrect,
        result.questionsIncorrect,
        result.itemsFound,
        result.totalItems,
        result.attempts,
        result.feedback,
        result.review
      ]
    );
    
    return dbResult.rows[0];
  },
  
  async update(id: string, result: Partial<AssessmentResult>): Promise<AssessmentResult | null> {
    // Map result properties to database columns
    const fieldMap: Record<string, string> = {
      score: 'score',
      status: 'status',
      completedAt: 'completed_at',
      completedDuration: 'completed_duration',
      questionsCorrect: 'questions_correct',
      questionsIncorrect: 'questions_incorrect',
      itemsFound: 'items_found',
      totalItems: 'total_items',
      attempts: 'attempts',
      feedback: 'feedback',
      review: 'review'
    };
    
    // Build updates array based on provided fields
    const updates: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;
    
    for (const [key, value] of Object.entries(result)) {
      if (key in fieldMap && value !== undefined) {
        updates.push(`${fieldMap[key]} = $${paramCounter++}`);
        values.push(value);
      }
    }
    
    if (updates.length === 0) return this.findById(id);
    
    values.push(id);
    
    const dbResult = await query(
      `UPDATE assessment_results
      SET ${updates.join(', ')}
      WHERE id = $${paramCounter}
      RETURNING 
        id,
        assessment_id AS "assessmentId",
        student_id AS "studentId",
        score,
        status,
        completed_at AS "completedAt",
        completed_duration AS "completedDuration",
        questions_correct AS "questionsCorrect",
        questions_incorrect AS "questionsIncorrect",
        items_found AS "itemsFound",
        total_items AS "totalItems",
        attempts,
        feedback,
        review,
        created_at AS "createdAt"`,
      values
    );
    
    return dbResult.rowCount ? dbResult.rows[0] : null;
  },
  
  async addStudentResponse(response: Omit<StudentResponse, 'id' | 'createdAt'>): Promise<StudentResponse> {
    const result = await query(
      `INSERT INTO student_responses (
        assessment_result_id,
        hotspot_id,
        choice_id,
        is_correct,
        response_time,
        points_earned
      ) VALUES ($1, $2, $3, $4, $5, $6) 
      RETURNING 
        id,
        assessment_result_id AS "assessmentResultId",
        hotspot_id AS "hotspotId",
        choice_id AS "choiceId",
        is_correct AS "isCorrect",
        response_time AS "responseTime",
        points_earned AS "pointsEarned",
        created_at AS "createdAt"`,
      [
        response.assessmentResultId,
        response.hotspotId,
        response.choiceId,
        response.isCorrect,
        response.responseTime,
        response.pointsEarned
      ]
    );
    
    return result.rows[0];
  },
  
  async getStudentResponses(assessmentResultId: string): Promise<StudentResponse[]> {
    const result = await query(
      `SELECT 
        id,
        assessment_result_id AS "assessmentResultId",
        hotspot_id AS "hotspotId",
        choice_id AS "choiceId",
        is_correct AS "isCorrect",
        response_time AS "responseTime",
        points_earned AS "pointsEarned",
        created_at AS "createdAt"
      FROM student_responses
      WHERE assessment_result_id = $1
      ORDER BY created_at`,
      [assessmentResultId]
    );
    
    return result.rows;
  }
};

// Assessment Rating repository
export interface AssessmentRating {
  id: string;
  assessmentId: string;
  assessmentResultId: string;
  studentId: string;
  rating: number;
  note?: string | null;
  createdAt: string;
  updatedAt: string;
  studentFirstName?: string;
  studentLastName?: string;
}

export const RatingRepository = {
  async findByResultAndStudent(assessmentResultId: string, studentId: string): Promise<AssessmentRating | null> {
    const result = await query(
      `SELECT 
        id,
        assessment_id AS "assessmentId",
        assessment_result_id AS "assessmentResultId",
        student_id AS "studentId",
        rating,
        note,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
      FROM assessment_ratings
      WHERE assessment_result_id = $1 AND student_id = $2`,
      [assessmentResultId, studentId]
    );
    
    return result.rowCount ? result.rows[0] : null;
  },

  async findByAssessment(assessmentId: string): Promise<AssessmentRating[]> {
    const result = await query(
      `SELECT 
        ar.id,
        ar.assessment_id AS "assessmentId",
        ar.assessment_result_id AS "assessmentResultId",
        ar.student_id AS "studentId",
        ar.rating,
        ar.note,
        ar.created_at AS "createdAt",
        ar.updated_at AS "updatedAt",
        u.first_name AS "studentFirstName",
        u.last_name AS "studentLastName"
      FROM assessment_ratings ar
      JOIN users u ON ar.student_id = u.id
      WHERE ar.assessment_id = $1
      ORDER BY ar.created_at DESC`,
      [assessmentId]
    );
    
    return result.rows;
  },

  async createOrUpdate(rating: {
    assessmentId: string;
    assessmentResultId: string;
    studentId: string;
    rating: number;
    note?: string | null;
  }): Promise<AssessmentRating> {
    // Use UPSERT to create or update
    const result = await query(
      `INSERT INTO assessment_ratings (
        assessment_id,
        assessment_result_id,
        student_id,
        rating,
        note
      ) VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (assessment_result_id, student_id)
      DO UPDATE SET 
        rating = EXCLUDED.rating,
        note = EXCLUDED.note,
        updated_at = CURRENT_TIMESTAMP
      RETURNING 
        id,
        assessment_id AS "assessmentId",
        assessment_result_id AS "assessmentResultId",
        student_id AS "studentId",
        rating,
        note,
        created_at AS "createdAt",
        updated_at AS "updatedAt"`,
      [
        rating.assessmentId,
        rating.assessmentResultId,
        rating.studentId,
        rating.rating,
        rating.note || null
      ]
    );
    
    return result.rows[0];
  },

  async getAverageRating(assessmentId: string): Promise<number | null> {
    const result = await query(
      `SELECT AVG(rating)::numeric(3,2) as average_rating
      FROM assessment_ratings
      WHERE assessment_id = $1`,
      [assessmentId]
    );
    
    return result.rows[0]?.average_rating ? parseFloat(result.rows[0].average_rating) : null;
  },

  async getRatingCount(assessmentId: string): Promise<number> {
    const result = await query(
      `SELECT COUNT(*) as count
      FROM assessment_ratings
      WHERE assessment_id = $1`,
      [assessmentId]
    );
    
    return parseInt(result.rows[0]?.count || '0', 10);
  }
};

// Export repositories
export const repositories = {
  UserRepository,
  AssessmentRepository,
  ScenarioRepository,
  AssessmentResultRepository,
  RatingRepository
};
