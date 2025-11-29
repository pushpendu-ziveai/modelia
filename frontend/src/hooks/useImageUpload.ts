import { useState, useRef, ChangeEvent } from 'react';

interface ImageFile {
  file: File;
  preview: string;
}

interface UseImageUploadReturn {
  imageFile: ImageFile | null;
  error: string | null;
  handleImageChange: (e: ChangeEvent<HTMLInputElement>) => void;
  clearImage: () => void;
  clearError: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

export const useImageUpload = (): UseImageUploadReturn => {
  const [imageFile, setImageFile] = useState<ImageFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const previewUrl = useRef<string | null>(null);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setError(null);

    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Invalid file type. Please upload a JPEG or PNG image.');
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      setError('File size exceeds 10MB limit. Please choose a smaller file.');
      return;
    }

    // Clean up previous preview URL
    if (previewUrl.current) {
      URL.revokeObjectURL(previewUrl.current);
    }

    // Create preview URL
    const preview = URL.createObjectURL(file);
    previewUrl.current = preview;

    setImageFile({ file, preview });
  };

  const clearImage = (): void => {
    if (previewUrl.current) {
      URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = null;
    }
    setImageFile(null);
    setError(null);
  };

  const clearError = (): void => {
    setError(null);
  };

  return {
    imageFile,
    error,
    handleImageChange,
    clearImage,
    clearError,
  };
};
