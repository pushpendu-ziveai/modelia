import { useState, useCallback } from 'react';
import { apiClient, Generation } from '../services/api';

interface UseGenerateReturn {
  generate: (formData: FormData) => Promise<Generation>;
  abort: () => void;
  isGenerating: boolean;
  error: string | null;
  retryCount: number;
  clearError: () => void;
}

const MAX_RETRIES = 3;

export const useGenerate = (): UseGenerateReturn => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [abortController, setAbortController] = useState<AbortController | null>(null);

  const abort = useCallback((): void => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
      setIsGenerating(false);
      setError('Generation aborted');
    }
  }, [abortController]);

  const generate = useCallback(
    async (formData: FormData): Promise<Generation> => {
      setIsGenerating(true);
      setError(null);

      const controller = new AbortController();
      setAbortController(controller);

      let lastError: string | null = null;
      let attempts = 0;

      while (attempts < MAX_RETRIES) {
        try {
          const result = await apiClient.createGeneration(formData, controller.signal);
          setIsGenerating(false);
          setAbortController(null);
          setRetryCount(0);
          return result;
        } catch (err) {
          attempts++;
          setRetryCount(attempts);

          if (apiClient.isAxiosError(err)) {
            if (err.code === 'ERR_CANCELED') {
              throw new Error('Aborted');
            }

            if (err.response?.status === 503) {
              lastError = err.response.data?.message || 'Model overloaded';
              if (attempts < MAX_RETRIES) {
                // Exponential backoff
                await new Promise((resolve) =>
                  setTimeout(resolve, 1000 * Math.pow(2, attempts - 1))
                );
                continue;
              }
            } else {
              lastError = err.response?.data?.message || 'Generation failed';
              break;
            }
          } else {
            lastError = 'An unexpected error occurred';
            break;
          }
        }
      }

      setIsGenerating(false);
      setAbortController(null);
      setError(lastError || 'Generation failed after multiple attempts');
      throw new Error(lastError || 'Generation failed');
    },
    [abortController]
  );

  const clearError = useCallback((): void => {
    setError(null);
    setRetryCount(0);
  }, []);

  return {
    generate,
    abort,
    isGenerating,
    error,
    retryCount,
    clearError,
  };
};
