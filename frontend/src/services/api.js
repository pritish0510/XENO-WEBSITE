const API_BASE = import.meta.env.VITE_API_URL || '';

/**
 * API service for Transaction Data Validator backend.
 */
export const api = {
  async uploadFile(file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);

  // Simulate progress for UX during upload
    if (onProgress) {
      onProgress(10);
    }

    const response = await fetch(`${API_BASE}/api/upload`, {
      method: 'POST',
      body: formData,
    });

    if (onProgress) {
      onProgress(90);
    }

    const data = await response.json();

    if (onProgress) {
      onProgress(100);
    }

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Upload failed');
    }

    return data.data;
  },

  async getJob(jobId) {
    const response = await fetch(`${API_BASE}/api/job/${jobId}`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to fetch job');
    }
    return data.data;
  },

  getDownloadUrl(type, jobId, chunkName) {
    const base = `${API_BASE}/api/download`;
    switch (type) {
      case 'clean':
        return `${base}/clean/${jobId}`;
      case 'errors':
        return `${base}/errors/${jobId}`;
      case 'stats':
        return `${base}/stats/${jobId}`;
      case 'chunks':
        return `${base}/chunks/${jobId}`;
      case 'chunk':
        return `${base}/chunk/${jobId}/${chunkName}`;
      case 'sample':
        return `${API_BASE}/api/sample-csv`;
      default:
        return null;
    }
  },

  async getValidationRules() {
    const response = await fetch(`${API_BASE}/api/validation-rules`);
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to fetch rules');
    }
    return data.data;
  },
};
