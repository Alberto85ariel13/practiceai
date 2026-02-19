/**
 * Strictly API Client — api.strictlyzero.com
 *
 * Full-featured integration for creating payment links, sending
 * reminders, managing subscriptions, and processing webhooks.
 *
 * Strictly API is REST-based, accepts form-encoded request bodies,
 * returns JSON responses, and uses standard HTTP verbs.
 *
 * Docs: https://api.strictlyzero.com
 * Help: https://strictlyzero.freshdesk.com
 */

const STRICTLY_API_BASE = process.env.STRICTLY_API_URL || 'https://api.strictlyzero.com';
const STRICTLY_API_KEY  = process.env.STRICTLY_API_KEY || '';

// ─── Types ───────────────────────────────────────────────────────

export interface StrictlyCustomer {
  name: string;
  email?: string;
  phone?: string;
  address?: {
    line1?: string;
    city?: string;
    state?: string;
    zip?: string;
  };
}

export interface CreatePaymentLinkParams {
  amount: number;              // In dollars (converted to cents for API)
  description: string;
  customer: StrictlyCustomer;
  invoiceNumber?: string;
  dueDate?: string;            // ISO date
  metadata?: Record<string, string>;
  sendEmail?: boolean;         // Auto-send link via email
  sendSms?: boolean;           // Auto-send link via SMS
  requireBillingAddress?: boolean;
  requireShippingAddress?: boolean;
  taxAmount?: number;
  discountAmount?: number;
}

export interface PaymentLink {
  id: string;
  url: string;
  amount: number;
  currency: string;
  description: string;
  status: 'active' | 'paid' | 'expired' | 'cancelled';
  customer: StrictlyCustomer;
  createdAt: string;
  paidAt?: string;
  invoiceNumber?: string;
  metadata?: Record<string, string>;
}

export interface SendLinkParams {
  paymentLinkId: string;
  method: 'email' | 'sms' | 'both';
  email?: string;
  phone?: string;
  message?: string;
}

export interface CreateSubscriptionParams {
  customer: StrictlyCustomer;
  amount: number;
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly';
  totalInstallments: number;
  description: string;
  startDate?: string;
  metadata?: Record<string, string>;
}

export interface Subscription {
  id: string;
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  amount: number;
  frequency: string;
  totalInstallments: number;
  completedInstallments: number;
  nextPaymentDate: string;
  customer: StrictlyCustomer;
  paymentLinks: string[];     // IDs of generated payment links
}

export interface WebhookEvent {
  id: string;
  type: 'payment_link.paid' | 'payment_link.expired' | 'payment_link.clicked'
       | 'subscription.payment_success' | 'subscription.payment_failed';
  data: {
    paymentLinkId?: string;
    subscriptionId?: string;
    amount?: number;
    paidAt?: string;
    customer?: StrictlyCustomer;
  };
  createdAt: string;
}

// ─── API Client ──────────────────────────────────────────────────

