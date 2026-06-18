import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { UPLOADS_DIR, ensureDir } from '../utils/fileUtils.js';
import { loadValidationRules } from '../services/rulesService.js';

ensureDir(UPLOADS_DIR);

const rules = loadValidationRules();

/** Multer storage configuration */
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

/** Validate file type before accepting upload */
function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!rules.allowedFileTypes.includes(ext)) {
    return cb(new Error(`Invalid file type. Allowed: ${rules.allowedFileTypes.join(', ')}`), false);
  }
  cb(null, true);
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: rules.maxFileSizeMB * 1024 * 1024,
  },
});
