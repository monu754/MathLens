import {HistoryRecord, SolveResponse} from '../types';

function createHistoryId(): string {
  return `history-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function buildHistoryRecord(params: {
  result: SolveResponse;
  equationRaw: string;
  imageThumbnail?: string | null;
}): HistoryRecord {
  const {result, equationRaw, imageThumbnail} = params;

  return {
    id: createHistoryId(),
    equation_raw: equationRaw,
    equation_final: result.equation,
    solve_type: result.solve_type,
    steps: result.steps,
    answer: result.answer,
    image_thumbnail: imageThumbnail ?? '',
    created_at: new Date().toISOString(),
    learning_mode_done: false,
    learning_mode_skipped: false,
  };
}
