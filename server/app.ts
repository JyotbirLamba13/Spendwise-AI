import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { analyzeStatement, AnalysisError } from './analyze.js';

/** The API on its own, shared by the local server (server.ts) and Vercel (api/). */
export function createApiApp() {
  const app = express();

  // Trust reverse proxy (Render, etc.) for accurate client IPs in rate limiting
  app.set('trust proxy', 1);

  // ── Security headers (no CSP — SPA needs inline assets; add once routes are known) ──
  app.use(helmet({ contentSecurityPolicy: false }));

  // ── Rate limiting: 20 requests per 15 minutes per IP on the analysis endpoint ──
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1_000,
    max: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      error: 'RATE_LIMITED',
      message: 'Too many requests. Please wait before trying again.',
    },
  });

  // ── Body parsers ──
  app.use(express.json({ limit: '512kb', strict: true }));
  app.use(express.urlencoded({ extended: false, limit: '4kb' }));

  // ── Analysis endpoint ─────────────────────────────────────────────────────
  // Accepts only JSON { text: string, fileName: string }
  // Raw files and passwords are handled entirely in the browser and never reach here
  app.post('/api/parse-document', apiLimiter, async (req, res) => {
    try {
      const { text, fileName } = (req.body ?? {}) as Record<string, unknown>;
      if (typeof text !== 'string' || text.trim().length === 0) {
        return res.status(400).json({ error: 'INVALID_INPUT', message: 'No document text provided.' });
      }
      if (typeof fileName !== 'string') {
        return res.status(400).json({ error: 'INVALID_INPUT', message: 'Invalid request.' });
      }

      const report = await analyzeStatement(text);
      if (report.isFinancialDocument === false) {
        return res.status(422).json({
          error: 'NON_FINANCIAL_DOCUMENT',
          message: 'This document does not appear to be a bank statement or financial transaction record.',
        });
      }

      const safeName = fileName.replace(/[^\w\s.\-]/g, '').slice(0, 255);
      res.json({ report, fileName: safeName });
    } catch (err) {
      if (err instanceof AnalysisError) {
        return res.status(err.status).json({ error: err.code, message: err.message });
      }
      console.error('[server] unexpected error:', err instanceof Error ? err.message : err);
      res.status(500).json({ error: 'SERVER_ERROR', message: 'An unexpected error occurred. Please try again.' });
    }
  });

  return app;
}
