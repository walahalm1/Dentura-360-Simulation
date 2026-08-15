import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';

export default function APIDocumentationPage() {
  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Dentura 360 API Documentation</h1>
        <p className="text-lg text-muted-foreground">
          Comprehensive API documentation for the Dentura 360 simulation platform
        </p>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="auth">Authentication</TabsTrigger>
          <TabsTrigger value="assessments">Assessments</TabsTrigger>
          <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>API Overview</CardTitle>
              <CardDescription>
                The Dentura 360 API provides endpoints for managing assessments, scenarios, users, and analytics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Base URL</h3>
                <code className="bg-muted px-2 py-1 rounded">/api</code>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-2">Authentication</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Most endpoints require authentication via JWT token in the Authorization header:
                </p>
                <code className="bg-muted px-2 py-1 rounded text-sm">
                  Authorization: Bearer &lt;your-jwt-token&gt;
                </code>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">User Roles</h3>
                <div className="flex gap-2">
                  <Badge variant="secondary">admin</Badge>
                  <Badge variant="secondary">instructor</Badge>
                  <Badge variant="secondary">student</Badge>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Response Format</h3>
                <p className="text-sm text-muted-foreground">
                  All API responses follow a consistent JSON format. Error responses include an error message.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="auth" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Authentication Endpoints</CardTitle>
              <CardDescription>
                Endpoints for user authentication and session management
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">POST</Badge>
                  <code className="text-sm">/api/auth/login</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Authenticate user with email and password
                </p>
                <div className="bg-muted p-3 rounded text-sm">
                  <p className="font-semibold mb-1">Request Body:</p>
                  <pre>{`{
  "email": "user@example.com",
  "password": "password123"
}`}</pre>
                </div>
                <div className="bg-muted p-3 rounded text-sm mt-2">
                  <p className="font-semibold mb-1">Response:</p>
                  <pre>{`{
  "token": "jwt-token-here",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "student",
    "profileImageUrl": "url"
  }
}`}</pre>
                </div>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">POST</Badge>
                  <code className="text-sm">/api/auth/register</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Register a new user account
                </p>
                <div className="bg-muted p-3 rounded text-sm">
                  <p className="font-semibold mb-1">Request Body:</p>
                  <pre>{`{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "student"
}`}</pre>
                </div>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/auth/me</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Get current user information (requires authentication)
                </p>
                <div className="bg-muted p-3 rounded text-sm">
                  <p className="font-semibold mb-1">Headers:</p>
                  <pre>Authorization: Bearer &lt;token&gt;</pre>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assessments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Assessment Endpoints</CardTitle>
              <CardDescription>
                Manage assessments, questions, and student results
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/assessments</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Get all assessments with optional filtering
                </p>
                <div className="bg-muted p-3 rounded text-sm">
                  <p className="font-semibold mb-1">Query Parameters:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li><code>status</code> - Filter by status (draft, published, archived)</li>
                    <li><code>difficulty</code> - Filter by difficulty (easy, medium, hard)</li>
                    <li><code>createdBy</code> - Filter by creator ID</li>
                  </ul>
                </div>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">POST</Badge>
                  <code className="text-sm">/api/assessments</code>
                  <Badge variant="destructive">Instructor/Admin</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Create a new assessment
                </p>
                <div className="bg-muted p-3 rounded text-sm">
                  <p className="font-semibold mb-1">Request Body:</p>
                  <pre>{`{
  "title": "Assessment Title",
  "difficulty": "medium",
  "maxAttempts": 3,
  "passingScore": 70,
  "showResults": true,
  "allowReview": true,
  "status": "draft",
  "type": "360-simulation",
  "scenarios": [...]
}`}</pre>
                </div>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/assessments/[id]</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Get specific assessment details
                </p>
                <div className="bg-muted p-3 rounded text-sm">
                  <p className="font-semibold mb-1">Query Parameters:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li><code>includeScenarios</code> - Include scenario data</li>
                    <li><code>includeHotspots</code> - Include hotspot data</li>
                  </ul>
                </div>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">PUT</Badge>
                  <code className="text-sm">/api/assessments/[id]</code>
                  <Badge variant="destructive">Instructor/Admin</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Update an assessment
                </p>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">DELETE</Badge>
                  <code className="text-sm">/api/assessments/[id]</code>
                  <Badge variant="destructive">Instructor/Admin</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Delete an assessment
                </p>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/assessment-results</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Get assessment results for a student
                </p>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">POST</Badge>
                  <code className="text-sm">/api/assessment-results</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Submit assessment results
                </p>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/suggested-assessments</code>
                  <Badge variant="secondary">Student</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Get personalized assessment suggestions for students
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scenarios" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Scenario Endpoints</CardTitle>
              <CardDescription>
                Manage 360-degree scenarios and hotspots
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/scenarios</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Get all scenarios with optional filtering
                </p>
                <div className="bg-muted p-3 rounded text-sm">
                  <p className="font-semibold mb-1">Query Parameters:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li><code>isPublished</code> - Filter by publication status</li>
                    <li><code>difficulty</code> - Filter by difficulty level</li>
                    <li><code>includeHotspots</code> - Include hotspot data</li>
                    <li><code>createdBy</code> - Filter by creator</li>
                  </ul>
                </div>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">POST</Badge>
                  <code className="text-sm">/api/scenarios</code>
                  <Badge variant="destructive">Instructor/Admin</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Create a new scenario
                </p>
                <div className="bg-muted p-3 rounded text-sm">
                  <p className="font-semibold mb-1">Request Body:</p>
                  <pre>{`{
  "title": "Scenario Title",
  "difficulty": "medium",
  "type": "360-video",
  "totalPoints": 100,
  "mediaUrl": "path/to/media",
  "isPublished": false,
  "tags": ["tag1", "tag2"]
}`}</pre>
                </div>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/scenarios/[id]</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Get specific scenario details
                </p>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/scenarios/[id]/hotspots</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Get all hotspots for a scenario
                </p>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/assets/[...path]</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Serve 360-degree media assets (videos, images)
                </p>
                <div className="bg-muted p-3 rounded text-sm">
                  <p className="font-semibold mb-1">Supported Formats:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>MP4, WebM (videos)</li>
                    <li>JPG, PNG, GIF, SVG (images)</li>
                    <li>ZIP (archives)</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Analytics Endpoints</CardTitle>
              <CardDescription>
                Performance analytics and reporting
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/analytics/performance</code>
                  <Badge variant="secondary">Student</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Get detailed performance analytics for a student
                </p>
                <div className="bg-muted p-3 rounded text-sm">
                  <p className="font-semibold mb-1">Response includes:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Overall performance metrics</li>
                    <li>Assessment completion rates</li>
                    <li>Difficulty progression</li>
                    <li>Time spent analysis</li>
                    <li>Strengths and weaknesses</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>User Management Endpoints</CardTitle>
              <CardDescription>
                User management and administration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/users</code>
                  <Badge variant="destructive">Admin</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Get all users (admin only)
                </p>
                <div className="bg-muted p-3 rounded text-sm">
                  <p className="font-semibold mb-1">Query Parameters:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li><code>role</code> - Filter by user role</li>
                    <li><code>isActive</code> - Filter by active status</li>
                  </ul>
                </div>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">POST</Badge>
                  <code className="text-sm">/api/users</code>
                  <Badge variant="destructive">Admin</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Create a new user (admin only)
                </p>
              </div>

              <Separator />

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">GET</Badge>
                  <code className="text-sm">/api/users/[id]</code>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Get specific user details
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Error Handling</CardTitle>
          <CardDescription>
            Common error responses and status codes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Status Codes</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <code className="text-green-600">200</code> - Success
                </div>
                <div>
                  <code className="text-green-600">201</code> - Created
                </div>
                <div>
                  <code className="text-red-600">400</code> - Bad Request
                </div>
                <div>
                  <code className="text-red-600">401</code> - Unauthorized
                </div>
                <div>
                  <code className="text-red-600">403</code> - Forbidden
                </div>
                <div>
                  <code className="text-red-600">404</code> - Not Found
                </div>
                <div>
                  <code className="text-red-600">409</code> - Conflict
                </div>
                <div>
                  <code className="text-red-600">500</code> - Server Error
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Error Response Format</h4>
              <div className="bg-muted p-3 rounded text-sm">
                <pre>{`{
  "error": "Error message description"
}`}</pre>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
