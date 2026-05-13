# HTML to PDF API

A production-ready REST API for converting HTML or URLs to PDF using Puppeteer.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set your API keys:

```
PORT=3000
API_KEYS=your-secret-key-1,your-secret-key-2
```

### 3. Start the server

```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

---

## Endpoints

### `GET /api/health`

Health check — no auth required.

```bash
curl http://localhost:3000/api/health
# {"status":"ok"}
```

---

### `POST /api/convert`

Convert raw HTML to PDF.

**Headers:**
- `x-api-key: <your-key>` (required)
- `Content-Type: application/json`

**Body:**
```json
{
  "html": "<h1>Hello World</h1>",
  "format": "A4",
  "landscape": false,
  "printBackground": true,
  "margin": { "top": "20px", "right": "20px", "bottom": "20px", "left": "20px" }
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/convert \
  -H "x-api-key: key-abc123" \
  -H "Content-Type: application/json" \
  -d '{"html":"<h1>Hello</h1><p>World</p>"}' \
  --output output.pdf
```

---

### `POST /api/convert/url`

Convert a live URL to PDF.

**Body:**
```json
{
  "url": "https://example.com",
  "format": "A4",
  "landscape": false
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/convert/url \
  -H "x-api-key: key-abc123" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}' \
  --output example.pdf
```

---

## PDF Options

| Field | Type | Default | Description |
|---|---|---|---|
| `format` | string | `"A4"` | `"A4"` or `"Letter"` |
| `landscape` | boolean | `false` | Landscape orientation |
| `printBackground` | boolean | `true` | Include background colors/images |
| `margin` | object | none | `{ top, right, bottom, left }` in px |

---

## Error Responses

| Status | Meaning |
|---|---|
| 400 | Missing or invalid request body |
| 401 | Missing or invalid `x-api-key` |
| 404 | Route not found |
| 413 | Request body exceeds 10MB |
| 429 | Rate limit exceeded (50 req/hour per key) |
| 504 | Conversion timed out (30s max) |
| 500 | Internal server error |

---

## Deployment on Railway.app

### 1. Install the Railway CLI

```bash
npm install -g @railway/cli
railway login
```

### 2. Create and deploy the project

```bash
railway init
railway up
```

### 3. Set environment variables

In the Railway dashboard → your project → **Variables**, add:

```
API_KEYS=your-secret-key-1,your-secret-key-2
PORT=3000
```

Railway will automatically use the `start` script from `package.json`.

### Notes for Railway

- Puppeteer's bundled Chromium works on Railway without extra config thanks to the `--no-sandbox` flag already set.
- Railway auto-detects Node.js and installs dependencies from `package.json`.
- The `engines` field ensures Railway uses Node 18+.

---

## Rate Limiting

Each API key is limited to **50 requests per hour**. When exceeded, the API returns:

```json
{
  "error": "Too many requests",
  "message": "Rate limit exceeded: 50 requests per hour per API key. Try again later.",
  "retryAfter": 1234567890
}
```
