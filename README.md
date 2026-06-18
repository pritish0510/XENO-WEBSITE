# Transaction Data Validator

A production-quality web application for validating transaction CSV files. Upload order, product, and payment data — get instant validation results, cleaned exports, error reports, and optional CSV chunking.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React (Vite), Tailwind CSS, shadcn/ui, Recharts |
| Backend | Node.js, Express |
| File Upload | Multer |
| CSV Processing | csv-parser |
| CSV Export | json2csv |
| Archiving | archiver |

## Features

- **CSV Upload** — Drag-and-drop or file picker with type/size validation
- **Configurable Validation Engine** — Phone, date, payment, country, numeric, duplicate, and required field checks
- **Results Dashboard** — Stats cards, bar chart (error breakdown), pie chart (validity)
- **Cleaned Output** — `cleaned_output.csv` (valid rows only)
- **Error Report** — `error_report.csv` with `row_number`, `order_id`, `error_reason`
- **CSV Chunking** — Auto-split large files into downloadable chunks + ZIP
- **Dark Mode** — Toggle with persistence
- **Sample CSV** — Download template for testing
- **Export Statistics** — JSON export of validation stats
- **Configurable Rules** — `backend/config/validation-rules.json`

## Project Structure

```
transaction-data-validator/
├── frontend/                 # React + Vite app (deploy to Vercel)
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── lib/
│   └── vercel.json
├── backend/                  # Express API (deploy to Render)
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── validators/
│   ├── utils/
│   ├── config/
│   ├── uploads/
│   └── outputs/
├── samples/                  # Sample CSV files for testing
└── README.md
```

## CSV Format

Expected columns:

| Column | Description |
|--------|-------------|
| `order_id` | Unique order identifier |
| `order_date` | Date (YYYY-MM-DD, DD/MM/YYYY, or MM-DD-YYYY) |
| `customer_phone` | Phone number (validated per country) |
| `country_code` | IN, SG, US, UK, AU |
| `payment_method` | UPI, CARD, CASH, NETBANKING, WALLET |
| `product_id` | Product identifier |
| `product_name` | Product name (optional in rules but included in sample) |
| `quantity` | Numeric, non-negative |
| `amount` | Numeric, non-negative |
| `price` | Numeric, non-negative |

## Local Setup

### Prerequisites

- Node.js 18+
- npm

### Backend

```bash
cd backend
npm install
npm run dev
```

API runs at `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173` (proxies `/api` to backend)

### Environment Variables

**Backend (Render)**

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `FRONTEND_URL` | Frontend origin for CORS (e.g. `https://your-app.vercel.app`) |

**Frontend (Vercel)**

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API URL (e.g. `https://your-api.onrender.com`) |

For local dev, leave `VITE_API_URL` unset to use Vite proxy.

## Validation Rules

Edit `backend/config/validation-rules.json`:

```json
{
  "requiredFields": ["order_id", "order_date", ...],
  "phoneRules": {
    "IN": { "digits": 10, "label": "India" },
    "SG": { "digits": 8, "label": "Singapore" }
  },
  "allowedPaymentMethods": ["UPI", "CARD", "CASH", "NETBANKING", "WALLET"],
  "dateFormats": ["YYYY-MM-DD", "DD/MM/YYYY", "MM-DD-YYYY"],
  "chunkThreshold": 1000
}
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload and validate CSV |
| GET | `/api/job/:jobId` | Get job results |
| GET | `/api/download/clean/:jobId` | Download cleaned CSV |
| GET | `/api/download/errors/:jobId` | Download error report |
| GET | `/api/download/stats/:jobId` | Download stats JSON |
| GET | `/api/download/chunks/:jobId` | Download chunks ZIP |
| GET | `/api/download/chunk/:jobId/:name` | Download single chunk |
| GET | `/api/sample-csv` | Download sample CSV |
| GET | `/api/validation-rules` | Get validation rules |
| GET | `/health` | Health check |

## Testing

Sample files in `samples/`:

- `sample_transactions.csv` — 10 valid records
- `sample_transactions_invalid.csv` — Mixed valid/invalid records for error testing

To test chunking, lower `chunkThreshold` in validation rules or upload a CSV with 1000+ valid rows.

## Deployment

### Backend on Render

1. Create a new **Web Service** on [Render](https://render.com)
2. Connect your repo, set **Root Directory** to `backend`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add env var `FRONTEND_URL` = your Vercel URL
6. Ensure `PORT` is provided by Render (automatic)

### Frontend on Vercel

1. Import repo on [Vercel](https://vercel.com)
2. Set **Root Directory** to `frontend`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add env var `VITE_API_URL` = your Render backend URL

Alternatively, update `frontend/vercel.json` rewrites to point to your Render URL for API proxying.

## License

MIT