class StrictlyClient {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = STRICTLY_API_KEY;
    this.baseUrl = STRICTLY_API_BASE;
  }

  get isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  /**
   * Make a request to the Strictly API.
   * The Strictly API accepts form-encoded request bodies per their docs.
   */
  private async request<T>(
    method: string,
    path: string,
    body?: Record<string, unknown>
  ): Promise<{ ok: boolean; data?: T; error?: string; status: number }> {
    try {
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${this.apiKey}`,
        'Accept': 'application/json',
      };

      const opts: RequestInit = { method, headers };

      if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
        // Strictly API accepts form-encoded bodies per docs
        headers['Content-Type'] = 'application/x-www-form-urlencoded';
        opts.body = this.encodeFormData(body);
      }

      const res = await fetch(`${this.baseUrl}${path}`, opts);
      const data = await res.json().catch(() => null);

      if (res.ok) {
        return { ok: true, data: data as T, status: res.status };
      }
      return { ok: false, error: data?.message || data?.error || `HTTP ${res.status}`, status: res.status };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Network error', status: 0 };
    }
  }

  /**
   * Encode nested objects into form-encoded format.
   * e.g. { customer: { name: "John" } } → "customer[name]=John"
   */
  private encodeFormData(obj: Record<string, unknown>, prefix?: string): string {
    const parts: string[] = [];
    for (const [key, val] of Object.entries(obj)) {
      if (val === undefined || val === null) continue;
      const fullKey = prefix ? `${prefix}[${key}]` : key;
      if (typeof val === 'object' && !Array.isArray(val)) {
        parts.push(this.encodeFormData(val as Record<string, unknown>, fullKey));
      } else {
        parts.push(`${encodeURIComponent(fullKey)}=${encodeURIComponent(String(val))}`);
      }
    }
    return parts.filter(Boolean).join('&');
  }

  // ── Payment Links ────────────────────────────────────────────

  /**
   * Create a new payment link via the Strictly API.
   * POST /v1/payment-links
   */
  async createPaymentLink(params: CreatePaymentLinkParams): Promise<{ ok: boolean; link?: PaymentLink; error?: string }> {
    const body: Record<string, unknown> = {
      amount: Math.round(params.amount * 100), // Convert to cents
      currency: 'USD',
      description: params.description,
      customer: {
        name: params.customer.name,
        ...(params.customer.email && { email: params.customer.email }),
        ...(params.customer.phone && { phone: params.customer.phone }),
      },
      ...(params.invoiceNumber && { invoice_number: params.invoiceNumber }),
      ...(params.dueDate && { due_date: params.dueDate }),
      ...(params.taxAmount && { tax_amount: Math.round(params.taxAmount * 100) }),
      ...(params.discountAmount && { discount_amount: Math.round(params.discountAmount * 100) }),
      ...(params.requireBillingAddress && { require_billing_address: true }),
      ...(params.requireShippingAddress && { require_shipping_address: true }),
      metadata: {
        source: 'practiceai',
        ...params.metadata,
      },
    };

    // If sendEmail or sendSms, include communication preferences
    if (params.sendEmail) body.send_email = true;
    if (params.sendSms) body.send_sms = true;

    const res = await this.request<Record<string, unknown>>('POST', '/v1/payment-links', body);

    if (res.ok && res.data) {
      return {
        ok: true,
        link: {
          id: String(res.data.id || res.data.payment_link_id),
          url: String(res.data.url || res.data.payment_url || res.data.link),
          amount: params.amount,
          currency: 'USD',
          description: params.description,
          status: 'active',
          customer: params.customer,
          createdAt: new Date().toISOString(),
          invoiceNumber: params.invoiceNumber,
          metadata: params.metadata,
        },
      };
    }

    return { ok: false, error: res.error };
  }

  /**
   * Retrieve a payment link's status.
   * GET /v1/payment-links/:id
   */
  async getPaymentLink(id: string): Promise<{ ok: boolean; link?: PaymentLink; error?: string }> {
    const res = await this.request<PaymentLink>('GET', `/v1/payment-links/${id}`);
    return res.ok ? { ok: true, link: res.data } : { ok: false, error: res.error };
  }

  /**
   * List all payment links.
   * GET /v1/payment-links?status=active&limit=50
   */
  async listPaymentLinks(status?: string, limit = 50): Promise<{ ok: boolean; links?: PaymentLink[]; error?: string }> {
    const qs = new URLSearchParams();
    if (status) qs.set('status', status);
    qs.set('limit', String(limit));
    const res = await this.request<{ data: PaymentLink[] }>('GET', `/v1/payment-links?${qs.toString()}`);
    return res.ok ? { ok: true, links: res.data?.data || [] } : { ok: false, error: res.error };
  }

  /**
   * Cancel / deactivate a payment link.
   * PUT /v1/payment-links/:id
   */
  async cancelPaymentLink(id: string): Promise<{ ok: boolean; error?: string }> {
    const res = await this.request('PUT', `/v1/payment-links/${id}`, { status: 'cancelled' });
    return { ok: res.ok, error: res.error };
  }

  // ── Send / Share ─────────────────────────────────────────────

  /**
   * Send or re-send a payment link via email and/or SMS.
   * POST /v1/payment-links/:id/send
   */
  async sendPaymentLink(params: SendLinkParams): Promise<{ ok: boolean; error?: string }> {
    const body: Record<string, unknown> = {
      method: params.method,
      ...(params.email && { email: params.email }),
      ...(params.phone && { phone: params.phone }),
      ...(params.message && { message: params.message }),
    };
    const res = await this.request('POST', `/v1/payment-links/${params.paymentLinkId}/send`, body);
    return { ok: res.ok, error: res.error };
  }

  // ── Subscriptions (Recurring Payment Plans) ──────────────────

  /**
   * Create a recurring payment plan.
   * POST /v1/subscriptions
   */
  async createSubscription(params: CreateSubscriptionParams): Promise<{ ok: boolean; subscription?: Subscription; error?: string }> {
    const body: Record<string, unknown> = {
      amount: Math.round(params.amount * 100),
      currency: 'USD',
      frequency: params.frequency,
      total_installments: params.totalInstallments,
      description: params.description,
      customer: {
        name: params.customer.name,
        ...(params.customer.email && { email: params.customer.email }),
        ...(params.customer.phone && { phone: params.customer.phone }),
      },
      ...(params.startDate && { start_date: params.startDate }),
      metadata: {
        source: 'practiceai',
        ...params.metadata,
      },
    };

    const res = await this.request<Record<string, unknown>>('POST', '/v1/subscriptions', body);

    if (res.ok && res.data) {
      return {
        ok: true,
        subscription: {
          id: String(res.data.id || res.data.subscription_id),
          status: 'active',
          amount: params.amount,
          frequency: params.frequency,
          totalInstallments: params.totalInstallments,
          completedInstallments: 0,
          nextPaymentDate: params.startDate || new Date().toISOString(),
          customer: params.customer,
          paymentLinks: [],
        },
      };
    }

    return { ok: false, error: res.error };
  }

  /**
   * Get subscription status.
   * GET /v1/subscriptions/:id
   */
  async getSubscription(id: string): Promise<{ ok: boolean; subscription?: Subscription; error?: string }> {
    const res = await this.request<Subscription>('GET', `/v1/subscriptions/${id}`);
    return res.ok ? { ok: true, subscription: res.data } : { ok: false, error: res.error };
  }

  /**
   * Cancel a subscription.
   * PUT /v1/subscriptions/:id
   */
  async cancelSubscription(id: string): Promise<{ ok: boolean; error?: string }> {
    const res = await this.request('PUT', `/v1/subscriptions/${id}`, { status: 'cancelled' });
    return { ok: res.ok, error: res.error };
  }
}

// ── Singleton Export ──────────────────────────────────────────────

export const strictly = new StrictlyClient();
