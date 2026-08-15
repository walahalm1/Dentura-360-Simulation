"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Download,
  TrendingUp,
  Users,
  Clock,
  Award,
  BarChart3,
  FileText,
  Search,
  Filter,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Loader2,
  Calendar,
  Target,
  Brain,
  Zap,
  BookOpen,
  Timer,
  ArrowUp,
  ArrowDown,
  Minus,
  Star,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { apiClient } from "@/lib/api-client";

// Types for analytics data
interface StudentPerformance {
  resultId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  assessmentId: string;
  assessmentTitle: string;
  assessmentCategory: string;
  assessmentDifficulty: string;
  score: number;
  maxScore: number;
  percentageScore: number;
  timeSpent: number;
  status: string;
  completedAt: string | null;
  createdAt: string;
  attempts: number;
  questionsCorrect: number;
  questionsIncorrect: number;
  hotspotsFound: number;
  totalHotspots: number;
}

interface AssessmentAnalytics {
  assessmentId: string;
  assessmentTitle: string;
  category: string;
  difficulty: string;
  totalStudents: number;
  completedStudents: number;
  averageScore: number;
  averageTime: number;
  completionRate: number;
}

interface QuestionAnalytics {
  questionId: string;
  questionTitle: string;
  questionContent: string;
  category: string;
  difficulty: string;
  totalAttempts: number;
  correctAttempts: number;
  incorrectAttempts: number;
  averageTime: number;
  successRate: number;
}

interface OverviewData {
  totalStudents: number;
  activeStudents: number;
  totalAssessments: number;
  completedAssessments: number;
  averageClassScore: number;
  totalTimeSpent: number;
}

interface TopPerformer {
  studentId: string;
  studentName: string;
  averageScore: number;
  totalAssessments: number;
}

