"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Assessment } from "@/components/360-viewer/types";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Loader2 } from "lucide-react";
import AssessmentPage from "@/components/360-viewer/AssessmentPage";

export default function TakeAssessmentPage() {
  const params = useParams();
  const router = useRouter();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const assessmentId = params.id as string;

  useEffect(() => {
    const fetchAssessmentData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch assessment with scenarios and hotspots
        const assessmentData = await apiClient.assessments.getAssessmentById(assessmentId, { 
          includeScenarios: true, 
          includeHotspots: true 
        }) as any;
        
        // Transform the data to match our Assessment type
        const transformedAssessment: Assessment = {
          id: assessmentData.id,
          title: assessmentData.title,
          description: assessmentData.description,
          category: assessmentData.category,
          difficulty: assessmentData.difficulty,
          timeLimit: assessmentData.timeLimit,
          maxAttempts: assessmentData.maxAttempts,
          passingScore: assessmentData.passingScore,
          status: assessmentData.status,
          availableFrom: assessmentData.availableFrom,
          dueDate: assessmentData.dueDate,
          scenarios: assessmentData.scenarios.map((scenario: any) => ({
            id: scenario.id,
            title: scenario.title,
            description: scenario.description,
            type: scenario.type,
            mediaUrl: scenario.mediaUrl,
            hotspots: scenario.hotspots.map((hotspot: any) => ({
              id: hotspot.id,
              title: hotspot.title,
              content: hotspot.content,
              type: hotspot.type,
              yaw: hotspot.yaw,
              pitch: hotspot.pitch,
              points: hotspot.points,
              pictureUrl: hotspot.pictureUrl,
              choices: hotspot.choices
            })),
            order: scenario.order
          }))
        };

        setAssessment(transformedAssessment);
      } catch (err) {
        console.error('Error fetching assessment:', err);
        setError('Failed to load assessment. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (assessmentId) {
      fetchAssessmentData();
    }
  }, [assessmentId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (error || !assessment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
            <p className="text-gray-500 mb-4">{error || 'Assessment not found'}</p>
            <Button onClick={() => router.push('/student/assessments')}>
              Back to Assessments
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Pass the assessment data to the AssessmentPage component
  return <AssessmentPage assessment={assessment} />;
}
