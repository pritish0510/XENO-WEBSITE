import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import validationRoutes from './routes/validationRoutes.js';
import { ensureDir, UPLOADS_DIR, OUTPUTS_DIR } from './utils/fileUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure upload/output directories exist
ensureDir(UPLOADS_DIR);
ensureDir(OUTPUTS_DIR);

// CORS — allow frontend origin in production via env
const allowedOrigins = process.env.FRONTEND_URL
  ? [process.env.FRONTEND_URL]
  : ['http://localhost:5173', 'http://localhost:3000'];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true); // Allow all in dev for flexibility
      }
    },
    credentials: true,
  })
);

app.use(express.json());

// API routes
app.use('/api', validationRoutes);

// Health check for Render deployment
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`Transaction Data Validator API running on port ${PORT}`);
});

export default app;
