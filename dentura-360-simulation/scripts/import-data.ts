#!/usr/bin/env tsx

/**
 * Data Import Script for Dentura 360 Simulation
 * 
 * This script can import assessments, scenarios, hotspots, and related data
 * from a JSON file into the database via API endpoints.
 * 
 * Usage:
 *   npm run import-data <path-to-json-file>
 *   or
 *   tsx scripts/import-data.ts <path-to-json-file>
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Types for the import data structure
interface ImportData {
  assessments: AssessmentImportData[];
  scenarios?: ScenarioImportData[];
  users?: UserImportData[];
}

interface AssessmentImportData {
  id?: string;
  title: string;
  description?: string;
  category?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit?: number;
  maxAttempts: number;
  passingScore: number;
  showResults: 'after_completion' | 'immediately';
  allowReview: boolean;
  adaptiveEnabled?: boolean;
  adaptiveDifficultyAdjustment?: boolean;
  adaptivePersonalizedFeedback?: boolean;
  adaptiveSequencing?: boolean;
  availableFrom?: string; // ISO date string
  dueDate?: string; // ISO date string
  tags?: string[];
  status: 'draft' | 'published' | 'archived';
  type: 'simulation' | 'mixed';
  scenarios?: ScenarioImportData[];
}

interface ScenarioImportData {
  id?: string;
  title: string;
  description?: string;
  category?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: '360-image' | '360-video' | 'regular-image' | 'regular-video';
  estimatedDuration?: number;
  totalPoints: number;
  tags?: string[];
  isPublished?: boolean;
  mediaUrl: string;
  hotspots?: HotspotImportData[];
}

interface HotspotImportData {
  id?: string;
  title: string;
  content?: string;
  type: 'info' | 'interaction' | 'choice';
  position: {
    yaw: number;
    pitch: number;
  };
  points?: number;
  questionId?: string;
  pictureUrl?: string;
  choices?: HotspotChoiceImportData[];
}

interface HotspotChoiceImportData {
  text: string;
  correct: boolean;
  explanation?: string;
}

interface UserImportData {
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'instructor' | 'student';
  password?: string; // Will be hashed
}

// Configuration
const CONFIG = {
  API_BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  DEFAULT_USER_ID: process.env.DEFAULT_USER_ID || 'admin-user-id', // You'll need to set this
  DEFAULT_USER_ROLE: 'admin' as const,
  BATCH_SIZE: 5, // Number of requests to process in parallel
  DELAY_BETWEEN_BATCHES: 1000, // Delay in milliseconds
};

// API Client class
class APIClient {
  private baseUrl: string;
  private authHeaders: Record<string, string>;

  constructor(baseUrl: string, userId: string, userRole: string) {
    this.baseUrl = baseUrl;
    this.authHeaders = {
      'Content-Type': 'application/json',
      'x-user-id': userId,
      'x-user-role': userRole,
    };
  }

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.authHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error ${response.status}: ${errorText}`);
    }

    return response.json();
  }

  async createAssessment(assessment: AssessmentImportData): Promise<any> {
    return this.makeRequest('/api/assessments', {
      method: 'POST',
      body: JSON.stringify(assessment),
    });
  }

  async createScenario(scenario: ScenarioImportData): Promise<any> {
    return this.makeRequest('/api/scenarios', {
      method: 'POST',
      body: JSON.stringify(scenario),
    });
  }

  async createHotspot(scenarioId: string, hotspot: HotspotImportData): Promise<any> {
    return this.makeRequest(`/api/scenarios/${scenarioId}/hotspots`, {
      method: 'POST',
      body: JSON.stringify(hotspot),
    });
  }

  async createUser(user: UserImportData): Promise<any> {
    return this.makeRequest('/api/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
  }

  async getAssessment(id: string): Promise<any> {
    return this.makeRequest(`/api/assessments/${id}`);
  }

  async getScenario(id: string): Promise<any> {
    return this.makeRequest(`/api/scenarios/${id}`);
  }
}

// Utility functions
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function validateImportData(data: any): ImportData {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid JSON data: must be an object');
  }

  if (!Array.isArray(data.assessments)) {
    throw new Error('Invalid data: assessments must be an array');
  }

  // Validate assessment structure
  data.assessments.forEach((assessment: any, index: number) => {
    if (!assessment.title || typeof assessment.title !== 'string') {
      throw new Error(`Assessment ${index}: title is required and must be a string`);
    }
    if (!assessment.difficulty || !['easy', 'medium', 'hard'].includes(assessment.difficulty)) {
      throw new Error(`Assessment ${index}: difficulty must be 'easy', 'medium', or 'hard'`);
    }
    if (typeof assessment.maxAttempts !== 'number' || assessment.maxAttempts < 1) {
      throw new Error(`Assessment ${index}: maxAttempts must be a positive number`);
    }
    if (typeof assessment.passingScore !== 'number' || assessment.passingScore < 0 || assessment.passingScore > 100) {
      throw new Error(`Assessment ${index}: passingScore must be a number between 0 and 100`);
    }
    if (!['after_completion', 'immediately'].includes(assessment.showResults)) {
      throw new Error(`Assessment ${index}: showResults must be 'after_completion' or 'immediately'`);
    }
    if (typeof assessment.allowReview !== 'boolean') {
      throw new Error(`Assessment ${index}: allowReview must be a boolean`);
    }
    if (!['draft', 'published', 'archived'].includes(assessment.status)) {
      throw new Error(`Assessment ${index}: status must be 'draft', 'published', or 'archived'`);
    }
    if (!['simulation', 'mixed'].includes(assessment.type)) {
      throw new Error(`Assessment ${index}: type must be 'simulation' or 'mixed'`);
    }
  });

  return data as ImportData;
}

// Main import functions
async function importUsers(apiClient: APIClient, users: UserImportData[]): Promise<Map<string, string>> {
  console.log(`📝 Importing ${users.length} users...`);
  const userIdMap = new Map<string, string>();

  for (const user of users) {
    try {
      const createdUser = await apiClient.createUser(user);
      userIdMap.set(user.email, createdUser.id);
      console.log(`✅ Created user: ${user.email} (${createdUser.id})`);
    } catch (error) {
      console.error(`❌ Failed to create user ${user.email}:`, error);
      throw error;
    }
  }

  return userIdMap;
}

async function importScenarios(apiClient: APIClient, scenarios: ScenarioImportData[], userIdMap: Map<string, string>): Promise<Map<string, string>> {
  console.log(`🎬 Importing ${scenarios.length} scenarios...`);
  const scenarioIdMap = new Map<string, string>();

  for (const scenario of scenarios) {
    try {
      // Set createdBy if not provided
      const scenarioData = {
        ...scenario,
        createdBy: scenario.createdBy || CONFIG.DEFAULT_USER_ID,
      };

      const createdScenario = await apiClient.createScenario(scenarioData);
      scenarioIdMap.set(scenario.id || scenario.title, createdScenario.id);
      console.log(`✅ Created scenario: ${scenario.title} (${createdScenario.id})`);

      // Import hotspots for this scenario
      if (scenario.hotspots && scenario.hotspots.length > 0) {
        console.log(`  🔥 Importing ${scenario.hotspots.length} hotspots for scenario: ${scenario.title}`);
        
        for (const hotspot of scenario.hotspots) {
          try {
            const createdHotspot = await apiClient.createHotspot(createdScenario.id, hotspot);
            console.log(`    ✅ Created hotspot: ${hotspot.title}`);
          } catch (error) {
            console.error(`    ❌ Failed to create hotspot ${hotspot.title}:`, error);
            // Continue with other hotspots
          }
        }
      }
    } catch (error) {
      console.error(`❌ Failed to create scenario ${scenario.title}:`, error);
      throw error;
    }
  }

  return scenarioIdMap;
}

async function importAssessments(apiClient: APIClient, assessments: AssessmentImportData[], scenarioIdMap: Map<string, string>): Promise<void> {
  console.log(`📊 Importing ${assessments.length} assessments...`);

  for (const assessment of assessments) {
    try {
      // Process scenarios if they exist
      if (assessment.scenarios && assessment.scenarios.length > 0) {
        console.log(`  📋 Processing ${assessment.scenarios.length} scenarios for assessment: ${assessment.title}`);
        
        // Import scenarios first if they don't exist
        for (const scenario of assessment.scenarios) {
          if (!scenarioIdMap.has(scenario.id || scenario.title)) {
            try {
              const scenarioData = {
                ...scenario,
                createdBy: CONFIG.DEFAULT_USER_ID,
              };
              const createdScenario = await apiClient.createScenario(scenarioData);
              scenarioIdMap.set(scenario.id || scenario.title, createdScenario.id);
              console.log(`    ✅ Created scenario: ${scenario.title} (${createdScenario.id})`);

              // Import hotspots for this scenario
              if (scenario.hotspots && scenario.hotspots.length > 0) {
                console.log(`      🔥 Importing ${scenario.hotspots.length} hotspots for scenario: ${scenario.title}`);
                
                for (const hotspot of scenario.hotspots) {
                  try {
                    const createdHotspot = await apiClient.createHotspot(createdScenario.id, hotspot);
                    console.log(`        ✅ Created hotspot: ${hotspot.title}`);
                  } catch (error) {
                    console.error(`        ❌ Failed to create hotspot ${hotspot.title}:`, error);
                  }
                }
              }
            } catch (error) {
              console.error(`    ❌ Failed to create scenario ${scenario.title}:`, error);
            }
          }
        }
      }

      // Create the assessment
      const assessmentData = {
        ...assessment,
        createdBy: CONFIG.DEFAULT_USER_ID,
        // Convert date strings to Date objects if needed
        availableFrom: assessment.availableFrom ? new Date(assessment.availableFrom) : undefined,
        dueDate: assessment.dueDate ? new Date(assessment.dueDate) : undefined,
      };

      const createdAssessment = await apiClient.createAssessment(assessmentData);
      console.log(`✅ Created assessment: ${assessment.title} (${createdAssessment.id})`);

    } catch (error) {
      console.error(`❌ Failed to create assessment ${assessment.title}:`, error);
      throw error;
    }
  }
}

// Main execution function
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.error('❌ Error: Please provide a JSON file path');
    console.log('Usage: npm run import-data <path-to-json-file>');
    console.log('   or: tsx scripts/import-data.ts <path-to-json-file>');
    process.exit(1);
  }

  const jsonFilePath = args[0];
  
  if (!fs.existsSync(jsonFilePath)) {
    console.error(`❌ Error: File not found: ${jsonFilePath}`);
    process.exit(1);
  }

  try {
    console.log('🚀 Starting data import process...');
    console.log(`📁 Reading data from: ${jsonFilePath}`);

    // Read and parse JSON file
    const jsonData = fs.readFileSync(jsonFilePath, 'utf8');
    const importData = JSON.parse(jsonData);
    
    // Validate the data structure
    const validatedData = validateImportData(importData);
    console.log('✅ Data validation passed');

    // Initialize API client
    const apiClient = new APIClient(
      CONFIG.API_BASE_URL,
      CONFIG.DEFAULT_USER_ID,
      CONFIG.DEFAULT_USER_ROLE
    );

    // Import users first (if any)
    const userIdMap = new Map<string, string>();
    if (validatedData.users && validatedData.users.length > 0) {
      await importUsers(apiClient, validatedData.users);
    }

    // Import standalone scenarios (if any)
    const scenarioIdMap = new Map<string, string>();
    if (validatedData.scenarios && validatedData.scenarios.length > 0) {
      await importScenarios(apiClient, validatedData.scenarios, userIdMap);
    }

    // Import assessments (which may include scenarios)
    await importAssessments(apiClient, validatedData.assessments, scenarioIdMap);

    console.log('🎉 Data import completed successfully!');
    console.log(`📊 Summary:`);
    console.log(`   - Users: ${validatedData.users?.length || 0}`);
    console.log(`   - Standalone Scenarios: ${validatedData.scenarios?.length || 0}`);
    console.log(`   - Assessments: ${validatedData.assessments.length}`);

  } catch (error) {
    console.error('❌ Import failed:', error);
    process.exit(1);
  }
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { APIClient, ImportData, AssessmentImportData, ScenarioImportData, HotspotImportData };
