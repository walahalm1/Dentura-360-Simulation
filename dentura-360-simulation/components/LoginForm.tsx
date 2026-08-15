"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { loginUser, clearError } from "@/store/authSlice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2, GraduationCap, UserCheck, Terminal } from "lucide-react"
import Link from "next/link"


export default function LoginForm() {
const [email, setEmail] = useState("")
const [password, setPassword] = useState("")
const [validationError, setValidationError] = useState("")

const dispatch = useAppDispatch()
const router = useRouter()
const { isLoading, isAuthenticated, user, error } = useAppSelector((state) => state.auth)

useEffect(() => {
  if (isAuthenticated && user) {
    if (user.role === "instructor") {
      router.push("/instructor/")
    } else if (user.role === "student") {
      router.push("/student")
    } else if (user.role === "admin") {
      router.push("/instructor")
    } else {
      router.push("/")
    }
  }
}, [isAuthenticated, user, router])

const clearErrors = () => {
  setValidationError("")
  dispatch(clearError())
}

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  
  // Clear any existing errors
  clearErrors()

  // Client-side validation
  if (!email || !password) {
    setValidationError("Please fill in all fields")
    return
  }

  if (!email.includes("@")) {
    setValidationError("Please enter a valid email address")
    return
  }

  try {
    await dispatch(loginUser({ email, password })).unwrap()
  } catch (err) {
    // Error is now handled by Redux store
    console.error('Login failed:', err)
  }
}

return (
  <div>
<form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={clearErrors}
                placeholder="Enter your email"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={clearErrors}
                placeholder="Enter your password"
                disabled={isLoading}
              />
            </div>

            {(error || validationError) && (
              <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                  {validationError || error}
                </AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <Link href="/signup" className="text-blue-600 hover:underline">
                Create an account
              </Link>
            </p>
          </div>

          </div>
)
}