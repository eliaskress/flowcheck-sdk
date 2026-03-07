// ── Response envelope ──────────────────────────────────────────────

export interface Meta {
  request_id: string;
  timestamp: string;
  version: string;
  cursor?: string;
  has_more?: boolean;
}

export interface ApiResponse<T> {
  data: T;
  meta: Meta;
  errors: ApiError[];
}

export interface ApiError {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
}

// ── Balance ───────────────────────────────────────────────────────

export interface StripeBalance {
  available: number;
  pending: number;
  currency: string;
}

export interface BankBalance {
  available: number;
  current: number;
  currency: string;
  institution: string;
  last_updated: string;
}

export interface Balance {
  stripe: StripeBalance;
  bank: BankBalance;
}

// ── Cash Flow ─────────────────────────────────────────────────────

export interface CashflowDay {
  date: string;
  inflow: number;
  outflow: number;
  net: number;
}

export interface Cashflow {
  window: string;
  total_inflow: number;
  total_outflow: number;
  net: number;
  daily: CashflowDay[];
}

// ── Payouts ───────────────────────────────────────────────────────

export interface PayoutReconciliation {
  status: string;
  confidence: number;
  matched_transaction_id?: string | null;
  matched_transaction?: Transaction | null;
}

export interface Payout {
  id: string;
  source?: "stripe" | "shopify";
  stripe_payout_id?: string | null;
  shopify_order_id?: string | null;
  shopify_order_name?: string | null;
  amount: number;
  net_amount?: number | null;
  fee_amount?: number | null;
  currency: string;
  status: string;
  arrival_date: string;
  created_at: string;
  description?: string;
  reconciliation: PayoutReconciliation;
}

// ── Transactions ──────────────────────────────────────────────────

export interface Transaction {
  id: string;
  amount: number;
  date: string;
  description: string;
  category?: string;
  institution?: string;
  account_id?: string;
  pending: boolean;
}

// ── Discrepancies ─────────────────────────────────────────────────

export interface Discrepancy {
  id: string;
  type: string;
  status: string;
  payout_id: string;
  payout_amount: number;
  expected_date?: string;
  description: string;
  created_at: string;
}

// ── Reconciliation ────────────────────────────────────────────────

export interface ReconciliationSummary {
  health_score: number;
  period_start: string;
  period_end: string;
  total_payouts: number;
  matched: number;
  unmatched: number;
  pending: number;
  total_payout_amount: number;
  matched_amount: number;
  open_discrepancies: number;
}

export interface MatchDetails {
  amount_score: number;
  date_score: number;
  description_score: number;
  bank_id_score: number;
  total_score: number;
}

export interface ReconciliationDetail {
  payout_id: string;
  payout_amount: number;
  status: string;
  confidence: number;
  match_details: MatchDetails;
  matched_transaction?: Transaction | null;
  candidates: Transaction[];
}

// ── Agent ─────────────────────────────────────────────────────────

export interface AgentPosition {
  as_of: string;
  balances: {
    stripe_available: number;
    stripe_pending: number;
    bank_available: number;
  };
  last_7_days: {
    payouts_count: number;
    payouts_total: number;
    matched: number;
    unmatched: number;
    inflow: number;
    outflow: number;
  };
  health_score: number;
  open_discrepancies: number;
}

export interface Alert {
  id: string;
  severity: string;
  type: string;
  summary: string;
  payout_id?: string;
  amount?: number;
  created_at: string;
}

export interface AgentAlerts {
  alerts: Alert[];
  total: number;
  high: number;
  medium: number;
  low: number;
}

// ── Connect ───────────────────────────────────────────────────────

export interface StripeConnectResult {
  connected: boolean;
  stripe_account_id: string;
  permissions: string[];
}

export interface ShopifyConnectResult {
  connected: boolean;
  shop: string;
  connected_at: string;
}

export interface UpgradeResult {
  checkout_url: string;
  plan: string;
  credits: number;
  price_monthly: string;
}

export interface PlaidLinkToken {
  link_token: string;
  expiration: string;
}

export interface PlaidExchangeResult {
  connected: boolean;
  institution: string;
  account_name: string;
}

// ── Webhooks ──────────────────────────────────────────────────────

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  created_at: string;
}

export interface WebhookCreated extends Webhook {
  signing_secret: string;
}

// ── Registration ──────────────────────────────────────────────────

export interface Registration {
  token: string;
  checkout_url: string;
  expires_at: string;
}

export interface RegistrationStatus {
  status: string;
  api_key?: string;
  plan?: string;
  credits_remaining?: number;
  trial_expires_at?: string;
}

// ── Query parameters ──────────────────────────────────────────────

export interface PaginationParams {
  limit?: number;
  cursor?: string;
}

export interface PayoutsParams extends PaginationParams {
  source?: "stripe" | "shopify";
  status?: "paid" | "pending" | "in_transit" | "failed" | "canceled";
  from?: string;
  to?: string;
}

export interface TransactionsParams extends PaginationParams {
  from?: string;
  to?: string;
}

export interface DiscrepanciesParams extends PaginationParams {
  status?: "open" | "resolved" | "dismissed";
  type?: "missing_deposit" | "amount_mismatch" | "timing";
}
