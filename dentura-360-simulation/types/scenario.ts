export interface Hotspot {
  id: string;
  position?: { yaw: number; pitch: number };
  yaw?: number; // For direct yaw/pitch properties (assessment data)
  pitch?: number; // For direct yaw/pitch properties (assessment data)
  type: "info" | "interaction" | "choice";
  title: string;
  content: string;
  choices?: Array<{
    id: string;
    text: string;
    correct: boolean;
    explanation?: string;
  }>;
  questionId?: string;
  points?: number;
  pictureUrl?: string;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  type: "360-image" | "360-video" | "regular-image" | "regular-video";
  estimatedDuration: number;
  totalPoints: number;
  tags: string[];
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  mediaUrl: string;
  order: number;
  hotspots: Hotspot[];
}

export interface ScenarioFormData {
  title: string;
  description: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  estimatedDuration: number;
  tags: string[];
  createdBy: string;
  hotspots: Hotspot[];
}
