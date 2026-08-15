#!/usr/bin/env tsx

/**
 * Data Aggregation Script for Dentura 360 Simulation
 * 
 * This script collects data from separate model files in the bank directory
 * and creates a single nested JSON file with proper relationships.
 * 
 * Usage:
 *   npm run aggregate-data
 *   or
 *   tsx scripts/aggregate-data.ts
 */

import fs from 'fs';
import path from 'path';

// Types for the aggregated data structure
interface AggregatedData {
  assessments: AssessmentData[];
  scenarios: ScenarioData[];
  users?: UserData[];
}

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

interface UserData {
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'instructor' | 'student';
  password?: string;
}

interface AssessmentScenario {
  assessmentId: string;
  scenarioId: string;
  scenarioOrder: number;
}

// Configuration
const CONFIG = {
  BANK_DIR: './scripts/bank',
  OUTPUT_FILE: './scripts/aggregated-data.json',
  BACKUP_FILE: './scripts/aggregated-data-backup.json'
};

// Utility functions
function createBackup(): void {
  if (fs.existsSync(CONFIG.OUTPUT_FILE)) {
    fs.copyFileSync(CONFIG.OUTPUT_FILE, CONFIG.BACKUP_FILE);
    console.log(`📁 Created backup: ${CONFIG.BACKUP_FILE}`);
  }
}

function loadBankData(): {
  assessments: any[];
  scenarios: any[];
  hotspots: any[];
  assessmentScenarios: any[];
  hotspotChoices: any[];
} {
  const bankPath = path.resolve(CONFIG.BANK_DIR);
  
  if (!fs.existsSync(bankPath)) {
    throw new Error(`Bank directory not found: ${bankPath}`);
  }

  console.log(`📂 Loading data from: ${bankPath}`);

  // Load assessments
  const assessmentsPath = path.join(bankPath, 'Assessments.js');
  const assessmentsContent = fs.readFileSync(assessmentsPath, 'utf8');
  
  // Extract the array from the export statement
  // First, try to find the array content
  const arrayStart = assessmentsContent.indexOf('[');
  const arrayEnd = assessmentsContent.lastIndexOf(']');
  
  if (arrayStart === -1 || arrayEnd === -1 || arrayEnd <= arrayStart) {
    console.error('Could not find array brackets in:', assessmentsPath);
    console.error('File content preview:', assessmentsContent.substring(0, 200));
    throw new Error('Could not parse assessments data');
  }
  
  const arrayContent = assessmentsContent.substring(arrayStart, arrayEnd + 1);
  
  let assessments;
  try {
    assessments = JSON.parse(arrayContent);
  } catch (parseError) {
    console.error('JSON parse error for assessments:', parseError);
    console.error('Extracted content:', arrayContent.substring(0, 200));
    throw new Error('Could not parse assessments JSON');
  }

  // Load scenarios
  const scenariosPath = path.join(bankPath, 'Scenarios.js');
  const scenariosContent = fs.readFileSync(scenariosPath, 'utf8');
  const scenariosArrayStart = scenariosContent.indexOf('[');
  const scenariosArrayEnd = scenariosContent.lastIndexOf(']');
  const scenariosArrayContent = scenariosContent.substring(scenariosArrayStart, scenariosArrayEnd + 1);
  const scenarios = JSON.parse(scenariosArrayContent);

  // Load hotspots
  const hotspotsPath = path.join(bankPath, 'Hotspots.js');
  const hotspotsContent = fs.readFileSync(hotspotsPath, 'utf8');
  const hotspotsArrayStart = hotspotsContent.indexOf('[');
  const hotspotsArrayEnd = hotspotsContent.lastIndexOf(']');
  const hotspotsArrayContent = hotspotsContent.substring(hotspotsArrayStart, hotspotsArrayEnd + 1);
  const hotspots = JSON.parse(hotspotsArrayContent);

  // Load assessment scenarios
  const assessmentScenariosPath = path.join(bankPath, 'AssessmentScenarios.js');
  const assessmentScenariosContent = fs.readFileSync(assessmentScenariosPath, 'utf8');
  const assessmentScenariosArrayStart = assessmentScenariosContent.indexOf('[');
  const assessmentScenariosArrayEnd = assessmentScenariosContent.lastIndexOf(']');
  const assessmentScenariosArrayContent = assessmentScenariosContent.substring(assessmentScenariosArrayStart, assessmentScenariosArrayEnd + 1);
  const assessmentScenarios = JSON.parse(assessmentScenariosArrayContent);

  // Load hotspot choices
  const hotspotChoicesPath = path.join(bankPath, 'HotspotChoices.js');
  const hotspotChoicesContent = fs.readFileSync(hotspotChoicesPath, 'utf8');
  const hotspotChoicesArrayStart = hotspotChoicesContent.indexOf('[');
  const hotspotChoicesArrayEnd = hotspotChoicesContent.lastIndexOf(']');
  const hotspotChoicesArrayContent = hotspotChoicesContent.substring(hotspotChoicesArrayStart, hotspotChoicesArrayEnd + 1);
  const hotspotChoices = JSON.parse(hotspotChoicesArrayContent);

  console.log(`✅ Loaded data:`);
  console.log(`   - Assessments: ${assessments.length}`);
  console.log(`   - Scenarios: ${scenarios.length}`);
  console.log(`   - Hotspots: ${hotspots.length}`);
  console.log(`   - Assessment Scenarios: ${assessmentScenarios.length}`);
  console.log(`   - Hotspot Choices: ${hotspotChoices.length}`);

  return {
    assessments,
    scenarios,
    hotspots,
    assessmentScenarios,
    hotspotChoices
  };
}

