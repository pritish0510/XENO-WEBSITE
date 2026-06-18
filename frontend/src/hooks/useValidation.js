import { useCallback, useState } from 'react';
import { api } from '@/services/api';

const ALLOWED_TYPES = ['.csv'];
const MAX_SIZE_MB = 10;

/**
 * Hook for file upload state and validation.
 */
export function useFileUpload() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateFile = useCallback((selectedFile) => {
    if (!selectedFile) {
      setError('No file selected');
      return false;
    }

    const ext = '.' + selectedFile.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED_TYPES.includes(ext)) {
      setError(`Invalid file type. Only ${ALLOWED_TYPES.join(', ')} files are allowed.`);
      return false;
    }

    if (selectedFile.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File size exceeds ${MAX_SIZE_MB}MB limit.`);
      return false;
    }

    setError(null);
    setFile(selectedFile);
    return true;
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      validateFile(droppedFile);
    },
    [validateFile]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileSelect = useCallback(
    (e) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) validateFile(selectedFile);
    },
    [validateFile]
  );

  const clearFile = useCallback(() => {
    setFile(null);
    setError(null);
  }, []);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  return {
    file,
    error,
    isDragging,
    validateFile,
    handleDrop,
    handleDragOver,
    handleDragLeave,
    handleFileSelect,
    clearFile,
    formatFileSize,
  };
}

/**
 * Hook for validation job processing.
 */
export function useValidation() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [validationError, setValidationError] = useState(null);

  const processFile = useCallback(async (file) => {
    setLoading(true);
    setProgress(0);
    setValidationError(null);
    setResult(null);

    try {
      const data = await api.uploadFile(file, setProgress);
      setResult(data);
      return data;
    } catch (err) {
      setValidationError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setValidationError(null);
    setProgress(0);
  }, []);

  return {
    loading,
    progress,
    result,
    validationError,
    processFile,
    reset,
  };
}
