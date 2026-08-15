/**
 * Authentication API Client
 * Handles login, register, logout, and token management
 */

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  profileImageUrl?: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface RegisterResponse {
  message: string;
  user: AuthUser;
}

/**
 * Token management utilities
 */
export class TokenManager {
  private static readonly TOKEN_KEY = 'auth_token';
  private static readonly USER_KEY = 'auth_user';

  static async setToken(token: string): Promise<void> {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.TOKEN_KEY, token);
    // Also set as httpOnly cookie via API call for middleware
    await this.setCookieToken(token);
  }

  static getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(this.TOKEN_KEY);
  }

  static removeToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    // Remove cookie via API call
    this.removeCookieToken();
  }

  static setUser(user: AuthUser): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  static getUser(): AuthUser | null {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem(this.USER_KEY);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  private static async setCookieToken(token: string): Promise<void> {
    try {
      const response = await fetch('/api/auth/set-cookie', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to set cookie: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to set auth cookie:', error);
      throw error; // Re-throw to ensure login fails if cookie setting fails
    }
  }

  private static async removeCookieToken(): Promise<void> {
    try {
      await fetch('/api/auth/remove-cookie', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Failed to remove auth cookie:', error);
    }
  }
}

/**
 * Authentication API client
 */
export class AuthApi {
  /**
   * Login a user
   */
  static async login(email: string, password: string): Promise<LoginResponse> {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        let errorMessage = 'Login failed';
        
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          // If response is not JSON, use status-based messages
          switch (response.status) {
            case 400:
              errorMessage = 'Invalid email or password format';
              break;
            case 401:
              errorMessage = 'Invalid email or password';
              break;
            case 403:
              errorMessage = 'Account is disabled';
              break;
            case 404:
              errorMessage = 'User not found';
              break;
            case 500:
              errorMessage = 'Server error. Please try again later';
              break;
            default:
              errorMessage = `Login failed (${response.status})`;
          }
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json() as LoginResponse;

      // Store token and user data - wait for cookie to be set
      await TokenManager.setToken(data.token);
      TokenManager.setUser(data.user);

      return data;
    } catch (error) {
      console.error('Login error:', error);
      
      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error. Please check your connection and try again.');
      }
      
      // Re-throw other errors
      throw error;
    }
  }

  /**
   * Register a new user
   */
  static async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
  }): Promise<RegisterResponse> {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        let errorMessage = 'Registration failed';
        
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          // If response is not JSON, use status-based messages
          switch (response.status) {
            case 400:
              errorMessage = 'Invalid registration data';
              break;
            case 409:
              errorMessage = 'Email already exists';
              break;
            case 500:
              errorMessage = 'Server error. Please try again later';
              break;
            default:
              errorMessage = `Registration failed (${response.status})`;
          }
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json() as RegisterResponse;
      return data;
    } catch (error) {
      console.error('Registration error:', error);
      
      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error. Please check your connection and try again.');
      }
      
      // Re-throw other errors
      throw error;
    }
  }

  /**
   * Logout the current user
   */
  static async logout(): Promise<void> {
    TokenManager.removeToken();
  }

  /**
   * Check if user is authenticated and get current user
   */
  static async checkAuth(): Promise<AuthUser | null> {
    try {
      const token = TokenManager.getToken();
      
      if (!token) {
        return null;
      }

      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        // Token is invalid, remove it
        TokenManager.removeToken();
        return null;
      }

      const data = await response.json();
      TokenManager.setUser(data.user);
      return data.user;
    } catch (error) {
      console.error('Auth check error:', error);
      TokenManager.removeToken();
      return null;
    }
  }

  /**
   * Get current user from storage (without API call)
   */
  static getCurrentUser(): AuthUser | null {
    return TokenManager.getUser();
  }

  /**
   * Check if user is authenticated (has valid token)
   */
  static isAuthenticated(): boolean {
    return !!TokenManager.getToken();
  }
}

export default AuthApi;
