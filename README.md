# Signl. — AI Stock Intelligence

> Real-time sentiment, earnings prediction, and macro regime convergence — powered by Polygon.io + Claude AI.

---

## What It Does

Signl pulls live market data for any ticker and runs it through three AI analysis layers:

1. **Sentiment** — News + price momentum scoring with specific drivers and risks
2. **Earnings Prediction** — Beat probability, estimate direction, surprise factors  
3. **Macro Regime** — Current market environment and how this stock typically performs in it
4. **Convergence Signal** — BUY / HOLD / AVOID with conviction score when all three align

---

## Tech Stack

- **Frontend + Backend**: Next.js 14 (App Router)
- **Live Data**: Polygon.io (free tier — 5 API calls/min)
- **AI Analysis**: Anthropic Claude claude-opus-4-5
- **Deployment**: Vercel

---

## Local Setup

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/signl.git
cd signl
npm install
```

### 2. Get your API keys

**Polygon.io** (free):
1. Go to [polygon.io](https://polygon.io)
2. Sign up → Dashboard → API Keys
3. Copy your free key (5 calls/min on free tier)

**Anthropic** (you already have this from your other projects):
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. API Keys → Create Key

### 3. Set environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```
POLYGON_API_KEY=your_polygon_key_here
ANTHROPIC_API_KEY=your_anthropic_key_here
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

### Option A — Vercel CLI (fastest)

```bash
npm i -g vercel
vercel

# Follow prompts, then add env vars:
vercel env add POLYGON_API_KEY
vercel env add ANTHROPIC_API_KEY

# Deploy to production:
vercel --prod
```

### Option B — GitHub + Vercel Dashboard

1. Push to GitHub:
```bash
git init
git add .
git commit -m "Initial Signl commit"
git remote add origin https://github.com/mcdavies4/signl.git
git push -u origin main
```

2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo

3. Add Environment Variables in the Vercel dashboard:
   - `POLYGON_API_KEY` → your Polygon key
   - `ANTHROPIC_API_KEY` → your Anthropic key

4. Deploy → Done ✅

---

## Project Structure

```
signl/
├── app/
│   ├── api/
│   │   ├── stock/route.js       ← Polygon.io live data endpoint
│   │   └── analyse/route.js     ← Claude AI analysis endpoint
│   ├── page.js                  ← Main UI
│   ├── page.module.css          ← Styles
│   ├── layout.js                ← Root layout + metadata
│   └── globals.css              ← Global styles
├── lib/
│   ├── polygon.js               ← Polygon API + technicals computation
│   └── claude.js                ← Claude AI integration
├── .env.local.example
├── vercel.json
└── package.json
```

---

## Monetisation Roadmap

- **Free tier**: 3 analyses/day
- **Pro (£9/mo)**: Unlimited + watchlist + email alerts
- **Team (£29/mo)**: Multi-user + portfolio view + Slack alerts

Add Stripe with `npm install stripe` and a `/api/checkout` route — same pattern as your Ledgr setup.

---

## Rate Limits

Polygon.io free tier: 5 API calls/minute. The app makes 4 calls per analysis (snapshot, details, aggregates, news) so you're within limits. Upgrade to Starter ($29/mo) for unlimited calls if traffic grows.

---

## Disclaimer

Signl is for educational purposes only. Not financial advice.
