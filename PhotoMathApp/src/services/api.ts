import {API_BASE_URL} from '../utils/constants';
import {SolveResponse} from '../types';

type SolvePayload = {
  ocr_text?: string;
  image_b64?: string;
  confidence?: number;
};

export async function solveEquation(payload: SolvePayload): Promise<SolveResponse> {
  const response = await fetch(`${API_BASE_URL}/solve`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => null);
    const message =
      errorPayload?.detail?.message ?? errorPayload?.message ?? 'Unable to solve this problem.';
    throw new Error(message);
  }

  return response.json();
}
