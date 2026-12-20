import { SearchFilters } from '../types';

export interface SmartFiltersResult {
  filters: Partial<SearchFilters>;
  reasoning: string;
}

export const getSmartFilters = async (userPrompt: string): Promise<SmartFiltersResult> => {
  const response = await fetch('/api/gemini/smart-filters', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt: userPrompt }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data && typeof data.error === 'string'
        ? data.error
        : 'Unable to reach the AI concierge right now. Please try searching manually.';
    throw new Error(message);
  }

  if (!data || !data.filters || typeof data.reasoning !== 'string') {
    throw new Error('Unexpected response format from AI concierge.');
  }

  return data as SmartFiltersResult;
};
