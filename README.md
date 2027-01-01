# ClearSpend

Upload a bank or card statement and get a plain-English breakdown of where the money goes and what to cut. Built for small businesses that want cost savings without handing their books to a bookkeeper.

**Live demo:** https://spendwise-ai-rose.vercel.app

[![ClearSpend home page: know exactly where your business is overspending](docs/screenshot.png)](https://spendwise-ai-rose.vercel.app)

Don't want to upload your own statement? Hit **See Sample Report** and have a look around first.

> The repo is still called Spendwise-AI, that was the earlier name. Same product :)

## What it does

| Feature | What you get |
|---|---|
| **Statement upload** | PDF or CSV statements, parsed in the browser. |
| **AI analysis** | Spending grouped into categories with recurring costs and savings suggestions. |
| **Report dashboard** | Charts and a summary you can read in a minute. |
| **Sample data** | Try it without uploading anything. |

## Run it locally

Needs Node 18+ and a free [Groq API key](https://console.groq.com/keys).

```bash
git clone https://github.com/JyotbirLamba13/Spendwise-AI && cd Spendwise-AI
npm install
cp .env.example .env.local   # then set GROQ_API_KEY
npm run dev                  # http://localhost:3000
```

Production:

```bash
npm run build
npm run start   # reads PORT, default 3000, serves dist/
```

## How it is built

- **Frontend:** React, Vite, Tailwind CSS, Recharts, Motion. Statements are parsed client-side with `pdfjs-dist`.
- **Server:** Express (`server.ts`) with Helmet and rate limiting. It sends the extracted text to Groq (`openai/gpt-oss-120b`) and validates the JSON report before returning it.
- The API key stays on the server. Never prefix it with `VITE_`, or it ends up in the browser bundle.