export default function StudentsAssessmentsPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  
  // State management
  const [analyticsData, setAnalyticsData] = useState<{
    overview: OverviewData;
    studentPerformances: StudentPerformance[];
    assessmentAnalytics: AssessmentAnalytics[];
    questionAnalytics: QuestionAnalytics[];
    topPerformers: TopPerformer[];
    strugglingStudents: TopPerformer[];
  } | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // UI state
  const [activeTab, setActiveTab] = useState("overview");
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d" | "1y">("30d");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAssessment, setSelectedAssessment] = useState<string>("all");
  const [selectedStudent, setSelectedStudent] = useState<string>("all");
  const [selectedStudentDetail, setSelectedStudentDetail] = useState<StudentPerformance | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Load analytics data
    const loadAnalytics = async () => {
    if (!user?.id) return;
    
      setIsLoading(true);
    setError(null);
    
    try {
      const filters: any = { timeRange };
      if (selectedAssessment !== "all") filters.assessmentId = selectedAssessment;
      if (selectedStudent !== "all") filters.studentId = selectedStudent;
      
      const data = await apiClient.analytics.getInstructorAnalytics(filters);
      setAnalyticsData(data as any);
    } catch (err) {
      console.error('Error loading analytics:', err);
      setError('Failed to load analytics data. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

  // Load data on mount and when filters change
  useEffect(() => {
    loadAnalytics();
  }, [user?.id, timeRange, selectedAssessment, selectedStudent]);

  // Export functionality
  const handleExport = async (format: "csv" | "pdf") => {
    if (!analyticsData) return;
    
    setIsExporting(true);
    try {
      if (format === "csv") {
        // Create CSV data
        const csvData = analyticsData.studentPerformances.map(performance => ({
          'Student Name': performance.studentName,
          'Student Email': performance.studentEmail,
          'Assessment': performance.assessmentTitle,
          'Category': performance.assessmentCategory,
          'Difficulty': performance.assessmentDifficulty,
          'Score': performance.score,
          'Max Score': performance.maxScore,
          'Percentage': performance.percentageScore,
          'Time Spent (min)': performance.timeSpent,
          'Status': performance.status,
          'Completed At': performance.completedAt,
          'Questions Correct': performance.questionsCorrect,
          'Questions Incorrect': performance.questionsIncorrect,
          'Hotspots Found': performance.hotspotsFound,
          'Total Hotspots': performance.totalHotspots,
          'Attempts': performance.attempts
        }));
        
        // Convert to CSV
        const headers = Object.keys(csvData[0] || {});
        const csvContent = [
          headers.join(','),
          ...csvData.map(row => headers.map(header => `"${row[header as keyof typeof row]}"`).join(','))
        ].join('\n');
        
        // Download CSV
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `student-assessments-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      } else {
        // PDF export would require a library like jsPDF
        console.log('PDF export not implemented yet');
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  // Filter functions
  const filteredStudentPerformances = analyticsData?.studentPerformances.filter(performance => {
    const matchesSearch = searchTerm === "" || 
      performance.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      performance.assessmentTitle.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  }) || [];

  const getPerformanceColor = (score: number) => {
    if (score >= 90) return "text-green-600 bg-green-100";
    if (score >= 80) return "text-blue-600 bg-blue-100";
    if (score >= 70) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return "text-green-600 bg-green-100";
      case 'medium': return "text-yellow-600 bg-yellow-100";
      case 'hard': return "text-red-600 bg-red-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-600" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading student analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-8 w-8 text-red-600 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={loadAnalytics}>Try Again</Button>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="h-8 w-8 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No analytics data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <PageHeader
        title="Student Performance Analytics"
        icon={<BarChart3 className="h-6 w-6 text-blue-600" />}
        backHref="/instructor"
        backLabel="Dashboard"
        description="Comprehensive student performance insights and assessment analytics"
      />
      
      {/* Filters and Controls */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
              <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 90 days</SelectItem>
            <SelectItem value="1y">Last year</SelectItem>
          </SelectContent>
        </Select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <Select value={selectedAssessment} onValueChange={setSelectedAssessment}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by assessment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Assessments</SelectItem>
                {analyticsData.assessmentAnalytics.map(assessment => (
                  <SelectItem key={assessment.assessmentId} value={assessment.assessmentId}>
                    {assessment.assessmentTitle}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-gray-500" />
            <Input
              placeholder="Search students or assessments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              onClick={() => handleExport("csv")}
              disabled={isExporting}
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
          <Download className="h-4 w-4 mr-2" />
              )}
          Export CSV
        </Button>
            <Button 
              variant="outline" 
              onClick={() => handleExport("pdf")}
              disabled={isExporting}
            >
          <FileText className="h-4 w-4 mr-2" />
          Export PDF
        </Button>
          </div>
          
          <div className="text-sm text-gray-600">
            Showing {filteredStudentPerformances.length} of {analyticsData.studentPerformances.length} results
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="assessments">Assessments</TabsTrigger>
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-blue-500 p-3 rounded-lg mr-4">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Students</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analyticsData.overview.totalStudents}
                    </p>
                    <p className="text-xs text-gray-500">
                      {analyticsData.overview.activeStudents} active
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-green-500 p-3 rounded-lg mr-4">
                    <TrendingUp className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Average Score</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analyticsData.overview.averageClassScore.toFixed(1)}%
                    </p>
                    <p className="text-xs text-gray-500">
                      Class average
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-purple-500 p-3 rounded-lg mr-4">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Time</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analyticsData.overview.totalTimeSpent.toFixed(1)}h
                    </p>
                    <p className="text-xs text-gray-500">
                      Time spent
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-orange-500 p-3 rounded-lg mr-4">
                    <Award className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Completions</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analyticsData.overview.completedAssessments}
                    </p>
                    <p className="text-xs text-gray-500">
                      of {analyticsData.overview.totalAssessments} assessments
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Performers */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Star className="h-5 w-5 mr-2 text-yellow-500" />
                  Top Performers
                </CardTitle>
                <CardDescription>
                  Students with highest average scores
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analyticsData.topPerformers.length > 0 ? (
                    analyticsData.topPerformers.map((student, index) => (
                    <div
                      key={student.studentId}
                        className="flex items-center justify-between p-3 rounded-lg bg-green-50"
                    >
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                          <span className="text-sm font-medium text-green-800">
                            {index + 1}
                          </span>
                        </div>
                          <div>
                            <span className="font-medium">{student.studentName}</span>
                            <p className="text-xs text-gray-500">
                              {student.totalAssessments} assessments
                            </p>
                          </div>
                      </div>
                      <Badge className="bg-green-100 text-green-800">
                        {Number(student.averageScore).toFixed(1)}%
                      </Badge>
                    </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">No top performers data available</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Students Needing Support */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2 text-orange-500" />
                  Students Needing Support
                </CardTitle>
                <CardDescription>
                  Students with lower performance scores
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analyticsData.strugglingStudents.length > 0 ? (
                    analyticsData.strugglingStudents.map((student, index) => (
                    <div
                      key={student.studentId}
                        className="flex items-center justify-between p-3 rounded-lg bg-orange-50"
                    >
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                          <span className="text-sm font-medium text-orange-800">
                            !
                          </span>
                        </div>
                          <div>
                            <span className="font-medium">{student.studentName}</span>
                            <p className="text-xs text-gray-500">
                              {student.totalAssessments} assessments
                            </p>
                          </div>
                      </div>
                      <Badge className="bg-orange-100 text-orange-800">
                        {Number(student.averageScore).toFixed(1)}%
                      </Badge>
                    </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">No struggling students identified</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Assessment Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="h-5 w-5 mr-2 text-blue-500" />
                Assessment Performance
              </CardTitle>
              <CardDescription>
                Completion rates and average scores by assessment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.assessmentAnalytics.length > 0 ? (
                  analyticsData.assessmentAnalytics.map((assessment) => (
                    <div key={assessment.assessmentId} className="space-y-2 p-4 border rounded-lg">
                    <div className="flex justify-between items-center">
                        <div>
                          <span className="font-medium">{assessment.assessmentTitle}</span>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge className={getDifficultyColor(assessment.difficulty)}>
                              {assessment.difficulty}
                            </Badge>
                            <span className="text-sm text-gray-500">{assessment.category}</span>
                          </div>
                        </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-600">
                            {assessment.completedStudents}/{assessment.totalStudents} completed
                        </span>
                        <Badge variant="outline">
                            {Number(assessment.averageScore).toFixed(1)}% avg
                        </Badge>
                      </div>
                    </div>
                      <Progress value={assessment.completionRate} className="h-2" />
                    <div className="flex justify-between text-xs text-gray-500">
                        <span>{Number(assessment.completionRate).toFixed(1)}% completion rate</span>
                        <span>{assessment.averageTime.toFixed(1)} min avg time</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No assessment data available</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2 text-blue-500" />
                Student Performance Details
              </CardTitle>
              <CardDescription>
                Comprehensive performance data for each student
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Assessment</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Questions</TableHead>
                      <TableHead>Hotspots</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudentPerformances.map((performance) => (
                      <TableRow key={performance.resultId}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-800">
                          {performance.studentName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{performance.studentName}</p>
                              <p className="text-xs text-gray-500">{performance.studentEmail}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{performance.assessmentTitle}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge className={getDifficultyColor(performance.assessmentDifficulty)}>
                                {performance.assessmentDifficulty}
                              </Badge>
                              <span className="text-xs text-gray-500">{performance.assessmentCategory}</span>
                      </div>
                    </div>
                        </TableCell>
                        <TableCell>
                      <div className="text-center">
                        <p className="font-medium">
                              {performance.score}/{performance.maxScore}
                        </p>
                            <Badge className={getPerformanceColor(performance.percentageScore)}>
                              {Number(performance.percentageScore).toFixed(1)}%
                            </Badge>
                      </div>
                        </TableCell>
                        <TableCell>
                      <div className="text-center">
                        <p className="font-medium">{performance.timeSpent}m</p>
                            <p className="text-xs text-gray-500">time spent</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-center">
                            <p className="font-medium">
                              {performance.questionsCorrect}/{performance.questionsCorrect + performance.questionsIncorrect}
                            </p>
                            <p className="text-xs text-gray-500">correct</p>
                      </div>
                        </TableCell>
                        <TableCell>
                      <div className="text-center">
                        <p className="font-medium">
                              {performance.hotspotsFound}/{performance.totalHotspots}
                            </p>
                            <p className="text-xs text-gray-500">found</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(performance.status)}
                            <span className="text-sm capitalize">{performance.status}</span>
                      </div>
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setSelectedStudentDetail(performance)}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl">
                              <DialogHeader>
                                <DialogTitle>Student Performance Details</DialogTitle>
                                <DialogDescription>
                                  Detailed analysis for {selectedStudentDetail?.studentName}
                                </DialogDescription>
                              </DialogHeader>
                              {selectedStudentDetail && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <h4 className="font-medium mb-2">Performance Summary</h4>
                                      <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                          <span>Score:</span>
                                          <span>{selectedStudentDetail.score}/{selectedStudentDetail.maxScore} ({Number(selectedStudentDetail.percentageScore).toFixed(1)}%)</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span>Time Spent:</span>
                                          <span>{selectedStudentDetail.timeSpent} minutes</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span>Attempts:</span>
                                          <span>{selectedStudentDetail.attempts}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span>Status:</span>
                                          <span className="capitalize">{selectedStudentDetail.status}</span>
                                        </div>
                                      </div>
                                    </div>
                                    <div>
                                      <h4 className="font-medium mb-2">Question Performance</h4>
                                      <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                          <span>Correct:</span>
                                          <span className="text-green-600">{selectedStudentDetail.questionsCorrect}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span>Incorrect:</span>
                                          <span className="text-red-600">{selectedStudentDetail.questionsIncorrect}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span>Hotspots Found:</span>
                                          <span>{selectedStudentDetail.hotspotsFound}/{selectedStudentDetail.totalHotspots}</span>
                                        </div>
                                      </div>
                    </div>
                  </div>
                                  {selectedStudentDetail.completedAt && (
                                    <div>
                                      <h4 className="font-medium mb-2">Completion Details</h4>
                                      <p className="text-sm text-gray-600">
                                        Completed on: {new Date(selectedStudentDetail.completedAt).toLocaleString()}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Assessments Tab */}
        <TabsContent value="assessments" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {analyticsData.assessmentAnalytics.map((assessment) => (
              <Card key={assessment.assessmentId}>
                <CardHeader>
                  <CardTitle className="text-base flex items-center">
                    <BookOpen className="h-4 w-4 mr-2 text-blue-500" />
                    {assessment.assessmentTitle}
                  </CardTitle>
                  <CardDescription>
                    <div className="flex items-center space-x-2">
                      <Badge className={getDifficultyColor(assessment.difficulty)}>
                        {assessment.difficulty}
                      </Badge>
                      <span>{assessment.category}</span>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Completion Rate</span>
                      <span className="font-medium">{assessment.completionRate.toFixed(1)}%</span>
                    </div>
                    <Progress value={assessment.completionRate} className="h-2" />

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Avg Score</p>
                        <p className="font-medium">{assessment.averageScore.toFixed(1)}%</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Avg Time</p>
                        <p className="font-medium">{assessment.averageTime.toFixed(1)}m</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Students</p>
                        <p className="font-medium">
                          {assessment.completedStudents}/{assessment.totalStudents}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Category</p>
                        <p className="font-medium">{assessment.category}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Questions Tab */}
        <TabsContent value="questions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="h-5 w-5 mr-2 text-purple-500" />
                Question Performance Analysis
              </CardTitle>
              <CardDescription>
                Success rates and difficulty analysis for individual questions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.questionAnalytics.length > 0 ? (
                  analyticsData.questionAnalytics.map((question: QuestionAnalytics) => (
                    <div key={question.questionId} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-medium">{question.questionTitle}</h4>
                          <p className="text-sm text-gray-600">{question.category}</p>
                          <p className="text-xs text-gray-500 mt-1">{question.questionContent}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getDifficultyColor(question.difficulty)}>
                            {question.difficulty}
                          </Badge>
                          <Badge variant="outline">
                            {question.successRate.toFixed(0)}% success
                          </Badge>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Total Attempts</p>
                          <p className="font-medium">{question.totalAttempts}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Correct</p>
                          <p className="font-medium text-green-600">{question.correctAttempts}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Incorrect</p>
                          <p className="font-medium text-red-600">{question.incorrectAttempts}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Avg Time</p>
                          <p className="font-medium">{question.averageTime.toFixed(1)}s</p>
                        </div>
                      </div>

                      <div className="mt-3">
                        <Progress value={question.successRate} className="h-2" />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-8">No question analytics available</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-yellow-500" />
                  Performance Insights
                </CardTitle>
                <CardDescription>
                  Key insights and recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center mb-2">
                      <TrendingUp className="h-4 w-4 text-blue-600 mr-2" />
                      <span className="font-medium text-blue-800">Class Performance</span>
                    </div>
                    <p className="text-sm text-blue-700">
                      Average class score is {analyticsData.overview.averageClassScore.toFixed(1)}% with {analyticsData.overview.activeStudents} active students.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center mb-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      <span className="font-medium text-green-800">Completion Rate</span>
                    </div>
                    <p className="text-sm text-green-700">
                      {analyticsData.overview.completedAssessments} out of {analyticsData.overview.totalAssessments} assessments completed.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <div className="flex items-center mb-2">
                      <Clock className="h-4 w-4 text-orange-600 mr-2" />
                      <span className="font-medium text-orange-800">Time Investment</span>
                    </div>
                    <p className="text-sm text-orange-700">
                      Students have spent {analyticsData.overview.totalTimeSpent.toFixed(1)} hours on assessments.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2 text-green-500" />
                  Recommendations
                </CardTitle>
                <CardDescription>
                  Actionable insights for improvement
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analyticsData.strugglingStudents.length > 0 && (
                    <div className="p-4 bg-red-50 rounded-lg">
                      <div className="flex items-center mb-2">
                        <AlertTriangle className="h-4 w-4 text-red-600 mr-2" />
                        <span className="font-medium text-red-800">Students Need Support</span>
                      </div>
                      <p className="text-sm text-red-700">
                        {analyticsData.strugglingStudents.length} students are performing below average. Consider providing additional support.
                      </p>
                    </div>
                  )}
                  
                  {analyticsData.topPerformers.length > 0 && (
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="flex items-center mb-2">
                        <Star className="h-4 w-4 text-green-600 mr-2" />
                        <span className="font-medium text-green-800">Top Performers</span>
                      </div>
                      <p className="text-sm text-green-700">
                        {analyticsData.topPerformers.length} students are excelling. Consider peer mentoring opportunities.
                      </p>
                    </div>
                  )}
                  
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center mb-2">
                      <BookOpen className="h-4 w-4 text-blue-600 mr-2" />
                      <span className="font-medium text-blue-800">Assessment Analysis</span>
                    </div>
                    <p className="text-sm text-blue-700">
                      Review question analytics to identify topics that need more attention in future lessons.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
