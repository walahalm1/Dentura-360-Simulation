"use client";
import type React from "react";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import Link from "next/link";
import type { Scenario } from "@/types/scenario";
import { toast } from "@/hooks/use-toast";

const DEFAULT_FORM: Scenario = {
  id: Math.random().toString(),
  title: "",
  description: "",
  type: "360-image",
  mediaUrl: "",
  order: 1,
  hotspots: [],
  createdBy: "",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  category: "general",
  difficulty: "easy",
  estimatedDuration: 5,
  isPublished: false,
  tags: [],
  totalPoints: 0,
};

export default function CreateScenarioPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);

  const [formData, setFormData] = useState<Scenario>(DEFAULT_FORM);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Local media state for file selection + preview
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string | null>(null);
  const lastPreviewUrlRef = useRef<string | null>(null);

  const isVideoType = (t?: Scenario["type"]) => t === "360-video" || t === "regular-video";
  const fileAcceptForType = (t: Scenario["type"]) => {
    switch (t) {
      case "360-image":
      case "regular-image":
        return "image/*";
      case "360-video":
      case "regular-video":
        return "video/*";
      default:
        return "";
    }
  };

  const handleMediaFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;

    if (lastPreviewUrlRef.current) {
      URL.revokeObjectURL(lastPreviewUrlRef.current);
      lastPreviewUrlRef.current = null;
    }

    const blobUrl = URL.createObjectURL(file);
    lastPreviewUrlRef.current = blobUrl;

    setMediaFile(file);
    setMediaPreviewUrl(blobUrl);
    // reflect immediately for preview consumers
    setFormData((prev) => ({ ...prev, mediaUrl: blobUrl }));
  };

  const uploadMediaIfNeeded = async (): Promise<string | null> => {
    if (!mediaFile) return null;
    try {
      const form = new FormData();
      form.append("file", mediaFile);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
      const json = (await res.json()) as { url?: string };
      return json?.url ?? null;
    } catch (err) {
      console.error("Media upload failed:", err);
      toast({
        title: "Upload failed",
        description: "Could not upload media. You can try again later.",
        variant: "destructive",
      });
      return null;
    }
  };

  const validateForm = (): boolean => {
    const errors: string[] = [];
    if (!formData.title.trim()) errors.push("Title is required");
    if (!formData.description.trim()) errors.push("Description is required");
    // allow either already-provided URL or a selected file
    if (!formData.mediaUrl.trim() && !mediaFile) errors.push("Media URL or file is required");
    if (!formData.category.trim()) errors.push("Category is required");
    if (!formData.estimatedDuration || formData.estimatedDuration <= 0) errors.push("Estimated duration must be greater than 0");
    if (!formData.totalPoints || formData.totalPoints < 0) errors.push("Total points must be 0 or greater");
    if (
      !["360-image", "360-video", "regular-image", "regular-video"].includes(
        formData.type
      )
    )
      errors.push("Type is required");
    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setError(null);

    try {
      // If a new local file was selected, upload and use the permanent URL
      let finalMediaUrl = formData.mediaUrl || "";
      const uploadedUrl = await uploadMediaIfNeeded();
      if (uploadedUrl) {
        finalMediaUrl = uploadedUrl;
      }
      const scenarioData = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        difficulty: formData.difficulty,
        type: formData.type,
        estimatedDuration: formData.estimatedDuration,
        totalPoints: formData.totalPoints,
        tags: formData.tags,
        isPublished: formData.isPublished,
        mediaUrl: finalMediaUrl,
      };

      const result = await apiClient.scenarios.createScenario(scenarioData);
      
      toast({
        title: "Success",
        description: "Scenario created successfully"
      });
      
      router.push(`/instructor/scenarios`);
    } catch (err: any) {
      console.error("Failed to create scenario:", err);
      setError(err.message || "Failed to create scenario");
      toast({
        title: "Error",
        description: err.message || "Failed to create scenario",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/instructor/scenarios">
                <Button variant="ghost" size="sm" className="mr-4">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Scenarios
                </Button>
              </Link>
              <h1 className="text-xl font-semibold text-gray-900">
                Create New Scenario
              </h1>
            </div>
            <Button type="submit" form="scenario-form" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isLoading ? "Creating..." : "Create Scenario"}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form id="scenario-form" onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Enter the scenario details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Scenario Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Enter scenario title"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe the learning objectives and scenario content"
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="type">Scene Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: Scenario["type"]) =>
                      setFormData((prev) => ({ ...prev, type: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="360-image">360° Image</SelectItem>
                      <SelectItem value="360-video">360° Video</SelectItem>
                      <SelectItem value="regular-image">
                        Regular Image
                      </SelectItem>
                      <SelectItem value="regular-video">
                        Regular Video
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="order">Order</Label>
                  <Input
                    id="order"
                    type="number"
                    min="1"
                    value={formData.order}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        order: Number.parseInt(e.target.value) || 1,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="mediaUrl">Media URL</Label>
                <Input
                  id="mediaUrl"
                  value={formData.mediaUrl}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      mediaUrl: e.target.value,
                    }))
                  }
                  placeholder="Enter a URL or use file upload below"
                />
              </div>

              {/* Media picker + preview */}
              <div>
                <Label htmlFor="scenario-media-file">Media File</Label>
                <Input
                  type="file"
                  id="scenario-media-file"
                  accept={fileAcceptForType(formData.type)}
                  onChange={handleMediaFileChange}
                  placeholder="Upload media file"
                />
                {formData.mediaUrl && (
                  <p className="text-sm text-gray-600 mt-2 break-all">
                    Current media URL: {formData.mediaUrl}
                  </p>
                )}
                {(mediaPreviewUrl || formData.mediaUrl) && (
                  <div className="mt-3 w-48 h-28 rounded-lg overflow-hidden border bg-black/5 flex items-center justify-center">
                    {isVideoType(formData.type) ? (
                      <video
                        src={mediaPreviewUrl || formData.mediaUrl}
                        className="w-full h-full object-cover"
                        controls
                        preload="metadata"
                      />
                    ) : (
                      <img
                        src={mediaPreviewUrl || formData.mediaUrl}
                        alt="Scenario media preview"
                        className="w-full h-full object-cover"
                        draggable={false}
                      />
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Additional Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
              <CardDescription>Set up scenario parameters and metadata</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, category: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="diagnosis">Diagnosis</SelectItem>
                      <SelectItem value="treatment">Treatment</SelectItem>
                      <SelectItem value="prevention">Prevention</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="difficulty">Difficulty Level</Label>
                  <Select
                    value={formData.difficulty}
                    onValueChange={(value: Scenario["difficulty"]) =>
                      setFormData((prev) => ({ ...prev, difficulty: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="estimatedDuration">Estimated Duration (minutes)</Label>
                  <Input
                    id="estimatedDuration"
                    type="number"
                    min="1"
                    value={formData.estimatedDuration}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        estimatedDuration: Number.parseInt(e.target.value) || 5,
                      }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="totalPoints">Total Points</Label>
                  <Input
                    id="totalPoints"
                    type="number"
                    min="0"
                    value={formData.totalPoints}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        totalPoints: Number.parseInt(e.target.value) || 0,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  value={formData.tags.join(", ")}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      tags: e.target.value
                        .split(",")
                        .map((tag) => tag.trim())
                        .filter((tag) => tag.length > 0),
                    }))
                  }
                  placeholder="Enter tags separated by commas (e.g., dental, hygiene, prevention)"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPublished"
                  checked={formData.isPublished}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      isPublished: e.target.checked,
                    }))
                  }
                  className="rounded border-gray-300"
                />
                <Label htmlFor="isPublished">Publish scenario immediately</Label>
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle>Next Steps</CardTitle>
              <CardDescription>
                After creating the scenario, you'll be able to add hotspots and
                configure assessment details.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-gray-600 space-y-2">
                <p>• Add interactive hotspots with questions</p>
                <p>• Set up assessment criteria and scoring</p>
                <p>• Preview and test the complete scenario</p>
                <p>• Publish for student access</p>
              </div>
            </CardContent>
          </Card>

          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <Alert variant="destructive">
              <AlertDescription>
                <ul className="list-disc list-inside">
                  {validationErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* API Error */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </form>
      </main>
    </div>
  );
}
