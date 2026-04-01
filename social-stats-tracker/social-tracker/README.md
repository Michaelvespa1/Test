# Social Stats Tracker

Live social media analytics dashboard for Instagram, Facebook, TikTok, YouTube, LinkedIn, Pinterest, and Snapchat.

## Quick Start

1. Read `HOW_TO_DEPLOY.docx` — it walks you through everything step by step
2. Copy `.env.example` to `.env` and fill in your API keys
3. Run `db/schema.sql` on your PostgreSQL database
4. Deploy to Railway

## Local Development

```bash
npm install
cp .env.example .env   # fill in your keys
npm run dev            # runs on http://localhost:3000
```

## Tech Stack
- Next.js 14 (frontend + API routes)
- PostgreSQL (database)
- Redis (caching)
- AES-256 encryption for tokens
