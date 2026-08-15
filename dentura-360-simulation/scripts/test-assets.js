#!/usr/bin/env node

/**
 * Test script to verify asset access and logging
 */

const http = require('http');

const testUrls = [
  'http://localhost:3000/360-assets/clinic_360.mp4',
  'http://localhost:3000/api/assets/clinic_360.mp4',
  'http://localhost:3000/360-assets/360_Dental_Program_2.mp4',
  'http://localhost:3000/api/assets/360_Dental_Program_2.mp4'
];

async function testUrl(url) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    const req = http.get(url, (res) => {
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      console.log(`✅ ${url}`);
      console.log(`   Status: ${res.statusCode}`);
      console.log(`   Content-Type: ${res.headers['content-type']}`);
      console.log(`   Content-Length: ${res.headers['content-length'] || 'unknown'}`);
      console.log(`   Duration: ${duration}ms`);
      console.log(`   Cache-Control: ${res.headers['cache-control'] || 'none'}`);
      console.log('');
      
      resolve({ success: true, status: res.statusCode, duration });
    });
    
    req.on('error', (err) => {
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      console.log(`❌ ${url}`);
      console.log(`   Error: ${err.message}`);
      console.log(`   Duration: ${duration}ms`);
      console.log('');
      
      resolve({ success: false, error: err.message, duration });
    });
    
    req.setTimeout(5000, () => {
      req.destroy();
      resolve({ success: false, error: 'Timeout', duration: 5000 });
    });
  });
}

async function runTests() {
  console.log('🧪 Testing asset access and logging...\n');
  
  for (const url of testUrls) {
    await testUrl(url);
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  console.log('✨ Test completed! Check your server logs for middleware output.');
}

runTests().catch(console.error);