function aggregateData(bankData: {
  assessments: any[];
  scenarios: any[];
  hotspots: any[];
  assessmentScenarios: any[];
  hotspotChoices: any[];
}): AggregatedData {
  const { assessments, scenarios, hotspots, assessmentScenarios, hotspotChoices } = bankData;

  // Create maps for efficient lookups
  const scenarioMap = new Map(scenarios.map(s => [s.id, s]));
  const hotspotMap = new Map(hotspots.map(h => [h.id, h]));
  const choiceMap = new Map<string, any[]>();
  
  // Group choices by hotspot ID
  hotspotChoices.forEach(choice => {
    if (!choiceMap.has(choice.hotspotId)) {
      choiceMap.set(choice.hotspotId, []);
    }
    choiceMap.get(choice.hotspotId)!.push(choice);
  });

  // Group hotspots by scenario ID
  const hotspotsByScenario = new Map<string, any[]>();
  hotspots.forEach(hotspot => {
    if (!hotspotsByScenario.has(hotspot.scenarioId)) {
      hotspotsByScenario.set(hotspot.scenarioId, []);
    }
    hotspotsByScenario.get(hotspot.scenarioId)!.push(hotspot);
  });

  // Group assessment scenarios by assessment ID
  const scenariosByAssessment = new Map<string, any[]>();
  assessmentScenarios.forEach(assessScenario => {
    if (!scenariosByAssessment.has(assessScenario.assessmentId)) {
      scenariosByAssessment.set(assessScenario.assessmentId, []);
    }
    scenariosByAssessment.get(assessScenario.assessmentId)!.push(assessScenario);
  });

  // Process scenarios with their hotspots and choices
  const processedScenarios: ScenarioData[] = scenarios.map(scenario => {
    const scenarioHotspots = hotspotsByScenario.get(scenario.id) || [];
    
    const processedHotspots: HotspotData[] = scenarioHotspots.map(hotspot => {
      const choices = choiceMap.get(hotspot.id) || [];
      
      return {
        id: hotspot.id,
        title: hotspot.title,
        content: hotspot.content,
        type: hotspot.type,
        position: {
          yaw: hotspot.yaw || 0,
          pitch: hotspot.pitch || 0
        },
        points: hotspot.points,
        questionId: hotspot.questionId,
        pictureUrl: hotspot.pictureUrl,
        choices: choices.map(choice => ({
          id: choice.id,
          text: choice.text,
          correct: choice.isCorrect || choice.correct || false,
          explanation: choice.explanation
        }))
      };
    });

    return {
      id: scenario.id,
      title: scenario.title,
      description: scenario.description,
      category: scenario.category,
      difficulty: scenario.difficulty,
      type: scenario.type,
      estimatedDuration: scenario.estimatedDuration,
      totalPoints: scenario.totalPoints,
      tags: scenario.tags,
      isPublished: scenario.isPublished,
      mediaUrl: scenario.mediaUrl,
      createdAt: scenario.createdAt,
      updatedAt: scenario.updatedAt,
      hotspots: processedHotspots
    };
  });

  // Process assessments with their scenarios
  const processedAssessments: AssessmentData[] = assessments.map(assessment => {
    const assessmentScenarioIds = scenariosByAssessment.get(assessment.id) || [];
    
    // Get scenarios for this assessment, sorted by order
    const assessmentScenarios = assessmentScenarioIds
      .sort((a, b) => a.scenarioOrder - b.scenarioOrder)
      .map(assessScenario => {
        const scenario = scenarioMap.get(assessScenario.scenarioId);
        if (!scenario) return null;
        
        // Get hotspots for this scenario
        const scenarioHotspots = hotspotsByScenario.get(scenario.id) || [];
        
        const processedHotspots: HotspotData[] = scenarioHotspots.map(hotspot => {
          const choices = choiceMap.get(hotspot.id) || [];
          
          return {
            id: hotspot.id,
            title: hotspot.title,
            content: hotspot.content,
            type: hotspot.type,
            position: {
              yaw: hotspot.yaw || 0,
              pitch: hotspot.pitch || 0
            },
            points: hotspot.points,
            questionId: hotspot.questionId,
            pictureUrl: hotspot.pictureUrl,
            choices: choices.map(choice => ({
              id: choice.id,
              text: choice.text,
              correct: choice.isCorrect || choice.correct || false,
              explanation: choice.explanation
            }))
          };
        });

        return {
          id: scenario.id,
          title: scenario.title,
          description: scenario.description,
          category: scenario.category,
          difficulty: scenario.difficulty,
          type: scenario.type,
          estimatedDuration: scenario.estimatedDuration,
          totalPoints: scenario.totalPoints,
          tags: scenario.tags,
          isPublished: scenario.isPublished,
          mediaUrl: scenario.mediaUrl,
          createdAt: scenario.createdAt,
          updatedAt: scenario.updatedAt,
          hotspots: processedHotspots
        };
      })
      .filter(Boolean) as ScenarioData[];

    return {
      id: assessment.id,
      title: assessment.title,
      description: assessment.description,
      category: assessment.category,
      difficulty: assessment.difficulty,
      timeLimit: assessment.timeLimit,
      maxAttempts: assessment.maxAttempts,
      passingScore: assessment.passingScore,
      showResults: assessment.showResults,
      allowReview: assessment.allowReview,
      adaptiveEnabled: assessment.adaptiveEnabled,
      adaptiveDifficultyAdjustment: assessment.adaptiveDifficultyAdjustment,
      adaptivePersonalizedFeedback: assessment.adaptivePersonalizedFeedback,
      adaptiveSequencing: assessment.adaptiveSequencing,
      availableFrom: assessment.availableFrom,
      dueDate: assessment.dueDate,
      createdBy: assessment.createdBy,
      createdAt: assessment.createdAt,
      updatedAt: assessment.updatedAt,
      tags: assessment.tags,
      status: assessment.status,
      type: assessment.type,
      scenarioCount: assessment.scenarioCount,
      scenarios: assessmentScenarios
    };
  });

  return {
    assessments: processedAssessments,
    scenarios: processedScenarios
  };
}

