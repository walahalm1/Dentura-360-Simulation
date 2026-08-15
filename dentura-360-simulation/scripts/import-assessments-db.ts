#!/usr/bin/env tsx

/**
 * Assessment Import Script for Dentura 360 Simulation (Database Direct)
 * 
 * This script reads the aggregated data and creates assessments directly in the database.
 * It uses the same repository functions as the API but bypasses HTTP calls.
 * 
 * Usage:
 *   npm run import-assessments-db
 *   or
 *   tsx scripts/import-assessments-db.ts [data-file]
 */

import fs from 'fs';
import path from 'path';
import { AssessmentRepository } from '../lib/repositories';

// Configuration
const CONFIG = {
  DEFAULT_DATA_FILE: './scripts/aggregated-data.json',
  DEFAULT_USER_ID: 'system-import'
};

// Types
interface AssessmentData {
  id: string;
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
  availableFrom?: string;
  dueDate?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  tags?: string[];
  status: 'draft' | 'published' | 'archived';
  type: 'simulation' | 'mixed';
  scenarioCount?: number;
  scenarios?: ScenarioData[];
}

interface ScenarioData {
  id: string;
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
  createdAt?: string;
  updatedAt?: string;
  hotspots?: HotspotData[];
}

interface HotspotData {
  id: string;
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
  choices?: HotspotChoiceData[];
}

interface HotspotChoiceData {
  id: string;
  text: string;
  correct: boolean;
  explanation?: string;
}

interface AggregatedData {
  assessments: AssessmentData[];
  scenarios: ScenarioData[];
}

interface ImportResult {
  success: boolean;
  assessmentId?: string;
  error?: string;
  assessmentTitle: string;
}

// Utility functions
function loadAggregatedData(filePath: string): AggregatedData {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Data file not found: ${filePath}`);
  }

  console.log(`📂 Loading aggregated data from: ${filePath}`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  if (!data.assessments || !Array.isArray(data.assessments)) {
    throw new Error('Invalid data format: assessments array not found');
  }

  console.log(`✅ Loaded ${data.assessments.length} assessments`);
  return data;
}

function transformAssessmentForDB(assessment: AssessmentData): any {
  // Transform the assessment data to match database expectations
  return {
    title: assessment.title,
    description: assessment.description,
    category: assessment.category,
    difficulty: assessment.difficulty,
    timeLimit: assessment.timeLimit,
    maxAttempts: assessment.maxAttempts,
    passingScore: assessment.passingScore,
    showResults: assessment.showResults,
    allowReview: assessment.allowReview,
    adaptiveEnabled: assessment.adaptiveEnabled || false,
    adaptiveDifficultyAdjustment: assessment.adaptiveDifficultyAdjustment || false,
    adaptivePersonalizedFeedback: assessment.adaptivePersonalizedFeedback || false,
    adaptiveSequencing: assessment.adaptiveSequencing || false,
    availableFrom: assessment.availableFrom,
    dueDate: assessment.dueDate,
    tags: assessment.tags || [],
    status: assessment.status,
    type: assessment.type,
    scenarios: assessment.scenarios?.map(scenario => ({
      title: scenario.title,
      description: scenario.description,
      category: scenario.category,
      difficulty: scenario.difficulty,
      type: scenario.type,
      estimatedDuration: scenario.estimatedDuration,
      totalPoints: scenario.totalPoints,
      tags: scenario.tags || [],
      isPublished: scenario.isPublished || false,
      mediaUrl: scenario.mediaUrl,
      hotspots: scenario.hotspots?.map(hotspot => ({
        title: hotspot.title,
        content: hotspot.content,
        type: hotspot.type,
        position: hotspot.position,
        points: hotspot.points,
        questionId: hotspot.questionId,
        pictureUrl: hotspot.pictureUrl,
        choices: hotspot.choices?.map(choice => ({
          text: choice.text,
          correct: choice.correct,
          explanation: choice.explanation
        }))
      }))
    }))
  };
}

async function createAssessmentInDB(assessment: AssessmentData, userId: string): Promise<ImportResult> {
  try {
    console.log(`🔄 Creating assessment: "${assessment.title}"`);
    
    const payload = transformAssessmentForDB(assessment);
    const result = await AssessmentRepository.createWithScenarios({
      ...payload,
      createdBy: userId
    });

    console.log(`✅ Successfully created assessment: "${assessment.title}" (ID: ${result.id})`);
    
    return {
      success: true,
      assessmentId: result.id,
      assessmentTitle: assessment.title
    };

  } catch (error) {
    console.error(`❌ Failed to create assessment "${assessment.title}":`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
      assessmentTitle: assessment.title
    };
  }
}

async function importAssessments(data: AggregatedData, userId: string): Promise<ImportResult[]> {
  const results: ImportResult[] = [];
  
  console.log(`\n🚀 Starting import of ${data.assessments.length} assessments...`);
  
  for (let i = 0; i < data.assessments.length; i++) {
    const assessment = data.assessments[i];
    console.log(`\n📋 Processing assessment ${i + 1}/${data.assessments.length}`);
    
    const result = await createAssessmentInDB(assessment, userId);
    results.push(result);
    
    // Add a small delay between requests to avoid overwhelming the database
    if (i < data.assessments.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  
  return results;
}

function generateReport(results: ImportResult[]): void {
  console.log('\n📊 Import Report:');
  console.log('='.repeat(50));
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  
  console.log(`✅ Successful imports: ${successful.length}`);
  console.log(`❌ Failed imports: ${failed.length}`);
  console.log(`📈 Success rate: ${Math.round((successful.length / results.length) * 100)}%`);
  
  if (successful.length > 0) {
    console.log('\n✅ Successfully imported assessments:');
    successful.forEach(result => {
      console.log(`   - ${result.assessmentTitle} (ID: ${result.assessmentId})`);
    });
  }
  
  if (failed.length > 0) {
    console.log('\n❌ Failed imports:');
    failed.forEach(result => {
      console.log(`   - ${result.assessmentTitle}: ${result.error}`);
    });
  }
  
  console.log('\n' + '='.repeat(50));
}

// Main execution function
async function main() {
  try {
    // Get data file path from command line arguments
    const dataFilePath = process.argv[2] || CONFIG.DEFAULT_DATA_FILE;
    
    console.log('🚀 Starting assessment import process (Database Direct)...');
    console.log(`📁 Data file: ${dataFilePath}`);
    console.log(`👤 User ID: ${CONFIG.DEFAULT_USER_ID}`);
    
    // Load aggregated data
    const data = loadAggregatedData(dataFilePath);
    
    // Import assessments
    const results = await importAssessments(data, CONFIG.DEFAULT_USER_ID);
    
    // Generate report
    generateReport(results);
    
    // Exit with appropriate code
    const hasFailures = results.some(r => !r.success);
    if (hasFailures) {
      console.log('\n⚠️  Import completed with some failures');
      process.exit(1);
    } else {
      console.log('\n🎉 All assessments imported successfully!');
      process.exit(0);
    }
    
  } catch (error) {
    console.error('❌ Import process failed:', error);
    process.exit(1);
  }
}

// Run the script
main().catch(console.error);

export { importAssessments, transformAssessmentForDB, ImportResult };
