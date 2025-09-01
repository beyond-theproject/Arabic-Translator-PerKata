
export interface GrammaticalAnalysis {
  nahwu: string;
  sharaf: string;
  fiil: string;
}

export interface WordTranslation {
  arabic: string;
  translation: string;
  pronunciation: string;
  analysis: GrammaticalAnalysis;
  confidence?: number;
}

export interface HistoryEntry {
  id: string;
  date: string; // ISO string
  query: string; 
  translations: WordTranslation[];
}