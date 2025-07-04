// Story Graph Types - TypeScript interfaces to replace Python data structures
export interface StoryElement {
  id: string;
  name: string;
  type: 'character' | 'location' | 'technology' | 'concept' | 'theme';
  description?: string;
  metadata: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface Character extends StoryElement {
  type: 'character';
  role?: string;
  emotionalState?: string;
  motivations?: string[];
  appearanceDescription?: string;
  relationships?: string[];
}

export interface Location extends StoryElement {
  type: 'location';
  locationType?: string;
  atmosphere?: string;
  significance?: string;
  physicalDescription?: string;
}

export interface Technology extends StoryElement {
  type: 'technology';
  techType?: string;
  status?: 'active' | 'inactive' | 'developing' | 'destroyed';
  purpose?: string;
  threatLevel?: 'low' | 'medium' | 'high' | 'critical';
}

export interface Concept extends StoryElement {
  type: 'concept';
  conceptType?: string;
  significance?: string;
  currentState?: string;
  evolution?: string[];
}

export interface Theme extends StoryElement {
  type: 'theme';
  themeType?: string;
  manifestation?: string;
  symbolism?: string;
}

export interface StoryRelationship {
  id: string;
  source: string;
  target: string;
  type: 'observes' | 'operates' | 'collaborates' | 'inhabits' | 'executes' | 'influences' | 'contains' | 'seeks' | 'opposes' | 'advises' | 'related';
  description?: string;
  strength?: 'weak' | 'moderate' | 'strong';
  metadata: Record<string, any>;
  createdAt: string;
}

export interface StoryScene {
  id: string;
  title: string;
  description?: string;
  timestamp?: string;
  location?: string;
  duration?: string;
  elements: StoryElement[];
  relationships: StoryRelationship[];
  narrative?: string;
  metadata: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface StoryGraph {
  id: string;
  metadata: {
    title: string;
    description?: string;
    version: string;
    author?: string;
    created: string;
    modified: string;
    tags?: string[];
  };
  elements: StoryElement[];
  relationships: StoryRelationship[];
  scenes: StoryScene[];
  timeline?: TimelineEvent[];
}

export interface TimelineEvent {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  duration?: string;
  sceneId: string;
  participants: string[];
  location?: string;
  significance?: 'low' | 'medium' | 'high' | 'critical';
  metadata: Record<string, any>;
}

export interface StoryGraphConfig {
  autoExtract: boolean;
  relationshipPatterns: Record<string, string>;
  visualizationOptions: {
    theme: 'light' | 'dark' | 'auto';
    layout: 'timeline' | 'graph' | 'hybrid';
    showMetadata: boolean;
    interactive: boolean;
  };
  exportFormats: ('json' | 'yaml' | 'csv' | 'mermaid' | 'timeline_js')[];
}

export interface StoryGraphAnalysis {
  consistency: {
    issues: string[];
    warnings: string[];
    suggestions: string[];
  };
  statistics: {
    totalElements: number;
    elementCounts: Record<string, number>;
    relationshipCounts: Record<string, number>;
    sceneCount: number;
    timelineSpan?: string;
  };
  centralElements: Array<{
    id: string;
    name: string;
    type: string;
    centrality: number;
    connections: number;
  }>;
  characterArcs: Record<string, Array<{
    sceneId: string;
    timestamp?: string;
    emotionalState?: string;
    role?: string;
  }>>;
} 