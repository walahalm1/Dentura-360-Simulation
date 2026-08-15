"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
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
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Plus,
  Eye,
  MapPin,
  Settings,
  Trash2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import type { Hotspot, Scenario } from "@/types/scenario";
import { HotspotModal } from "@/components/hotspot-modal";
import { apiClient } from "@/lib/api-client";
import { toast } from "@/hooks/use-toast";

export default function EditScenarioPage() {
  const router = useRouter();
  const params = useParams();
  const scenarioId = params.id as string;

  const { user } = useSelector((state: RootState) => state.auth);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState("overview");
  const [showHotspotModal, setShowHotspotModal] = useState(false);
  const [hotspotModalMode, setHotspotModalMode] = useState<"add" | "edit">("add");
  const [editingHotspot, setEditingHotspot] = useState<Hotspot | null>(null);

  // NEW: local media state (for preview + eventual upload)
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string | null>(null);
  const lastPreviewUrlRef = useRef<string | null>(null);

  // Fetch scenario data from API
  useEffect(() => {
    const fetchScenario = async () => {
      if (!scenarioId) return;

      setIsLoading(true);
      setError(null);

      try {
        const data = (await apiClient.scenarios.getScenarioById(
          scenarioId
        )) as Scenario;
        const hotspots_data =
          (await apiClient.scenarios.getScenarioWithHotspots(
            scenarioId
          )) as Hotspot[];

        setScenario({
          ...data,
          hotspots: hotspots_data,
        });
      } catch (err) {
        console.error("Error fetching scenario:", err);
        setError("Failed to load scenario. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchScenario();

    // Cleanup any leftover preview URL on unmount
    return () => {
      if (lastPreviewUrlRef.current) {
        URL.revokeObjectURL(lastPreviewUrlRef.current);
        lastPreviewUrlRef.current = null;
      }
    };
  }, [scenarioId]);

  const handleScenarioChange = (field: keyof Scenario, value: any) => {
    if (scenario) {
      setScenario((prev) => (prev ? { ...prev, [field]: value } : null));
    }
  };

  // Helper: pick accept MIME types based on scenario.type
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

  // NEW: handle file selection -> set preview URL + update scenario.mediaUrl to preview
  const handleMediaFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;

    // Revoke previous preview URL if any
    if (lastPreviewUrlRef.current) {
      URL.revokeObjectURL(lastPreviewUrlRef.current);
      lastPreviewUrlRef.current = null;
    }

    const blobUrl = URL.createObjectURL(file);
    lastPreviewUrlRef.current = blobUrl;

    setMediaFile(file);
    setMediaPreviewUrl(blobUrl);

    // Immediately reflect in scenario so children (e.g., HotspotModal) can use it
    handleScenarioChange("mediaUrl", blobUrl);
  };

  // Optional: upload file to server to get a permanent URL
  const uploadMediaIfNeeded = async (): Promise<string | null> => {
    if (!mediaFile) return null;

    try {
      const form = new FormData();
      form.append("file", mediaFile);

      // You should implement this API route to return { url: "https://.../file.ext" }
      const res = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });

      if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
      const json = (await res.json()) as { url?: string };

      if (json?.url) {
        return json.url;
      }
      return null;
    } catch (err) {
      console.error("Media upload failed:", err);
      toast({
        title: "Upload failed",
        description:
          "Could not upload media. The preview will be used until you upload later.",
        variant: "destructive",
      });
      return null;
    }
  };

  const handleUpdateScenario = async () => {
    if (!scenario) return;

    try {
      // If a new local file was selected, try to upload and switch to a permanent URL
      let finalMediaUrl = scenario.mediaUrl || "";
      const uploadedUrl = await uploadMediaIfNeeded();
      if (uploadedUrl) {
        finalMediaUrl = uploadedUrl;
      }

      await fetch(`/api/scenarios/${scenarioId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...scenario,
          mediaUrl: finalMediaUrl,
          updatedAt: new Date().toISOString(),
        }),
      });

      // If we replaced a blob URL with a permanent URL, update local state
      if (uploadedUrl) {
        setScenario((prev) => (prev ? { ...prev, mediaUrl: uploadedUrl } : prev));
      }

      toast({ title: "Success", description: "Scenario updated successfully" });
    } catch (err) {
      console.error("Failed to update scenario:", err);
      toast({
        title: "Error",
        description: "Failed to update scenario",
        variant: "destructive",
      });
    }
  };

  const handleHotspotSave = async (hotspotData: Omit<Hotspot, "id">) => {
    if (!scenario) return;

    try {
      if (hotspotModalMode === "add") {
        const response = await fetch(`/api/scenarios/${scenarioId}/hotspots`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...hotspotData, scenarioId }),
        });
        const newHotspot = await response.json();

        setScenario((prev) => {
          if (!prev) return prev;
          return { ...prev, hotspots: [...(prev.hotspots || []), newHotspot] };
        });

        toast({ title: "Success", description: "Hotspot added successfully" });
      } else if (hotspotModalMode === "edit" && editingHotspot) {
        const response = await fetch(
          `/api/scenarios/${scenarioId}/hotspots/${editingHotspot.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(hotspotData),
          }
        );
        const updatedHotspot = await response.json();

        setScenario((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            hotspots: (prev.hotspots || []).map((h) =>
              h.id === editingHotspot.id ? { ...h, ...updatedHotspot } : h
            ),
          };
        });

        toast({ title: "Success", description: "Hotspot updated successfully" });
      }

      setShowHotspotModal(false);
      setEditingHotspot(null);
    } catch (error) {
      console.error("Failed to save hotspot:", error);
      toast({
        title: "Error",
        description: "Failed to save hotspot",
        variant: "destructive",
      });
    }
  };

  const handleEditHotspot = (hotspot: Hotspot) => {
    setEditingHotspot(hotspot);
    setHotspotModalMode("edit");
    setShowHotspotModal(true);
  };

  const handleAddHotspot = () => {
    setEditingHotspot(null);
    setHotspotModalMode("add");
    setShowHotspotModal(true);
  };

  const handleDeleteHotspot = async (hotspotId: string) => {
    if (!scenario) return;

    try {
      await fetch(`/api/scenarios/${scenarioId}/hotspots/${hotspotId}`, {
        method: "DELETE",
      });

      setScenario((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          hotspots: (prev.hotspots || []).filter((h) => h.id !== hotspotId),
        };
      });

      toast({ title: "Success", description: "Hotspot deleted successfully" });
    } catch (error) {
      console.error("Failed to delete hotspot:", error);
      toast({
        title: "Error",
        description: "Failed to delete hotspot",
        variant: "destructive",
      });
    }
  };

  const getHotspotTypeColor = (type: string) => {
    switch (type) {
      case "info":
        return "bg-blue-100 text-blue-800";
      case "interaction":
        return "bg-green-100 text-green-800";
      case "choice":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const isVideoType = (t?: Scenario["type"]) =>
    t === "360-video" || t === "regular-video";

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading scenario...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link href="/instructor/scenarios">
            <Button>Back to Scenarios</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!scenario) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Scenario Not Found</h2>
          <p className="text-gray-600 mb-4">
            The scenario you're looking for doesn't exist.
          </p>
          <Link href="/instructor/scenarios">
            <Button>Back to Scenarios</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen ">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/instructor/scenarios">
                <Button variant="ghost" size="sm" className="mr-4">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Scenarios
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  {scenario.title}
                </h1>
                <p className="text-sm text-gray-500">
                  Type: {scenario.type} • {scenario.difficulty}
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Button>
              <Button variant="default" size="sm" onClick={handleUpdateScenario}>
                Save
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="hotspots">Hotspots</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Edit Scenario</CardTitle>
                <CardDescription>Update scenario properties</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="scenario-title">Title</Label>
                  <Input
                    id="scenario-title"
                    value={scenario.title}
                    onChange={(e) =>
                      handleScenarioChange("title", e.target.value)
                    }
                    placeholder="Enter scenario title"
                  />
                </div>
                <div>
                  <Label htmlFor="scenario-description">Description</Label>
                  <Textarea
                    id="scenario-description"
                    value={scenario.description}
                    onChange={(e) =>
                      handleScenarioChange("description", e.target.value)
                    }
                    placeholder="Enter scenario description"
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="scenario-type">Type</Label>
                  <Select
                    value={scenario.type}
                    onValueChange={(value: any) =>
                      handleScenarioChange("type", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="360-image">360° Image</SelectItem>
                      <SelectItem value="360-video">360° Video</SelectItem>
                      <SelectItem value="regular-image">Regular Image</SelectItem>
                      <SelectItem value="regular-video">Regular Video</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Media picker + preview */}
                <div>
                  <Label htmlFor="scenario-mediaUrl">Media File</Label>
                  <Input
                    type="file"
                    id="scenario-mediaUrl"
                    accept={fileAcceptForType(scenario.type)}
                    // IMPORTANT: file inputs must NOT be controlled with a value prop
                    onChange={handleMediaFileChange}
                    placeholder="Upload media file"
                  />

                  {/* Current media URL info */}
                  {scenario.mediaUrl && (
                    <p className="text-sm text-gray-600 mt-2 break-all">
                      Current media URL: {scenario.mediaUrl}
                    </p>
                  )}

                  {/* Small preview box */}
                  {(mediaPreviewUrl || scenario.mediaUrl) && (
                    <div className="mt-3 w-48 h-28 rounded-lg overflow-hidden border bg-black/5 flex items-center justify-center">
                      {isVideoType(scenario.type) ? (
                        <video
                          src={mediaPreviewUrl || (scenario.mediaUrl ?? "")}
                          className="w-full h-full object-cover"
                          controls
                          preload="metadata"
                        />
                      ) : (
                        <img
                          src={mediaPreviewUrl || (scenario.mediaUrl ?? "")}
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
          </TabsContent>

          {/* Hotspots Tab */}
          <TabsContent value="hotspots" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                Hotspots ({scenario.hotspots?.length || 0})
              </h3>
              <Button onClick={handleAddHotspot}>
                <Plus className="h-4 w-4 mr-2" />
                Add Hotspot
              </Button>
            </div>
            {(scenario.hotspots?.length || 0) === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No hotspots yet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Add your first hotspot to get started
                  </p>
                  <Button onClick={handleAddHotspot}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Hotspot
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {(scenario.hotspots || []).map((hotspot) => (
                  <div
                    key={hotspot.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <Badge className={getHotspotTypeColor(hotspot.type)}>
                        {hotspot.type}
                      </Badge>
                      <div>
                        <p className="font-medium">{hotspot.title}</p>
                        <p className="text-sm text-gray-600">
                          Position: {hotspot.position?.yaw || 0}°,{" "}
                          {hotspot.position?.pitch || 0}°
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditHotspot(hotspot)}
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteHotspot(hotspot.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Advanced Settings</CardTitle>
                <CardDescription>
                  Configure advanced scenario properties and behavior
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="scenario-category">Category</Label>
                    <Select
                      value={scenario.category}
                      onValueChange={(value) =>
                        handleScenarioChange("category", value)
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
                    <Label htmlFor="scenario-difficulty">Difficulty Level</Label>
                    <Select
                      value={scenario.difficulty}
                      onValueChange={(value: Scenario["difficulty"]) =>
                        handleScenarioChange("difficulty", value)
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
                    <Label htmlFor="scenario-duration">
                      Estimated Duration (minutes)
                    </Label>
                    <Input
                      id="scenario-duration"
                      type="number"
                      min="1"
                      value={scenario.estimatedDuration || 5}
                      onChange={(e) =>
                        handleScenarioChange(
                          "estimatedDuration",
                          Number.parseInt(e.target.value) || 5
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="scenario-points">Total Points</Label>
                    <Input
                      id="scenario-points"
                      type="number"
                      min="0"
                      value={scenario.totalPoints || 0}
                      onChange={(e) =>
                        handleScenarioChange(
                          "totalPoints",
                          Number.parseInt(e.target.value) || 0
                        )
                      }
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="scenario-tags">Tags (comma-separated)</Label>
                  <Input
                    id="scenario-tags"
                    value={(scenario.tags || []).join(", ")}
                    onChange={(e) =>
                      handleScenarioChange(
                        "tags",
                        e.target.value
                          .split(",")
                          .map((tag) => tag.trim())
                          .filter((tag) => tag.length > 0)
                      )
                    }
                    placeholder="Enter tags separated by commas (e.g., dental, hygiene, prevention)"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="scenario-published"
                    checked={scenario.isPublished}
                    onChange={(e) =>
                      handleScenarioChange("isPublished", e.target.checked)
                    }
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="scenario-published">Published</Label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="scenario-createdBy">Created By</Label>
                    <Input
                      id="scenario-createdBy"
                      value={scenario.createdBy}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="scenario-createdAt">Created At</Label>
                    <Input
                      id="scenario-createdAt"
                      value={new Date(scenario.createdAt).toLocaleDateString()}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="scenario-updatedAt">Last Updated</Label>
                    <Input
                      id="scenario-updatedAt"
                      value={new Date(scenario.updatedAt).toLocaleDateString()}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="scenario-id">Scenario ID</Label>
                    <Input
                      id="scenario-id"
                      value={scenario.id}
                      disabled
                      className="bg-gray-50 font-inter text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">
                    Scenario Statistics
                  </h4>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {scenario.hotspots?.length || 0}
                      </div>
                      <div className="text-sm text-blue-800">Hotspots</div>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {scenario.totalPoints || 0}
                      </div>
                      <div className="text-sm text-green-800">Total Points</div>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {scenario.estimatedDuration || 0}
                      </div>
                      <div className="text-sm text-purple-800">Minutes</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Hotspot Modal */}
        <HotspotModal
          key={editingHotspot?.id || "new"}
          isOpen={showHotspotModal}
          onClose={() => {
            setShowHotspotModal(false);
            setEditingHotspot(null);
          }}
          onSave={handleHotspotSave}
          scenarioId={scenario.id}
          scenarioTitle={scenario.title}
          mode={hotspotModalMode}
          hotspotData={
            editingHotspot
              ? {
                  position: editingHotspot.position,
                  type: editingHotspot.type,
                  title: editingHotspot.title,
                  content: editingHotspot.content,
                  points: editingHotspot.points,
                  choices: editingHotspot.choices,
                  pictureUrl: editingHotspot.pictureUrl,
                }
              : undefined
          }
          scenarioMediaUrl={scenario.mediaUrl}
          scenarioMediaType={scenario.type}
        />
      </main>
    </div>
  );
}
