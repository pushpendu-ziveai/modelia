import { ChangeEvent } from 'react';

interface ImageUploadProps {
  onImageChange: (e: ChangeEvent<HTMLInputElement>) => void;
  preview: string | null;
  onClear: () => void;
  disabled?: boolean;
  error?: string | null;
}

export const ImageUpload = ({
  onImageChange,
  preview,
  onClear,
  disabled = false,
  error,
}: ImageUploadProps): JSX.Element => {
  return (
    <div className="space-y-4">
      <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        Upload Image
      </label>

      {!preview ? (
        <div className="flex items-center justify-center w-full">
          <label
            htmlFor="image-upload"
            className={`flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 ${
              disabled ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <svg
                className="w-10 h-10 mb-3 text-gray-400 dark:text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">PNG or JPEG (MAX. 10MB)</p>
            </div>
            <input
              id="image-upload"
              type="file"
              className="hidden"
              accept="image/jpeg,image/jpg,image/png"
              onChange={onImageChange}
              disabled={disabled}
              aria-label="Upload image file"
            />
          </label>
        </div>
      ) : (
        <div className="relative animate-fade-in">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-64 object-contain rounded-lg bg-gray-100 dark:bg-gray-800"
          />
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-110 transition-transform duration-200"
            aria-label="Remove image"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}

      {error && (
        <div
          className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 px-4 py-2 rounded-lg animate-fade-in"
          role="alert"
        >
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
};
