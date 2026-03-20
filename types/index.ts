export interface ChatMessage {
  timestamp: Date;
  sender: string;
  message: string;
  type: 'text' | 'media' | 'deleted' | 'system';
}

export interface ParsedChat {
  messages: ChatMessage[];
  participants: string[];
  startDate: Date;
  endDate: Date;
  totalMessages: number;
  label?: string;
}

export interface ResponseTimeStats {
  median: number;
  average: number;
  min: number;
  max: number;
  distribution: { range: string; count: number }[];
}

export interface ParticipantMetrics {
  name: string;
  messageCount: number;
  avgMessageLength: number;
  totalWords: number;
  emojiCount: number;
  topEmojis: { emoji: string; count: number }[];
  initiationCount: number;
  responseTime: ResponseTimeStats;
  messagesByHour: number[];
  messagesByDay: number[]; // 0=Sunday
}

export interface ActivityHeatmapData {
  day: number; // 0=Sunday
  hour: number;
  count: number;
}

export interface SessionCluster {
  start: Date;
  end: Date;
  messageCount: number;
  participants: string[];
}

export interface QuantitativeMetrics {
  participants: ParticipantMetrics[];
  activityHeatmap: ActivityHeatmapData[];
  sessions: SessionCluster[];
  totalDays: number;
  messagesPerDay: number;
}

export interface PatternEvidence {
  quote: string;
  timestamp: string;
  sender: string;
}

export interface AnalysisPattern {
  name: string;
  description: string;
  confidence: 'low' | 'medium' | 'high';
  evidence: PatternEvidence[];
  category: string;
}

// --- Module: Neurodiverse ---
export interface NeurodiverseAnalysis {
  adhd: AnalysisPattern[];
  autism: AnalysisPattern[];
  hsp: AnalysisPattern[];
  summary: string;
  disclaimer: string;
}

// --- Module: Toxic Patterns ---
export interface ToxicAnalysis {
  patterns: AnalysisPattern[];
  power_dynamic: string;
  summary: string;
  disclaimer: string;
}

// --- Module: Attachment Styles ---
export interface AttachmentAnalysis {
  participants: {
    name: string;
    style: string;
    indicators: AnalysisPattern[];
  }[];
  dynamic: string;
  summary: string;
  disclaimer: string;
}

// --- Module: Compatibility ---
export interface CompatibilityAnalysis {
  communication_match: AnalysisPattern[];
  humor_compatibility: AnalysisPattern[];
  needs_expression: AnalysisPattern[];
  overall_score: string;
  summary: string;
  disclaimer: string;
}

// --- Module: Emotional Chronicle ---
export interface EmotionalPhase {
  period: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'mixed';
  description: string;
  key_moments: PatternEvidence[];
}

export interface EmotionalChronicle {
  phases: EmotionalPhase[];
  turning_points: AnalysisPattern[];
  summary: string;
  disclaimer: string;
}

// --- All analyses combined ---
export type AnalysisModuleKey = 'neurodiverse' | 'toxic' | 'attachment' | 'compatibility' | 'chronicle';

export interface AllAnalyses {
  neurodiverse: NeurodiverseAnalysis | null;
  toxic: ToxicAnalysis | null;
  attachment: AttachmentAnalysis | null;
  compatibility: CompatibilityAnalysis | null;
  chronicle: EmotionalChronicle | null;
}

export interface AnalysisResult {
  neurodiverse: NeurodiverseAnalysis;
  quantitative: QuantitativeMetrics;
  analyzedAt: string;
}

export interface SavedAnalysisEntry {
  id: string;
  label?: string;
  participants: string[];
  startDate: string;
  endDate: string;
  totalMessages: number;
  savedAt: string;
  parsedChat: ParsedChat;
  metrics: QuantitativeMetrics;
  analyses: AllAnalyses;
}
