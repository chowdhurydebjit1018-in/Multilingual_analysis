export type Language = 'hindi' | 'english' | 'tamil' | 'bengali' | 'mixed';

export interface Token {
  id: string;
  text: string;
  language: Language;
  confidence: number;
  startTime?: number;
  endTime?: number;
}

export interface TranscriptSegment {
  id: string;
  tokens: Token[];
  text: string;
  confidence: number;
  startTime: number;
  endTime: number;
}

export interface Intent {
  label: string;
  displayLabel: string;
  confidence: number;
  icon: string;
}

export interface Entity {
  id: string;
  type: string;
  value: string;
  normalizedValue?: string;
  confidence: number;
}

export interface ActionCard {
  id: string;
  type: 'reminder' | 'ticket' | 'task' | 'summary';
  title: string;
  fields: { label: string; value: string }[];
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface ConversationTurn {
  id: string;
  timestamp: Date;
  userText: string;
  tokens: Token[];
  intents: Intent[];
  entities: Entity[];
  response: string;
  responseStyle: 'hinglish' | 'english' | 'simple';
  action?: ActionCard;
  confidence: number;
}

export interface AnalyticsData {
  languageDistribution: { name: string; value: number; color: string }[];
  intentFrequency: { intent: string; count: number }[];
  confidenceOverTime: { session: string; confidence: number }[];
  switchFrequency: number;
  totalSessions: number;
  avgConfidence: number;
  correctionRate: number;
}

export type PageType = 'landing' | 'demo' | 'liveVoice2' | 'upload' | 'workspace' | 'analytics' | 'accessibility' | 'api' | 'admin';
