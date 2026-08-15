"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAppSelector } from "@/store/hooks";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users, BookOpen, BarChart3, Settings, Plus, FileText, CheckCircle2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";

export default function InstructorDashboard() {
  const { user } = useAppSelector((state) => state.auth)
  const [overview, setOverview] = useState({
    totalStudents: 0,
    activeStudents: 0,
    totalAssessments: 0,
    completedAssessments: 0,
    averageClassScore: 0,
    totalTimeSpent: 0,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true
    const fetchAnalytics = async () => {
      try {
        setLoading(true)
        setError(null)
        // Use direct fetch to include role headers expected by the API route
        const res = await fetch(`/api/analytics/instructor?timeRange=30d`, {
          headers: {
            "x-user-id": (user as any)?.id ?? "",
            "x-user-role": (user as any)?.role ?? "instructor",
          },
        })
        if (!res.ok) throw new Error(`Failed: ${res.status}`)
        const data = await res.json()
        if (isMounted && data?.overview) {
          setOverview({
            totalStudents: Number(data.overview.totalStudents || 0),
            activeStudents: Number(data.overview.activeStudents || 0),
            totalAssessments: Number(data.overview.totalAssessments || 0),
            completedAssessments: Number(data.overview.completedAssessments || 0),
            averageClassScore: Number(data.overview.averageClassScore || 0),
            totalTimeSpent: Number(data.overview.totalTimeSpent || 0),
          })
        }
      } catch (e: any) {
        if (isMounted) setError(e?.message || "Failed to load analytics")
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    fetchAnalytics()
    return () => {
      isMounted = false
    }
  }, [user])

  const dashboardStats = [
    { title: "Active Students", value: String(overview.activeStudents), icon: Users, color: "bg-blue-500" },
    { title: "Assessments", value: String(overview.totalAssessments), icon: FileText, color: "bg-purple-500" },
    { title: "Completed Assessments", value: String(overview.completedAssessments), icon: CheckCircle2, color: "bg-green-600" },
    { title: "Avg. Score", value: `${Math.round(overview.averageClassScore)}%`, icon: BarChart3, color: "bg-orange-500" },
  ];

  const quickActions = [
    {
      title: "Create New Simulation",
      description: "Upload 360° content and configure hotspots",
      icon: Plus,
      href: "/instructor/scenarios/create",
    },
    {
      title: "Manage Scenarios",
      description: "Create and edit scenarios",
      icon: BookOpen,
      href: "/instructor/scenarios",
    },
    {
      title: "View Students Assessments Analytics",
      description: "Review student performance data",
      icon: BarChart3,
      href: "/instructor/students-assessments",
    },
    {
      title: "Manage Assessments",
      description: "Configure assessments and grading",
      icon: Settings,
      href: "/instructor/assessments",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.firstName} {user?.lastName}!
        </h2>
        <p className="text-gray-600">
          Manage your medical simulations and track student progress.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {dashboardStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className={`${stat.color} p-3 rounded-lg mr-4`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {loading ? "—" : stat.value}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quickActions.map((action, index) => (
            <Link key={index} href={action.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center">
                    <action.icon className="h-5 w-5 text-blue-600 mr-3" />
                    <CardTitle className="text-base">{action.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>{action.description}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      {/* <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Latest student interactions and system updates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="text-sm">
                  John Smith completed "ICU Simulation"
                </span>
              </div>
              <span className="text-xs text-gray-500">2 hours ago</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                <span className="text-sm">
                  New simulation "Emergency Room" created
                </span>
              </div>
              <span className="text-xs text-gray-500">1 day ago</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-orange-500 rounded-full mr-3"></div>
                <span className="text-sm">
                  Assessment results updated for 5 students
                </span>
              </div>
              <span className="text-xs text-gray-500">2 days ago</span>
            </div>
          </div>
        </CardContent>
      </Card> */}
    </div>
  );
}
