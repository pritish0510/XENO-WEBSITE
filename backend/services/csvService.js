import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import { Parser } from 'json2csv';
import archiver from 'archiver';
import { loadValidationRules } from '../services/rulesService.js';
import {
  validatePhone,
  validateDate,
  validatePayment,
  validateCountryCode,
  validateNumericFields,
  validateRequiredFields,
  findDuplicateOrderIds,
} from '../validators/transactionValidator.js';
import { ensureDir, OUTPUTS_DIR } from '../utils/fileUtils.js';

/**
 * Parse CSV file into array of row objects.
 */
export async function parseCsvFile(filePath) {
  const rows = [];
  let headers = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('headers', (h) => {
        headers = h;
      })
      .on('data', (row) => rows.push(row))
      .on('end', () => resolve({ rows, headers }))
      .on('error', reject);
  });
}

/**
 * Categorize errors for dashboard breakdown.
 */
function categorizeError(errorMsg) {
  const lower = errorMsg.toLowerCase();
  if (lower.includes('phone')) return 'phone';
  if (lower.includes('date')) return 'date';
  if (lower.includes('payment')) return 'payment';
  if (lower.includes('country')) return 'country';
  if (lower.includes('duplicate')) return 'duplicate';
  if (lower.includes('negative') || lower.includes('number')) return 'numeric';
  if (lower.includes('required') || lower.includes('empty') || lower.includes('missing')) return 'required';
  return 'other';
}

/**
 * Run full validation on parsed CSV rows.
 */
export function validateTransactions(rows) {
  const rules = loadValidationRules();
  const duplicateOrderIds = findDuplicateOrderIds(rows);

  const validRows = [];
  const invalidRows = [];
  const errorBreakdown = {
    phone: 0,
    date: 0,
    payment: 0,
    country: 0,
    duplicate: 0,
    numeric: 0,
    required: 0,
    other: 0,
  };

  const summaryTable = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2; // 1-based + header row
    const errors = [];

    // Required & empty checks
    errors.push(...validateRequiredFields(row, rules.requiredFields));

    // Country code
    errors.push(...validateCountryCode(row.country_code, rules.phoneRules));

    // Phone (only if country is valid)
    if (row.country_code && rules.phoneRules[String(row.country_code).trim().toUpperCase()]) {
      errors.push(
        ...validatePhone(row.customer_phone, String(row.country_code).trim().toUpperCase(), rules.phoneRules)
      );
    }

    // Date
    errors.push(...validateDate(row.order_date, rules.dateFormats));

    // Payment
    errors.push(...validatePayment(row.payment_method, rules.allowedPaymentMethods));

    // Numeric fields
    errors.push(...validateNumericFields(row, rules.numericFields));

    // Duplicate order ID
    const orderId = String(row.order_id || '').trim();
    if (orderId && duplicateOrderIds.has(orderId)) {
      errors.push(`Duplicate order ID: ${orderId}`);
    }

    // Categorize errors for breakdown
    errors.forEach((err) => {
      const cat = categorizeError(err);
      errorBreakdown[cat]++;
    });

    const summaryEntry = {
      row_number: rowNumber,
      order_id: orderId,
      status: errors.length === 0 ? 'valid' : 'invalid',
      error_count: errors.length,
      errors: errors.join('; '),
    };
    summaryTable.push(summaryEntry);

    if (errors.length === 0) {
      validRows.push(row);
    } else {
      invalidRows.push({
        row_number: rowNumber,
        order_id: orderId,
        error_reason: errors.join('; '),
        ...row,
      });
    }
  });

  const total = rows.length;
  const validCount = validRows.length;
  const invalidCount = invalidRows.length;
  const successPercentage = total > 0 ? ((validCount / total) * 100).toFixed(2) : '0.00';

  return {
    stats: {
      totalRecords: total,
      validRecords: validCount,
      invalidRecords: invalidCount,
      successPercentage: parseFloat(successPercentage),
      errorBreakdown,
    },
    validRows,
    invalidRows,
    summaryTable,
    headers: rows.length > 0 ? Object.keys(rows[0]) : [],
  };
}

/**
 * Write cleaned output and error report CSV files.
 */
export function writeOutputFiles(jobId, validRows, invalidRows, headers) {
  const jobDir = path.join(OUTPUTS_DIR, jobId);
  ensureDir(jobDir);

  const cleanPath = path.join(jobDir, 'cleaned_output.csv');
  const errorPath = path.join(jobDir, 'error_report.csv');

  if (validRows.length > 0) {
    const cleanParser = new Parser({ fields: headers });
    fs.writeFileSync(cleanPath, cleanParser.parse(validRows));
  } else {
    fs.writeFileSync(cleanPath, headers.join(',') + '\n');
  }

  if (invalidRows.length > 0) {
    const errorFields = ['row_number', 'order_id', 'error_reason'];
    const extraFields = headers.filter((h) => !errorFields.includes(h));
    const errorParser = new Parser({ fields: [...errorFields, ...extraFields] });
    const errorData = invalidRows.map(({ row_number, order_id, error_reason, ...rest }) => ({
      row_number,
      order_id,
      error_reason,
      ...rest,
    }));
    fs.writeFileSync(errorPath, errorParser.parse(errorData));
  } else {
    fs.writeFileSync(errorPath, 'row_number,order_id,error_reason\n');
  }

  return { cleanPath, errorPath, jobDir };
}

/**
 * Split valid rows into chunks if exceeding threshold.
 */
export function createChunks(jobId, validRows, headers, threshold) {
  const jobDir = path.join(OUTPUTS_DIR, jobId);
  const chunksDir = path.join(jobDir, 'chunks');
  ensureDir(chunksDir);

  const chunkFiles = [];

  if (validRows.length <= threshold) {
    return { chunkFiles, chunked: false };
  }

  const parser = new Parser({ fields: headers });
  let chunkIndex = 1;

  for (let i = 0; i < validRows.length; i += threshold) {
    const chunk = validRows.slice(i, i + threshold);
    const chunkPath = path.join(chunksDir, `chunk_${chunkIndex}.csv`);
    fs.writeFileSync(chunkPath, parser.parse(chunk));
    chunkFiles.push({
      name: `chunk_${chunkIndex}.csv`,
      path: chunkPath,
      recordCount: chunk.length,
    });
    chunkIndex++;
  }

  return { chunkFiles, chunked: true };
}

/**
 * Create ZIP archive of chunk files.
 */
export async function createChunksZip(jobId) {
  const chunksDir = path.join(OUTPUTS_DIR, jobId, 'chunks');
  const zipPath = path.join(OUTPUTS_DIR, jobId, 'chunks.zip');

  if (!fs.existsSync(chunksDir)) {
    return null;
  }

  const files = fs.readdirSync(chunksDir).filter((f) => f.endsWith('.csv'));
  if (files.length === 0) return null;

  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => resolve(zipPath));
    archive.on('error', reject);

    archive.pipe(output);
    files.forEach((file) => {
      archive.file(path.join(chunksDir, file), { name: file });
    });
    archive.finalize();
  });
}

/**
 * Export validation statistics as JSON file.
 */
export function exportStats(jobId, stats, summaryTable) {
  const jobDir = path.join(OUTPUTS_DIR, jobId);
  ensureDir(jobDir);
  const statsPath = path.join(jobDir, 'validation_stats.json');

  const exportData = {
    generatedAt: new Date().toISOString(),
    stats,
    summary: summaryTable,
  };

  fs.writeFileSync(statsPath, JSON.stringify(exportData, null, 2));
  return statsPath;
}
