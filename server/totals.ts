import type { AnalysisReport, ReversalPair, SpendCategory, Transaction } from '../src/types.js';

/** A refund or reversed charge, with the category of the original purchase if known. */
export interface Refund extends Transaction {
  category?: string;
}

const cents = (n: number) => Math.round(n * 100) / 100;
const same = (a: number, b: number) => Math.abs(a - b) < 0.005;
const REFUND_NAME = /\b(refund(ed|s)?|reversals?|reversed|chargebacks?)\b/i;

// Costs nobody can simply drop, so they never count as savings on their own.
const FIXED = new Set(['rent & housing', 'utilities', 'healthcare', 'education', 'transfers out', 'cash withdrawal']);
// Costs that can be cancelled outright.
const CANCELLABLE = new Set(['subscriptions', 'entertainment']);
// For everything else (food, shopping, travel), assume at most a quarter could go.
const TRIM_SHARE = 0.25;

const sum = (txs: Transaction[]) => cents(txs.reduce((t, x) => t + x.amount, 0));

/** DD/MM/YYYY as a sortable number, or null. */
function day(date: string): number | null {
  const m = date.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : null;
}

/** False only when the credit is known to come before the purchase. */
function couldRefund(purchase: Transaction, credit: Transaction): boolean {
  const a = day(purchase.date), b = day(credit.date);
  return a === null || b === null || b >= a;
}

/**
 * Takes refunds off the spending they belong to instead of counting them as income.
 * Anything that can't be matched to spending in this statement is shown as its own
 * "Refunds" income line, so net cash flow always stays right.
 */
function applyRefunds(report: AnalysisReport, listed: Refund[]) {
  const refunds = [...listed];
  const add = (r: Refund) => {
    if (r.amount > 0 && !refunds.some((x) => same(x.amount, r.amount) && (!x.date || !r.date || x.date === r.date))) refunds.push(r);
  };
  for (const pair of report.reversalTransactions ?? []) add(pair.reversalTransaction);
  // The AI sometimes files a refund under income as well.
  report.incomeSources = report.incomeSources.filter((s) => {
    if (!REFUND_NAME.test(s.name)) return true;
    if (!same(sum(refunds), s.total)) add({ date: '', description: s.name, amount: s.total });
    return false;
  });

  const reversals: ReversalPair[] = [];
  const matched = new Set<Transaction>();
  let unmatched = 0;
  for (const refund of refunds) {
    const purchaseIn = (c: SpendCategory) =>
      c.transactions!.find((t) => same(t.amount, refund.amount) && !matched.has(t) && couldRefund(t, refund));
    const named = report.categories.find((c) => c.name.toLowerCase() === refund.category?.toLowerCase());
    const category = (named && purchaseIn(named) ? named : report.categories.find((c) => purchaseIn(c))) ?? named;
    const purchase = category && purchaseIn(category);
    if (purchase) {
      matched.add(purchase);
      const known = report.reversalTransactions?.find((p) => same(p.reversalTransaction.amount, refund.amount) && p.reversalTransaction.date === refund.date);
      reversals.push({
        amount: refund.amount,
        originalTransaction: purchase,
        reversalTransaction: { date: refund.date, description: refund.description, amount: refund.amount },
        note: known?.note || `${purchase.description} was refunded in full, so it is not counted as spending or income.`,
      });
    }
    const absorbed = category ? cents(Math.min(refund.amount, Math.max(0, sum(category.transactions!)))) : 0;
    if (absorbed > 0) category!.transactions!.push({ date: refund.date, description: refund.description || 'Refund', amount: -absorbed });
    unmatched = cents(unmatched + refund.amount - absorbed);
  }
  if (unmatched > 0) report.incomeSources.push({ name: 'Refunds', total: unmatched });
  report.reversalTransactions = reversals;
}

/** The most that could realistically be saved on each purchase. */
function savingAllowances(report: AnalysisReport) {
  const items = report.categories.flatMap((c) => {
    const name = c.name.toLowerCase();
    const share = FIXED.has(name) ? 0 : CANCELLABLE.has(name) ? 1 : TRIM_SHARE;
    return c.transactions!.filter((t) => t.amount > 0).map((t) => ({ t, left: t.amount * share }));
  });
  // Every charge after the first in a duplicate group could be claimed back in full.
  for (const group of report.duplicateTransactions ?? []) {
    const seen = new Set<unknown>();
    let first = true;
    for (const d of group.transactions) {
      const item = items.find((x) => !seen.has(x) && x.t.date === d.date && same(x.t.amount, d.amount));
      if (!item) continue;
      seen.add(item);
      if (!first) item.left = item.t.amount;
      first = false;
    }
  }
  // A refunded purchase has already been given back.
  for (const pair of report.reversalTransactions ?? []) {
    const item = items.find((x) => x.t === pair.originalTransaction);
    if (item) item.left = 0;
  }
  return items;
}

/** Caps each saving at what its own transactions support, counting no purchase twice. */
function limitSavings(report: AnalysisReport) {
  const items = savingAllowances(report);
  for (const insight of report.insights) {
    const used = new Set<unknown>();
    const support = (insight.transactions ?? []).flatMap((s) => {
      const item = items.find((x) => !used.has(x) && x.t.date === s.date && same(x.t.amount, s.amount));
      if (!item) return [];
      used.add(item);
      return [item];
    });
    const possible = support.reduce((t, x) => t + x.left, 0);
    insight.impactAmount = cents(Math.max(0, Math.min(insight.impactAmount, possible)));
    let toUse = insight.impactAmount;
    for (const x of support) {
      const take = Math.min(x.left, toUse);
      x.left -= take;
      toUse -= take;
    }
    if (insight.impactAmount === 0 && insight.type === 'saving') insight.type = 'recommendation';
  }
}

/** Works out every headline figure from the listed transactions, not the AI's arithmetic. */
export function finalizeReport(report: AnalysisReport, refunds: Refund[]): AnalysisReport {
  report.categories = report.categories.map((c) => ({
    ...c,
    transactions: c.transactions?.length ? c.transactions : c.total > 0 ? [{ date: '', description: c.name, amount: c.total }] : [],
  }));
  const hadIncome = report.incomeSources.length > 0;
  applyRefunds(report, refunds);
  limitSavings(report);

  report.categories = report.categories
    .map((c) => ({ ...c, total: sum(c.transactions!) }))
    .filter((c) => c.total > 0);
  report.totalSpend = cents(report.categories.reduce((t, c) => t + c.total, 0));
  for (const c of report.categories) c.percentage = Math.round((c.total / report.totalSpend) * 100);
  if (hadIncome || report.incomeSources.length > 0) {
    report.totalIncome = cents(report.incomeSources.reduce((t, s) => t + s.total, 0));
  }
  return report;
}
