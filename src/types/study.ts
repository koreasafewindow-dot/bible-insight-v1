export type OriginalLanguageType = '히브리어' | '그리스어' | '아람어' | '히브리어 / 그리스어' | '그리스어 / 히브리어';

export interface OriginalWordInfo {
  language: OriginalLanguageType;
  originalScript: string;
  koreanTranslit: string;
  englishTranslit: string;
  basicMeaning: string;
  biblicalNuance: string;
  secondaryWord?: {
    language: OriginalLanguageType;
    originalScript: string;
    koreanTranslit: string;
    englishTranslit: string;
    basicMeaning: string;
  };
}

export interface IllustrationItem {
  title: string;
  type: '성경적 예' | '일상 비유' | '역사적 배경';
  description: string;
  applicationPoint: string;
  referenceVerse?: string;
}

export interface InsightEntry {
  id: string;
  title: string;
  englishTitle: string;
  chosung: string;
  category: '성경 인물' | '주요 교리' | '그리스도인 특성' | '성경 지명' | '제도·역사' | '생활·비유' | string;
  summary: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
  keyScriptures: string[];
  relatedPlaces: string[];
  originalWord?: OriginalWordInfo;
  illustrations?: IllustrationItem[];
  personalGeoLangNote?: string;
  reflectionQuestions?: string[];
  linkedIndexId?: string;
  isUserEdited?: boolean;
  updatedAt?: string;
}

export interface PlaceInfo {
  id: string;
  name: string;
  aliases?: string[];
  englishName: string;
  mapRegion: 'levant' | 'mediterranean';
  /** SVG coordinates on 0..400 x 0..480 viewBox */
  coords: { x: number; y: number };
  modernRegion: string;
  distanceAndDirection: string;
  geographicalFeatures: string;
  biblicalSignificance: string;
  elevation?: string;
}

export interface ScriptureVerse {
  ref: string;
  book: string;
  chapterVerse: string;
  text: string;
  translationNote?: string;
}

export interface OfficialIndexItem {
  id: string;
  term: string;
  englishTerm: string;
  chosung: string;
  category: string;
  volumeRef: string;
  linkedEntryId?: string;
}

export type HighlightColor = 'yellow' | 'green' | 'blue';

export interface HighlightRecord {
  id: string;
  entryId: string;
  text: string;
  color: HighlightColor;
  createdAt: string;
}

export interface PersonalStudyState {
  notes: Record<string, string>;
  highlights: Record<string, HighlightRecord[]>;
  readIds: string[];
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  entries?: InsightEntry[];
  scriptureDB?: Record<string, ScriptureVerse>;
  placeDB?: Record<string, PlaceInfo>;
  officialIndex?: OfficialIndexItem[];
  personal?: PersonalStudyState;
}

export interface MergeSummary {
  addedEntries: number;
  updatedEntries: number;
  addedScriptures: number;
  addedPlaces: number;
  mergedNotes: number;
  mergedHighlights: number;
  mergedReadIds: number;
}