function validateAggregatedData(data: AggregatedData): void {
  console.log('🔍 Validating aggregated data...');

  // Validate assessments
  data.assessments.forEach((assessment, index) => {
    if (!assessment.id || !assessment.title) {
      throw new Error(`Assessment ${index}: Missing required fields (id, title)`);
    }
    
    if (assessment.scenarios) {
      assessment.scenarios.forEach((scenario, sIndex) => {
        if (!scenario.id || !scenario.title) {
          throw new Error(`Assessment ${index}, Scenario ${sIndex}: Missing required fields (id, title)`);
        }
        
        if (scenario.hotspots) {
          scenario.hotspots.forEach((hotspot, hIndex) => {
            if (!hotspot.id || !hotspot.title) {
              throw new Error(`Assessment ${index}, Scenario ${sIndex}, Hotspot ${hIndex}: Missing required fields (id, title)`);
            }
            
            if (hotspot.choices) {
              hotspot.choices.forEach((choice, cIndex) => {
                if (!choice.id || !choice.text) {
                  throw new Error(`Assessment ${index}, Scenario ${sIndex}, Hotspot ${hIndex}, Choice ${cIndex}: Missing required fields (id, text)`);
                }
              });
            }
          });
        }
      });
    }
  });

  console.log('✅ Data validation passed');
}

