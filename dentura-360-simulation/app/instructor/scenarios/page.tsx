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
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Search, Edit, Trash2, Eye, Clock, Video, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import type { Scenario } from "@/types/scenario";
import { apiClient } from "@/lib/api-client";

export default function ScenariosPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch scenarios from API
  useEffect(() => {
    const fetchScenarios = async () => {
      if (!user?.id) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const data = await apiClient.scenarios.getScenarios({
          // createdBy: user.id
        });
        setScenarios(data as Scenario[]);
      } catch (err) {
        console.error('Error fetching scenarios:', err);
        setError('Failed to load scenarios. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchScenarios();
  }, [user?.id]);

  const handleDeleteScenario = async (id: string) => {
    try {
      await fetch(`/api/scenarios/${id}`, {
        method: 'DELETE',
      });
      // Remove from local state
      setScenarios(prev => prev.filter(scenario => scenario.id !== id));
    } catch (err) {
      console.error('Error deleting scenario:', err);
      alert('Failed to delete scenario. Please try again.');
    }
  };

  const handleEditScenario = (scenario: Scenario) => {
    router.push(`/instructor/scenarios/edit/${scenario.id}`);
  };

  const handlePreviewScenario = (scenario: Scenario) => {
    // TODO: Implement preview functionality
    console.log("Preview scenario:", scenario.id);
  };

  // Filter scenarios by search only (title or description)
  const filteredScenarios = scenarios.filter(scenario => {
    const matchesSearch =
      scenario.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scenario.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <PageHeader
        title="Scenario Management"
        icon={<Video className="h-6 w-6 text-blue-600" />}
        backHref="/instructor"
        backLabel="Dashboard"
        actionHref="/instructor/scenarios/create"
        actionLabel="Create Scenario"
        actionIcon={<Plus className="h-4 w-4" />}
        description="Manage your 360° simulation scenarios and content"
      />
      {/* Search Filter */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search scenarios..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Scenarios Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto" />
          <p className="mt-2 text-gray-600">Loading scenarios...</p>
        </div>
      ) : error ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-red-500 mb-4">
              <AlertCircle className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
            <p className="text-gray-500">{error}</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      ) : filteredScenarios.length === 0 ? (
        <div className="text-center py-12">
          <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No scenarios found
          </h3>
          <p className="text-gray-600 mb-4">
            {searchTerm
              ? "Try adjusting your search terms."
              : "Get started by creating your first scenario."}
          </p>
          <Link href="/instructor/scenarios/create">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Scenario
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredScenarios.map((scenario) => (
            <Card
              key={scenario.id}
              className="hover:shadow-md transition-shadow"
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-base line-clamp-2 mb-2">
                      {scenario.title}
                    </CardTitle>
                  </div>
                  <div className="flex space-x-1 ml-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handlePreviewScenario(scenario)}
                      title="Preview"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditScenario(scenario)}
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" title="Delete">
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Scenario</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete this scenario? This
                            action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteScenario(scenario.id)}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="line-clamp-3 mb-4">
                  {scenario.description}
                </CardDescription>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="h-4 w-4 mr-2" />
                    Duration: {scenario.estimatedDuration || "N/A"} min
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Video className="h-4 w-4 mr-2" />
                    Type: {scenario.type}
                  </div>
                  <div className="flex items-center text-sm text-gray-600 break-all">
                    <span className="mr-2 font-medium">Media:</span>
                    {scenario.mediaUrl ? (
                      <a
                        href={scenario.mediaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline break-all"
                      >
                        {scenario.mediaUrl}
                      </a>
                    ) : (
                      <span className="text-gray-400">None</span>
                    )}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="mr-2 font-medium">Hotspots:</span>
                    {scenario.hotspotCount ?? 0}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}