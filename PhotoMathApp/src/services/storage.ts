import {MMKV} from 'react-native-mmkv';

import {AppSettings, HistoryRecord} from '../types';
import {DEFAULT_SETTINGS} from '../utils/constants';

const storage = new MMKV();
const HISTORY_KEY = 'history_records';
const SETTINGS_KEY = 'app_settings';

export function getSettings(): AppSettings {
  const raw = storage.getString(SETTINGS_KEY);
  return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
}

export function saveSettings(settings: AppSettings): void {
  storage.set(SETTINGS_KEY, JSON.stringify(settings));
}

export function getHistory(): HistoryRecord[] {
  const raw = storage.getString(HISTORY_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveHistory(record: HistoryRecord): void {
  const settings = getSettings();
  const history = [record, ...getHistory()].slice(0, settings.history_limit);
  storage.set(HISTORY_KEY, JSON.stringify(history));
}

export function deleteHistoryRecord(id: string): void {
  const history = getHistory().filter(item => item.id !== id);
  storage.set(HISTORY_KEY, JSON.stringify(history));
}
