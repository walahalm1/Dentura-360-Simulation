/**
 * Simple test file to verify authentication functionality
 * This can be run in the browser console for testing
 */

import { AuthApi } from './auth-api';

export async function testAuthentication() {
  console.log('🧪 Testing Authentication System...');
  
  try {
    // Test 1: Check initial auth status
    console.log('1. Checking initial auth status...');
    const initialUser = await AuthApi.checkAuth();
    console.log('Initial user:', initialUser);
    
    // Test 2: Test login with demo credentials
    console.log('2. Testing login with demo credentials...');
    try {
      const loginResult = await AuthApi.login('instructor@dentura.edu', 'instructor123');
      console.log('Login successful:', loginResult);
    } catch (loginError) {
      console.log('Login failed (expected if demo users not in DB):', loginError);
    }
    
    // Test 3: Check auth status after login
    console.log('3. Checking auth status after login attempt...');
    const postLoginUser = await AuthApi.checkAuth();
    console.log('Post-login user:', postLoginUser);
    
    // Test 4: Test logout
    console.log('4. Testing logout...');
    await AuthApi.logout();
    console.log('Logout completed');
    
    // Test 5: Check auth status after logout
    console.log('5. Checking auth status after logout...');
    const postLogoutUser = await AuthApi.checkAuth();
    console.log('Post-logout user:', postLogoutUser);
    
    console.log('✅ Authentication test completed!');
    
  } catch (error) {
    console.error('❌ Authentication test failed:', error);
  }
}

// Export for browser console testing
if (typeof window !== 'undefined') {
  (window as any).testAuth = testAuthentication;
}
