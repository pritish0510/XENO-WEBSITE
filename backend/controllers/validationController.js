import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import {
  parseCsvFile,
  validateTransactions,
  writeOutputFiles,
  createChunks,
  createChunksZip,
  exportStats,
} from '../services/csvService.js';
import { loadValidationRules } from '../services/rulesService.js';
import { formatBytes } from '../utils/fileUtils.js';

/** In-memory job store for validation results metadata */
const jobs = new Map();

/**
 * Process uploaded CSV: parse, validate, generate outputs.
 */
export async function processUpload(file) {
  const jobId = uuidv4();
  const rules = loadValidationRules();

  const { rows, headers } = await parseCsvFile(file.path);

  if (rows.length === 0) {
    throw new Error('CSV file contains no data rows');
  }

  const validation = validateTransactions(rows);
  const { cleanPath, errorPath } = writeOutputFiles(
    jobId,
    validation.validRows,
    validation.invalidRows,
    validation.headers
  );

  const { chunkFiles, chunked } = createChunks(
    jobId,
    validation.validRows,
    validation.headers,
    rules.chunkThreshold
  );

  const statsPath = exportStats(jobId, validation.stats, validation.summaryTable);

  const job = {
    id: jobId,
    fileName: file.originalname,
    fileSize: file.size,
    fileSizeFormatted: formatBytes(file.size),
    createdAt: new Date().toISOString(),
    stats: validation.stats,
    summaryTable: validation.summaryTable,
    chunked,
    chunkCount: chunkFiles.length,
    chunkFiles: chunkFiles.map((c) => ({
      name: c.name,
      recordCount: c.recordCount,
    })),
    paths: {
      clean: cleanPath,
      errors: errorPath,
      stats: statsPath,
      upload: file.path,
    },
  };

  jobs.set(jobId, job);

  return job;
}

/**
 * Get job by ID.
 */
export function getJob(jobId) {
  return jobs.get(jobId);
}

/**
 * Get file path for download type.
 */
export function getDownloadPath(jobId, type) {
  const job = jobs.get(jobId);
  if (!job) return null;

  switch (type) {
    case 'clean':
      return job.paths.clean;
    case 'errors':
      return job.paths.errors;
    case 'stats':
      return job.paths.stats;
    default:
      return null;
  }
}

/**
 * Get chunk file path.
 */
export function getChunkPath(jobId, chunkName) {
  const job = jobs.get(jobId);
  if (!job) return null;
  const chunkPath = path.join(path.dirname(job.paths.clean), 'chunks', chunkName);
  return fs.existsSync(chunkPath) ? chunkPath : null;
}

/**
 * Create chunks ZIP for job.
 */
export async function getChunksZip(jobId) {
  const job = jobs.get(jobId);
  if (!job || !job.chunked) return null;
  return await createChunksZip(jobId);
}

export { jobs };
