
export enum SummaryLength {
  SHORT = 'short',
  MEDIUM = 'medium',
  DETAILED = 'detailed'
}

export enum SummaryFormat {
  PARAGRAPH = 'paragraph',
  BULLET_POINTS = 'bullet_points',
  EXECUTIVE = 'executive'
}

export enum SummaryTone {
  PROFESSIONAL = 'professional',
  CASUAL = 'casual',
  ACADEMIC = 'academic',
  CONCISE = 'concise'
}

export interface SummaryResult {
  id: string;
  originalText: string;
  summary: string;
  keyPoints: string[];
  sentiment: string;
  timestamp: number;
  wordCountOriginal: number;
  wordCountSummary: number;
}

export interface SummaryOptions {
  length: SummaryLength;
  format: SummaryFormat;
  tone: SummaryTone;
}
