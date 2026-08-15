#!/usr/bin/env node

/**
 * Simple log monitor for development
 * Run this script to monitor middleware and API logs in real-time
 */

const { spawn } = require('child_process');

console.log('🔍 Starting log monitor for Dentura 360 Simulation...\n');

// Start the Next.js development server with log monitoring
const nextProcess = spawn('npm', ['run', 'dev'], {
  stdio: 'pipe',
  shell: true
});

// Monitor stdout for logs
nextProcess.stdout.on('data', (data) => {
  const output = data.toString();
  
  // Filter and highlight middleware logs
  if (output.includes('[Middleware]') || output.includes('[API Assets]')) {
    console.log(`📝 ${new Date().toISOString()}: ${output.trim()}`);
  } else if (output.includes('ready') || output.includes('started')) {
    console.log(`🚀 ${output.trim()}`);
  }
});

// Monitor stderr for errors
nextProcess.stderr.on('data', (data) => {
  const output = data.toString();
  if (output.includes('error') || output.includes('Error')) {
    console.log(`❌ ${output.trim()}`);
  }
});

// Handle process exit
nextProcess.on('close', (code) => {
  console.log(`\n🛑 Process exited with code ${code}`);
});

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n🛑 Stopping log monitor...');
  nextProcess.kill('SIGINT');
  process.exit(0);
});

console.log('📊 Monitoring logs... Press Ctrl+C to stop\n');
