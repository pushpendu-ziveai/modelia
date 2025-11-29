import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useGenerationStore } from '../store/generationStore';
import { useImageUpload } from '../hooks/useImageUpload';
import { useGenerate } from '../hooks/useGenerate';
import { ImageUpload } from './ImageUpload';
import { GenerationHistory } from './GenerationHistory';
import { DarkModeToggle } from './DarkModeToggle';
import { Generation } from '../services/api';

const STYLE_OPTIONS = [
  { value: 'realistic', label: 'Realistic' },
  { value: 'artistic', label: 'Artistic' },
  { value: 'vintage', label: 'Vintage' },
  { value: 'modern', label: 'Modern' },
];

export const Studio = (): JSX.Element => {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('realistic');
  const [showSuccess, setShowSuccess] = useState(false);

  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuthStore();
  const {
    generations,
    fetchGenerations,
    addGeneration,
    isLoading: historyLoading,
  } = useGenerationStore();
  const {
    imageFile,
    error: uploadError,
    handleImageChange,
    clearImage,
    clearError: clearUploadError,
  } = useImageUpload();
  const {
    generate,
    abort,
    isGenerating,
    error: generateError,
    retryCount,
    clearError: clearGenerateError,
  } = useGenerate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchGenerations();
  }, [isAuthenticated, navigate, fetchGenerations]);

  const handleSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    clearGenerateError();
    clearUploadError();
    setShowSuccess(false);

    if (!imageFile) {
      return;
    }

    const formData = new FormData();
    formData.append('image', imageFile.file);
    formData.append('prompt', prompt);
    formData.append('style', style);

    try {
      const result = await generate(formData);
      addGeneration(result);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 5000);
    } catch (err) {
      // Error is handled by useGenerate hook
    }
  };

  const handleRestore = (generation: Generation): void => {
    setPrompt(generation.prompt);
    setStyle(generation.style);
    // Note: We can't restore the original image file, but we show the generated one
    setShowSuccess(false);
  };

  const handleLogout = (): void => {
    logout();
    navigate('/login');
  };

  const displayError = uploadError || generateError;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Studio</h1>
          <div className="flex items-center gap-3">
            <DarkModeToggle />
            <button onClick={handleLogout} className="btn-secondary" aria-label="Logout">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Generation Form */}
          <div className="card dark:bg-gray-800">
            <h2 className="text-xl font-semibold mb-6 dark:text-white">Create Generation</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <ImageUpload
                onImageChange={handleImageChange}
                preview={imageFile?.preview || null}
                onClear={clearImage}
                disabled={isGenerating}
                error={uploadError}
              />

              <div>
                <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Prompt
                </label>
                <textarea
                  id="prompt"
                  name="prompt"
                  rows={4}
                  maxLength={500}
                  required
                  className="input-field resize-none"
                  placeholder="Describe your fashion vision..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={isGenerating}
                  aria-label="Generation prompt"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{prompt.length}/500 characters</p>
              </div>

              <div>
                <label htmlFor="style" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Style
                </label>
                <select
                  id="style"
                  name="style"
                  className="input-field"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  disabled={isGenerating}
                  aria-label="Style selection"
                >
                  {STYLE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {displayError && (
                <div
                  className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 px-4 py-3 rounded-lg animate-fade-in"
                  role="alert"
                  aria-live="polite"
                >
                  <p className="text-sm font-medium">{displayError}</p>
                  {retryCount > 0 && <p className="text-xs mt-1">Retry attempt: {retryCount}/3</p>}
                </div>
              )}

              {showSuccess && (
                <div
                  className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-200 px-4 py-3 rounded-lg animate-fade-in"
                  role="alert"
                  aria-live="polite"
                >
                  <p className="text-sm font-medium">Generation completed successfully!</p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={isGenerating || !imageFile || !prompt}
                  className="flex-1 btn-primary flex justify-center items-center"
                  aria-label="Generate"
                >
                  {isGenerating ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Generating...
                    </>
                  ) : (
                    'Generate'
                  )}
                </button>

                {isGenerating && (
                  <button
                    type="button"
                    onClick={abort}
                    className="btn-secondary"
                    aria-label="Abort generation"
                  >
                    Abort
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* History */}
          <div>
            <GenerationHistory
              generations={generations}
              onRestore={handleRestore}
              isLoading={historyLoading}
            />
          </div>
        </div>
      </main>
    </div>
  );
};
