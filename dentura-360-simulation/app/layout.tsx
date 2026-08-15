import type React from "react"
import type { Metadata } from "next"

import "./globals.css"
import { Providers } from "./providers"
import { Toaster } from "@/components/ui/toaster"



export const metadata: Metadata = {
  title: "Dentura 360° Medical Simulation",
  description: "Interactive 360° virtual reality medical training platform",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
        <Toaster />

      </body>
    </html>
  )
}
