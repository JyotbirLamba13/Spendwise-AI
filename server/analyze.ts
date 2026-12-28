import type { AnalysisReport, Transaction } from '../src/types.js';
import { SYSTEM_PROMPT } from './prompt.js';
import { finalizeReport, type Refund } from './totals.js';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
// Groq's free tier allows 8,000 tokens a minute for this model, and counts the
// input plus max_completion_tokens. Raise GROQ_TOKEN_BUDGET on a paid plan.
const TOKEN_BUDGET = Number(process.env.GROQ_TOKEN_BUDGET) || 8_000;
const SAFETY_MARGIN = 300;
const FIXED_REPLY_TOKENS = 1_400; // reasoning, insights and totals
const MAX_REPLY_TOKENS = 16_000;
const TIMEOUT_MS = 50_000;

/** An error whose message is safe to show to visitors. */
export class AnalysisError extends Error {
  constructor(public code: string, message: string, public status: number) {
    super(message);
  }
}

const failed = () => new AnalysisError('ANALYSIS_FAILED', 'Analysis failed. Please try again.', 500);
const tooLong = () => new AnalysisError(
  'STATEMENT_TOO_LONG',
  'This statement is too long for the free version. Please upload a shorter period, such as a single month.',
  413,
);

// Deliberately cautious: dates and amounts use more tokens than ordinary words.
const estimateTokens = (text: string, charsPerToken: number) => Math.ceil(text.length / charsPerToken);

/** Reply allowance for a statement, or an error if it can't fit. Never cuts the statement short. */
export function planReplyTokens(text: string): number {
  const statement = estimateTokens(text, 2.6);
  const available = TOKEN_BUDGET - SAFETY_MARGIN - estimateTokens(SYSTEM_PROMPT, 3.2) - statement;
  // The reply lists every transaction again, so it needs about as much room as the statement.
  if (available < FIXED_REPLY_TOKENS + statement) throw tooLong();
  return Math.min(available, MAX_REPLY_TOKENS);
}

const list = (v: unknown): any[] => (Array.isArray(v) ? v.filter((x) => x !== null && x !== undefined) : []);
const num = (v: unknown): number => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.replace(/[^\d.-]/g, '')) : 0;
  return Number.isFinite(n) ? n : 0;
};
const str = (v: unknown): string => (typeof v === 'string' ? v : '');

function transaction(v: any): Transaction {
  const [date, description, amount] = Array.isArray(v) ? v : [v?.date, v?.description, v?.amount];
  return { date: str(date), description: str(description), amount: Math.abs(num(amount)) };
}

const refund = (v: any): Refund => ({
  ...transaction(v),
  category: str(Array.isArray(v) ? v[3] : v?.category),
});

const named = (v: unknown) => list(v).map((x) => ({ name: str(x.name), total: num(x.total) }));
const spend = (v: unknown) => list(v).map((x) => ({
  name: str(x.name) || 'Other',
  total: num(x.total),
  percentage: num(x.percentage),
  transactions: list(x.transactions).map(transaction),
}));

/** Turns the compact AI reply into the report the page expects, or null if it isn't one. */
export function toReport(raw: any): AnalysisReport | null {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.isFinancialDocument === false) return { isFinancialDocument: false } as AnalysisReport;
  if (!Array.isArray(raw.categories) || !Array.isArray(raw.insights)) return null;
  return finalizeReport({
    isFinancialDocument: true,
    currency: { symbol: str(raw.currency?.symbol) || '$', code: str(raw.currency?.code) || 'USD' },
    totalIncome: num(raw.totalIncome),
    totalSpend: num(raw.totalSpend),
    investmentsTotal: num(raw.investmentsTotal),
    periodRange: str(raw.periodRange),
    incomeSources: named(raw.incomeSources),
    categories: spend(raw.categories),
    investmentCategories: spend(raw.investmentCategories),
    insights: list(raw.insights).map((x) => ({
      type: ['saving', 'alert', 'recommendation'].includes(x.type) ? x.type : 'recommendation',
      title: str(x.title),
      description: str(x.description),
      impactAmount: num(x.impactAmount),
      savingSteps: list(x.savingSteps).filter((s) => typeof s === 'string'),
      transactions: list(x.transactions).map(transaction),
    })),
    topVendors: named(raw.topVendors),
    monthOverMonthTrend: str(raw.monthOverMonthTrend),
    duplicateTransactions: list(raw.duplicateTransactions).map((x) => ({
      amount: num(x.amount),
      daysBetween: num(x.daysBetween),
      reason: str(x.reason),
      transactions: list(x.transactions).map(transaction),
    })),
    reversalTransactions: list(raw.reversalTransactions)
      .filter((x) => x.originalTransaction && x.reversalTransaction)
      .map((x) => ({
        amount: num(x.amount),
        originalTransaction: transaction(x.originalTransaction),
        reversalTransaction: transaction(x.reversalTransaction),
        note: str(x.note),
      })),
  }, list(raw.refunds).map(refund));
}

export async function analyzeStatement(input: string): Promise<AnalysisReport> {
  // PDF text is full of padding, which costs tokens and carries no information.
  const text = input.replace(/[^\S\n]+/g, ' ').replace(/ ?\n\s*/g, '\n').trim();
  const maxTokens = planReplyTokens(text);

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error('[groq] GROQ_API_KEY is not set');
    throw new AnalysisError('NOT_CONFIGURED', 'Statement analysis is not available right now. You can still try the sample report.', 503);
  }

  let response: Response;
  try {
    response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Statement:\n\n${text}` },
        ],
        temperature: 0.1,
        reasoning_effort: 'low',
        max_completion_tokens: maxTokens,
        response_format: { type: 'json_object' },
      }),
    });
  } catch {
    throw new AnalysisError('ANALYSIS_FAILED', 'Could not reach the AI service. Please try again.', 502);
  }

  if (!response.ok) {
    // Logged for the owner. Visitors never see provider details.
    const code = await response.json().then((b: any) => b?.error?.code, () => undefined);
    console.error(`[groq] HTTP ${response.status} ${code ?? ''}`);
    if (response.status === 413) throw tooLong();
    if (response.status === 429) throw new AnalysisError('BUSY', 'AI service is busy. Please wait a minute and try again.', 503);
    throw failed();
  }

  const choice = ((await response.json().catch(() => null)) as any)?.choices?.[0];
  // A reply that ran out of room would be missing transactions, so don't show it.
  if (choice?.finish_reason === 'length') throw tooLong();

  let raw: unknown;
  try {
    raw = JSON.parse(choice?.message?.content ?? '');
  } catch {
    console.error('[groq] unreadable reply');
    throw failed();
  }
  const report = toReport(raw);
  if (!report) {
    console.error('[groq] reply is not a report');
    throw failed();
  }
  return report;
}
