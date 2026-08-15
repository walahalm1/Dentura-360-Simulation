import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import { AuthService, type AuthState } from "@/lib/auth"

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
}

// Async thunks for authentication actions
export const loginUser = createAsyncThunk(
  "auth/login",
  async ({ email, password }: { email: string; password: string }) => {
    return await AuthService.login(email, password)
  },
)

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  await AuthService.logout()
})

export const registerUser = createAsyncThunk(
  "auth/register",
  async ({
    email,
    password,
    firstName,
    lastName,
    role,
  }: {
    email: string
    password: string
    firstName: string
    lastName: string
    role: "instructor" | "student"
  }) => {
    return await AuthService.register(email, password, firstName, lastName, role)
  },
)

export const initializeAuth = createAsyncThunk("auth/initialize", async () => {
  // Try to get user from storage first for immediate UI update
  const storedUser = AuthService.getCurrentUser()
  if (storedUser) {
    return storedUser
  }
  
  // If no stored user, check with API
  return await AuthService.checkAuth()
})

export const checkAuthStatus = createAsyncThunk("auth/checkStatus", async () => {
  return await AuthService.checkAuth()
})

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearAuth: (state) => {
      state.user = null
      state.isAuthenticated = false
      state.error = null
      state.isLoading = false
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload
        state.isAuthenticated = true
        state.error = null
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false
        state.user = null
        state.isAuthenticated = false
        state.error = action.error.message || 'Login failed'
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.isAuthenticated = false
        state.isLoading = false
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload
        state.isAuthenticated = true
        state.error = null
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message || 'Registration failed'
      })
      // Initialize
      .addCase(initializeAuth.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload
          state.isAuthenticated = true
        }
        state.isLoading = false
      })
      // Check auth status
      .addCase(checkAuthStatus.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload
          state.isAuthenticated = true
        } else {
          state.user = null
          state.isAuthenticated = false
        }
      })
      .addCase(checkAuthStatus.rejected, (state) => {
        state.user = null
        state.isAuthenticated = false
      })
  },
})

export const { clearError, clearAuth } = authSlice.actions
export default authSlice.reducer
