import {create} from 'zustand';

import {HistoryRecord, SolveResponse} from '../types';
import {getHistory, getSettings, saveHistory, saveSettings} from '../services/storage';

type AppStore = {
  history: HistoryRecord[];
  learningModeEnabled: boolean;
  latestResult: SolveResponse | null;
  latestScanThumbnail: string | null;
  loadBootstrapData: () => void;
  setLearningModeEnabled: (enabled: boolean) => void;
  setLatestResult: (result: SolveResponse | null) => void;
  setLatestScanThumbnail: (thumbnail: string | null) => void;
  appendHistory: (record: HistoryRecord) => void;
};

export const useAppStore = create<AppStore>(set => ({
  history: [],
  learningModeEnabled: true,
  latestResult: null,
  latestScanThumbnail: null,
  loadBootstrapData: () => {
    const settings = getSettings();
    set({
      history: getHistory(),
      learningModeEnabled: settings.learning_mode_default,
    });
  },
  setLearningModeEnabled: enabled => {
    const settings = getSettings();
    saveSettings({...settings, learning_mode_default: enabled});
    set({learningModeEnabled: enabled});
  },
  setLatestResult: result => set({latestResult: result}),
  setLatestScanThumbnail: thumbnail => set({latestScanThumbnail: thumbnail}),
  appendHistory: record => {
    saveHistory(record);
    set({history: getHistory()});
  },
}));
