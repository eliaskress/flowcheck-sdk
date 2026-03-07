import type {
  ApiResponse,
  Balance,
  Cashflow,
  Payout,
  Transaction,
  Discrepancy,
  ReconciliationSummary,
  ReconciliationDetail,
  AgentPosition,
  AgentAlerts,
  StripeConnectResult,
  ShopifyConnectResult,
  UpgradeResult,
  PlaidLinkToken,
  PlaidExchangeResult,
  Webhook,
  WebhookCreated,
  Registration,
  RegistrationStatus,
  PayoutsParams,
  TransactionsParams,
  DiscrepanciesParams,
} from "./types.js";

const DEFAULT_BASE_URL = "https://developer.usepopup.com/api/v0";

export interface FlowCheckOptions {
  apiKey: string;
  baseUrl?: string;
}

export class FlowCheck {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKeyOrOptions: string | FlowCheckOptions) {
    if (typeof apiKeyOrOptions === "string") {
      this.apiKey = apiKeyOrOptions;
      this.baseUrl = DEFAULT_BASE_URL;
    } else {
      this.apiKey = apiKeyOrOptions.apiKey;
      this.baseUrl = apiKeyOrOptions.baseUrl ?? DEFAULT_BASE_URL;
    }
  }

  // ── Internal ──────────────────────────────────────────────────

  private async request<T>(
    method: "GET" | "POST" | "DELETE",
    path: string,
    options?: {
      params?: Record<string, string | number | undefined>;
      body?: Record<string, unknown>;
      noAuth?: boolean;
    },
  ): Promise<ApiResponse<T>> {
    const url = new URL(`${this.baseUrl}${path}`);

    if (options?.params) {
      for (const [key, value] of Object.entries(options.params)) {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "User-Agent": "@flowcheck/sdk/0.2.0",
    };

    if (!options?.noAuth) {
      headers["Authorization"] = `Bearer ${this.apiKey}`;
    }

    const res = await fetch(url.toString(), {
      method,
      headers,
      body: options?.body ? JSON.stringify(options.body) : undefined,
    });

    if (!res.ok) {
      const errorBody = (await res.json().catch(() => null)) as Record<
        string,
        unknown
      > | null;
      const errors = errorBody && Array.isArray((errorBody as Record<string, unknown>).errors)
        ? (errorBody as Record<string, unknown>).errors as Array<Record<string, unknown>>
        : null;
      const detail =
        errors && errors[0] && typeof errors[0].detail === "string"
          ? errors[0].detail
          : errorBody && typeof (errorBody as Record<string, unknown>).detail === "string"
            ? (errorBody as Record<string, unknown>).detail as string
            : res.statusText;
      const error = new Error(
        `FlowCheck API error ${res.status}: ${detail}`,
      );
      (error as FlowCheckError).status = res.status;
      (error as FlowCheckError).body = errorBody;
      throw error;
    }

    return res.json() as Promise<ApiResponse<T>>;
  }

  // ── Auth (no Bearer token needed) ─────────────────────────────

  async register(email: string): Promise<ApiResponse<Registration>> {
    return this.request("POST", "/auth/register", {
      body: { email },
      noAuth: true,
    });
  }

  async registrationStatus(
    token: string,
  ): Promise<ApiResponse<RegistrationStatus>> {
    return this.request("GET", "/auth/register/status", {
      params: { token },
      noAuth: true,
    });
  }

  // ── Balance & Cash Flow ───────────────────────────────────────

  async balance(): Promise<ApiResponse<Balance>> {
    return this.request("GET", "/balance");
  }

  async cashflow(
    window?: "7d" | "30d" | "90d",
  ): Promise<ApiResponse<Cashflow>> {
    return this.request("GET", "/cashflow", {
      params: { window },
    });
  }

  // ── Payouts ───────────────────────────────────────────────────

  async payouts(params?: PayoutsParams): Promise<ApiResponse<Payout[]>> {
    return this.request("GET", "/payouts", {
      params: params ? { ...params } : undefined,
    });
  }

  async payout(id: string): Promise<ApiResponse<Payout>> {
    return this.request("GET", `/payouts/${encodeURIComponent(id)}`);
  }

  // ── Transactions ──────────────────────────────────────────────

  async transactions(
    params?: TransactionsParams,
  ): Promise<ApiResponse<Transaction[]>> {
    return this.request("GET", "/transactions", {
      params: params ? { ...params } : undefined,
    });
  }

  // ── Discrepancies ─────────────────────────────────────────────

  async discrepancies(
    params?: DiscrepanciesParams,
  ): Promise<ApiResponse<Discrepancy[]>> {
    return this.request("GET", "/discrepancies", {
      params: params ? { ...params } : undefined,
    });
  }

  // ── Reconciliation ────────────────────────────────────────────

  async reconciliationSummary(): Promise<
    ApiResponse<ReconciliationSummary>
  > {
    return this.request("GET", "/reconcile/summary");
  }

  async reconciliation(
    payoutId: string,
  ): Promise<ApiResponse<ReconciliationDetail>> {
    return this.request(
      "GET",
      `/reconcile/${encodeURIComponent(payoutId)}`,
    );
  }

  // ── Agent ─────────────────────────────────────────────────────

  async agentPosition(): Promise<ApiResponse<AgentPosition>> {
    return this.request("GET", "/agent/position");
  }

  async agentAlerts(): Promise<ApiResponse<AgentAlerts>> {
    return this.request("GET", "/agent/alerts");
  }

  // ── Connect ───────────────────────────────────────────────────

  async connectStripe(
    restrictedKey: string,
  ): Promise<ApiResponse<StripeConnectResult>> {
    return this.request("POST", "/connect/stripe", {
      body: { restricted_key: restrictedKey },
    });
  }

  async connectShopify(
    shop: string,
    accessToken: string,
  ): Promise<ApiResponse<ShopifyConnectResult>> {
    return this.request("POST", "/connect/shopify", {
      body: { shop, access_token: accessToken },
    });
  }

  async createPlaidLinkToken(): Promise<ApiResponse<PlaidLinkToken>> {
    return this.request("POST", "/connect/plaid/link-token");
  }

  async exchangePlaidToken(
    publicToken: string,
  ): Promise<ApiResponse<PlaidExchangeResult>> {
    return this.request("POST", "/connect/plaid/exchange", {
      body: { public_token: publicToken },
    });
  }

  // ── Webhooks ──────────────────────────────────────────────────

  async webhooks(): Promise<ApiResponse<Webhook[]>> {
    return this.request("GET", "/webhooks");
  }

  async createWebhook(
    url: string,
    events: string[],
  ): Promise<ApiResponse<WebhookCreated>> {
    return this.request("POST", "/webhooks", {
      body: { url, events },
    });
  }

  async deleteWebhook(
    id: string,
  ): Promise<ApiResponse<{ deleted: boolean }>> {
    return this.request("DELETE", `/webhooks/${encodeURIComponent(id)}`);
  }

  // ── Billing ─────────────────────────────────────────────────────

  async upgradePlan(
    plan: "starter" | "growth" | "pro",
  ): Promise<ApiResponse<UpgradeResult>> {
    return this.request("POST", "/billing/upgrade", {
      body: { plan },
    });
  }

  async topUp(): Promise<
    ApiResponse<{
      credits_added: number;
      credits_remaining: number;
      amount_charged: number;
      currency: string;
      invoice_id: string;
    }>
  > {
    return this.request("POST", "/billing/topup");
  }
}

export interface FlowCheckError extends Error {
  status: number;
  body: unknown;
}
