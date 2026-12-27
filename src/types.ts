export interface Currency {
  symbol: string;
  code: string;
}

export interface Transaction {
  date: string;
  description: string;
  amount: number;
}

export interface SpendCategory {
  name: string;
  total: number;
  percentage: number;
  transactions?: Transaction[];  // top transactions in this category
}

export interface Insight {
  type: 'saving' | 'alert' | 'recommendation';
  title: string;
  description: string;
  impactAmount: number;
  transactions?: Transaction[];
  savingSteps?: string[];  // specific actionable steps e.g. "Cancel Slack - saves ₹800/mo"
}

export interface Vendor {
  name: string;
  total: number;
}

export interface DuplicateGroup {
  amount: number;
  daysBetween: number;
  reason: string;
  transactions: Transaction[];
}

export interface ReversalPair {
  amount: number;
  originalTransaction: Transaction;
  reversalTransaction: Transaction;
  note: string;
}

export interface AnalysisReport {
  isFinancialDocument?: boolean;
  currency: Currency;
  totalSpend: number;
  totalIncome: number;
  investmentsTotal: number;
  periodRange: string;
  categories: SpendCategory[];
  investmentCategories: SpendCategory[];
  incomeSources: { name: string; total: number }[];
  insights: Insight[];
  topVendors: Vendor[];
  monthOverMonthTrend: string;
  duplicateTransactions?: DuplicateGroup[];
  reversalTransactions?: ReversalPair[];
}
