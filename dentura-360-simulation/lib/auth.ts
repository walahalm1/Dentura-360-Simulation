import { AuthApi, type AuthUser } from './auth-api';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "instructor" | "student" | "admin";
  profileImageUrl?: string;
  createdAt?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * Convert AuthUser to User format for compatibility
 */
function convertAuthUserToUser(authUser: AuthUser): User {
  return {
    id: authUser.id,
    email: authUser.email,
    firstName: authUser.firstName,
    lastName: authUser.lastName,
    role: authUser.role as "instructor" | "student" | "admin",
    profileImageUrl: authUser.profileImageUrl,
  };
}

/**
 * Authentication Service using real API endpoints
 */
export class AuthService {
  static async login(email: string, password: string): Promise<User> {
    try {
      const response = await AuthApi.login(email, password);
      return convertAuthUserToUser(response.user);
    } catch (error) {
      // Re-throw the error with proper message
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      throw new Error(errorMessage);
    }
  }

  static async logout(): Promise<void> {
    await AuthApi.logout();
  }

  static getCurrentUser(): User | null {
    const authUser = AuthApi.getCurrentUser();
    return authUser ? convertAuthUserToUser(authUser) : null;
  }

  static async checkAuth(): Promise<User | null> {
    try {
      const authUser = await AuthApi.checkAuth();
      return authUser ? convertAuthUserToUser(authUser) : null;
    } catch (error) {
      return null;
    }
  }

  static isAuthenticated(): boolean {
    return AuthApi.isAuthenticated();
  }

  static async register(
    email: string, 
    password: string, 
    firstName: string,
    lastName: string,
    role: "instructor" | "student" = "student"
  ): Promise<User> {
    try {
      const response = await AuthApi.register({
        email,
        password,
        firstName,
        lastName,
        role,
      });
      
      return convertAuthUserToUser(response.user);
    } catch (error) {
      // Re-throw the error with proper message
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      throw new Error(errorMessage);
    }
  }
}