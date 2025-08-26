
# Dominion AI – Streaming Mock (Next.js)

Courtroom‑ready Indian law demo with **streaming** responses and a simple **per‑IP rate limiter**.

## ✨ Features
- Next.js App Router
- Streaming tokens from OpenAI (`stream: true`)
- In‑memory rate limiter (20 req/min/IP)
- Tailwind CSS styling

## 🔧 Quick Start (Local)
```bash
npm install
cp .env.local.example .env.local
# paste your key
echo "OPENAI_API_KEY=sk-...REPLACE..." >> .env.local
npm run dev
# open http://localhost:3000
```

## ☁️ Deploy to Vercel
1. Push this repo to GitHub.
2. On https://vercel.com → **New Project** → Import the repo.
3. Add an **Environment Variable**:  
   - `OPENAI_API_KEY = sk-...`
4. Deploy. You’ll get a public URL instantly.

## 📁 Project Structure
```
app/
  api/
    chat/
      route.ts        # Backend route: streams tokens, rate-limited
  layout.tsx
  page.tsx            # Frontend UI
styles/
  globals.css
next.config.mjs
tailwind.config.mjs
postcss.config.mjs
package.json
.env.local.example
LICENSE
```

## ⚠️ Notes
- The rate limiter is **in-memory**. Use Redis in production.
- Keep your `OPENAI_API_KEY` secret. Do **not** commit `.env.local`.
- For stricter compliance, add auth + request logging + usage quotas.
