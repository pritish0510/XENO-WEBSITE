import fs from 'fs';
import path from 'path';
import { ROOT_DIR } from '../utils/fileUtils.js';

const RULES_PATH = path.join(ROOT_DIR, 'config', 'validation-rules.json');

let cachedRules = null;

/**
 * Load validation rules from config file.
 * Rules are cached after first load for performance.
 */
export function loadValidationRules() {
  if (cachedRules) return cachedRules;
  const raw = fs.readFileSync(RULES_PATH, 'utf-8');
  cachedRules = JSON.parse(raw);
  return cachedRules;
}

/**
 * Reload rules from disk (useful when config file is updated).
 */
export function reloadValidationRules() {
  cachedRules = null;
  return loadValidationRules();
}

/**
 * Get a copy of rules for API responses.
 */
export function getValidationRules() {
  return { ...loadValidationRules() };
}
