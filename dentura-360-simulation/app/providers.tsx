"use client"

import type React from "react"
import { useEffect } from "react"
import { Provider } from "react-redux"
import { store } from "@/store/store"
import { initializeAuth } from "@/store/authSlice"

function AuthInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize authentication on app start
    store.dispatch(initializeAuth())
  }, [])

  return <>{children}</>
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthInitializer>
        {children}
      </AuthInitializer>
    </Provider>
  )
}