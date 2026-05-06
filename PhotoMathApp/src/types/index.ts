export type RootStackParamList = {
  Home: undefined;
  Scanner: {source?: ScanSource} | undefined;
  Result: {historyId?: string} | undefined;
  History: undefined;
  Onboarding: undefined;
};

export type ScanSource = 'camera' | 'gallery';

export type SolveType =
  | 'linear'
  | 'quadratic'
  | 'simultaneous'
  | 'arithmetic'
  | 'ratio'
  | 'percentage'
  | 'unsupported';

export type SolveResponse = {
  equation: string;
  solve_type: SolveType;
  steps: string[];
  answer: string;
  confidence?: number | null;
};

export type HistoryRecord = {
  id: string;
  equation_raw: string;
  equation_final: string;
  solve_type: SolveType;
  steps: string[];
  answer: string;
  image_thumbnail: string;
  created_at: string;
  learning_mode_done: boolean;
  learning_mode_skipped: boolean;
};

export type AppSettings = {
  onboarding_complete: boolean;
  learning_mode_default: boolean;
  history_limit: number;
};
