import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import {
  processUpload,
  getJob,
  getDownloadPath,
  getChunkPath,
  getChunksZip,
} from '../controllers/validationController.js';
import { upload } from './uploadMiddleware.js';
import { getValidationRules } from '../services/rulesService.js';
import { SAMPLES_DIR } from '../utils/fileUtils.js';

const router = Router();

/**
 * POST /api/upload — Upload and validate CSV
 */
router.post('/upload', (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Upload failed',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    try {
      const job = await processUpload(req.file);
      res.json({
        success: true,
        message: 'File validated successfully',
        data: {
          jobId: job.id,
          fileName: job.fileName,
          fileSize: job.fileSize,
          fileSizeFormatted: job.fileSizeFormatted,
          stats: job.stats,
          summaryTable: job.summaryTable,
          chunked: job.chunked,
          chunkCount: job.chunkCount,
          chunkFiles: job.chunkFiles,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || 'Validation failed',
      });
    }
  });
});

/**
 * GET /api/job/:jobId — Get job status and results
 */
router.get('/job/:jobId', (req, res) => {
  const job = getJob(req.params.jobId);
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job not found' });
  }

  res.json({
    success: true,
    data: {
      jobId: job.id,
      fileName: job.fileName,
      fileSizeFormatted: job.fileSizeFormatted,
      stats: job.stats,
      summaryTable: job.summaryTable,
      chunked: job.chunked,
      chunkCount: job.chunkCount,
      chunkFiles: job.chunkFiles,
    },
  });
});

/**
 * GET /api/download/clean/:jobId
 */
router.get('/download/clean/:jobId', (req, res) => {
  const filePath = getDownloadPath(req.params.jobId, 'clean');
  if (!filePath || !fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'File not found' });
  }
  res.download(filePath, 'cleaned_output.csv');
});

/**
 * GET /api/download/errors/:jobId
 */
router.get('/download/errors/:jobId', (req, res) => {
  const filePath = getDownloadPath(req.params.jobId, 'errors');
  if (!filePath || !fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'File not found' });
  }
  res.download(filePath, 'error_report.csv');
});

/**
 * GET /api/download/stats/:jobId
 */
router.get('/download/stats/:jobId', (req, res) => {
  const filePath = getDownloadPath(req.params.jobId, 'stats');
  if (!filePath || !fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'File not found' });
  }
  res.download(filePath, 'validation_stats.json');
});

/**
 * GET /api/download/chunks/:jobId — ZIP of all chunks
 */
router.get('/download/chunks/:jobId', async (req, res) => {
  try {
    const zipPath = await getChunksZip(req.params.jobId);
    if (!zipPath) {
      return res.status(404).json({
        success: false,
        message: 'No chunks available for this job',
      });
    }
    res.download(zipPath, 'chunks.zip');
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create ZIP',
    });
  }
});

/**
 * GET /api/download/chunk/:jobId/:chunkName — Single chunk download
 */
router.get('/download/chunk/:jobId/:chunkName', (req, res) => {
  const filePath = getChunkPath(req.params.jobId, req.params.chunkName);
  if (!filePath) {
    return res.status(404).json({ success: false, message: 'Chunk not found' });
  }
  res.download(filePath, req.params.chunkName);
});

/**
 * GET /api/sample-csv — Download sample CSV
 */
router.get('/sample-csv', (_req, res) => {
  const samplePath = path.join(SAMPLES_DIR, 'sample_transactions.csv');
  if (!fs.existsSync(samplePath)) {
    return res.status(404).json({ success: false, message: 'Sample file not found' });
  }
  res.download(samplePath, 'sample_transactions.csv');
});

/**
 * GET /api/validation-rules — Get current validation rules
 */
router.get('/validation-rules', (_req, res) => {
  res.json({ success: true, data: getValidationRules() });
});

export default router;
