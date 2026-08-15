

import { DashboardHeader } from "@/components/dashboard-header"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import Image from "next/image"
import type { NavigationItem } from "@/components/app-sidebar"

const navigation: NavigationItem[] = [
  {
    name: "Dashboard",
    href: "/instructor",
    icon: "LayoutDashboard",
    description: "Overview and quick actions",
  },

  {
    name: "Scenarios",
    href: "/instructor/scenarios",
    icon: "Video",
    description: "360° simulation management",
  },
  {
    name: "Assessments",
    href: "/instructor/assessments",
    icon: "FileText",
    description: "Configure and assign assessments",
  },
  {
    name: "Students-assessments",
    href: "/instructor/students-assessments",
    icon: "BarChart3",
    description: "Student performance insights",
  },
  {
    name: "Ratings",
    href: "/instructor/ratings",
    icon: "Star" as "Star",
    description: "View assessment ratings and feedback",
  }
] satisfies NavigationItem[]




export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <AppSidebar navigation={navigation} />
      <main className="w-full min-h-screen relative">
        {/* Background Image with Blur */}
        <div className="fixed inset-0 -z-10">
          <Image
            src="/dentura_hero.png"
            alt="Background"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-dentura-50/80 via-white/60 to-dentura-100/80 backdrop-blur-sm" />
        </div>
        
        {/* Header */}
        <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-200/50">
          <DashboardHeader />
        </div>
        
        {/* Content */}
        <div className="relative z-10 min-h-[calc(100vh-4rem)]">
          {children}
        </div>
      </main>
    </SidebarProvider>
  )
}