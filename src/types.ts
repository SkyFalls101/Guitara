export type StringStatus = 'played' | 'open' | 'muted';

export interface FingerPosition {
  stringNumber: number; // 1 (high E) to 6 (low E)
  fret: number; // 0 for open, 1-12+ for frets
  finger?: number; // 1 = Index, 2 = Middle, 3 = Ring, 4 = Pinky
  note: string; // e.g. "C", "G", "E"
  status: StringStatus;
  isRoot?: boolean;
}

export interface GuitarChord {
  id: string;
  name: string;
  altName?: string;
  category: 'magic4' | 'backup3' | 'extended' | 'barre';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  positions: FingerPosition[]; // 6 strings
  barreFret?: number;
  anchorNotes?: string;
  tips: string[];
}

export interface SpiderStep {
  stringNum: number;
  fret: number;
  finger: number;
  note: string;
  stepLabel?: string;
  activePositions?: FingerPosition[];
}

export interface SpiderExercise {
  id: string;
  title: string;
  targetFinger: 'index' | 'middle' | 'ring' | 'pinky' | 'all';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  patternName: string;
  sequence: SpiderStep[];
  defaultBpm: number;
  tips: string[];
}

export interface SongRecommendation {
  id: string;
  title: string;
  artist: string;
  genre: string;
  chordsNeeded: string[];
  capoFret: number;
  difficulty: 'Easy' | 'Medium' | 'Challenging';
  strummingPattern: string; // e.g., "D - D U - U D U"
  readinessThreshold: number; // e.g. 60%
  description: string;
}

export interface UserProgress {
  skillLevel: 'Absolute Beginner' | 'Fast-Track Mastery' | 'Rhythm Guitarist' | 'Chord Virtuoso';
  totalMinutesPracticed: number;
  streakDays: number;
  lastPracticeDate: string;
  masteredChords: string[]; // chord IDs
  transitionSpeeds: Record<string, number[]>; // e.g., "G-D": [40, 65] (BPM)
  readinessScore: number; // 0 to 100
  spiderMastery: Record<string, number>; // exercise ID to max BPM achieved
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  suggestions?: string[];
}
