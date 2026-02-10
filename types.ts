
export interface BusinessDetails {
  name: string;
  budget: string;
  location: string;
  skillLevel: string;
}

export interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export type Language = 'en' | 'hi' | 'te';

export enum SkillLevel {
  BEGINNER = 'Beginner (No special training)',
  INTERMEDIATE = 'Intermediate (Knows basic work)',
  EXPERT = 'Expert (Highly skilled)'
}

export interface BusinessInsights {
  confidence: 'High' | 'Medium' | 'Low';
  confidenceReason: string;
  rejectedIdeas: { name: string; reason: string }[];
  risks: string[];
  roadmap: string[];
  localImpact: string;
}