function generateStatistics(data: AggregatedData): void {
  console.log('\n📊 Aggregated Data Statistics:');
  console.log(`   - Total Assessments: ${data.assessments.length}`);
  console.log(`   - Total Scenarios: ${data.scenarios.length}`);
  
  let totalHotspots = 0;
  let totalChoices = 0;
  
  data.assessments.forEach(assessment => {
    if (assessment.scenarios) {
      assessment.scenarios.forEach(scenario => {
        if (scenario.hotspots) {
          totalHotspots += scenario.hotspots.length;
          scenario.hotspots.forEach(hotspot => {
            if (hotspot.choices) {
              totalChoices += hotspot.choices.length;
            }
          });
        }
      });
    }
  });
  
  data.scenarios.forEach(scenario => {
    if (scenario.hotspots) {
      totalHotspots += scenario.hotspots.length;
      scenario.hotspots.forEach(hotspot => {
        if (hotspot.choices) {
          totalChoices += hotspot.choices.length;
        }
      });
    }
  });
  
  console.log(`   - Total Hotspots: ${totalHotspots}`);
  console.log(`   - Total Choices: ${totalChoices}`);
  
  // Assessment breakdown
  console.log('\n📋 Assessment Breakdown:');
  data.assessments.forEach(assessment => {
    const scenarioCount = assessment.scenarios?.length || 0;
    const hotspotCount = assessment.scenarios?.reduce((total, scenario) => 
      total + (scenario.hotspots?.length || 0), 0) || 0;
    console.log(`   - ${assessment.title}: ${scenarioCount} scenarios, ${hotspotCount} hotspots`);
  });
}

// Main execution function
async function main() {
  try {
    console.log('🚀 Starting data aggregation process...');
    console.log('Current working directory:', process.cwd());
    console.log('Bank directory path:', path.resolve(CONFIG.BANK_DIR));
    
    // Create backup if output file exists
    createBackup();
    
    // Load data from bank directory
    console.log('📂 Loading data from bank directory...');
    const bankData = loadBankData();
    
    // Aggregate the data
    console.log('🔄 Aggregating data with relationships...');
    const aggregatedData = aggregateData(bankData);
    
    // Validate the aggregated data
    validateAggregatedData(aggregatedData);
    
    // Generate statistics
    generateStatistics(aggregatedData);
    
    // Write the aggregated data to file
    const outputPath = path.resolve(CONFIG.OUTPUT_FILE);
    console.log('💾 Writing aggregated data to file...');
    fs.writeFileSync(outputPath, JSON.stringify(aggregatedData, null, 2));
    
    console.log(`\n✅ Data aggregation completed successfully!`);
    console.log(`📁 Output file: ${outputPath}`);
    console.log(`📁 Backup file: ${path.resolve(CONFIG.BACKUP_FILE)}`);
    
    // Show file size
    const stats = fs.statSync(outputPath);
    const fileSizeKB = Math.round(stats.size / 1024);
    console.log(`📊 File size: ${fileSizeKB} KB`);
    
  } catch (error) {
    console.error('❌ Aggregation failed:', error);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

// Run the script
main().catch(console.error);

export { aggregateData, AggregatedData, AssessmentData, ScenarioData, HotspotData, HotspotChoiceData };
