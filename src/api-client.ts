/**
 * Leexi public API client.
 *
 * Base URL : https://public-api.leexi.ai/v1  (configurable via LEEXI_BASE_URL)
 * Auth     : HTTP Basic — LEEXI_KEY_ID:LEEXI_SECRET_KEY
 * Docs     : https://docs.public-api.leexi.ai/reference/public-api
 *
 * Endpoints used Phase 1 :
 *   - GET /users                    (paginated)
 *   - GET /calls                    (paginated, many filter params)
 *   - GET /calls/{uuid}             (single call, including summary + transcript when ?with_simple_transcript=true)
 *
 * Response envelope :
 *   { data: T | T[], pagination?: {...} }
 */

export interface LeexiConfig {
  baseUrl: string;
  keyId: string;
  secretKey: string;
}

export class LeexiClient {
  private baseUrl: string;
  private authHeader: string;

  constructor(cfg: LeexiConfig) {
    this.baseUrl = cfg.baseUrl.replace(/\/$/, "");
    const credentials = Buffer.from(`${cfg.keyId}:${cfg.secretKey}`).toString("base64");
    this.authHeader = `Basic ${credentials}`;
  }

  private async request<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v === undefined || v === null) continue;
        if (Array.isArray(v)) {
          for (const item of v) {
            url.searchParams.append(`${k}[]`, String(item));
          }
        } else {
          url.searchParams.set(k, String(v));
        }
      }
    }

    const res = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: this.authHeader,
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(
        `Leexi API ${res.status} on ${path}: ${text.slice(0, 500)}`
      );
    }

    return (await res.json()) as T;
  }

  // ─── Calls ──────────────────────────────────────────────────────────────

  async listCalls(params: {
    page?: number;
    items?: number;
    order?:
      | "created_at desc"
      | "created_at asc"
      | "performed_at desc"
      | "performed_at asc"
      | "updated_at desc"
      | "updated_at asc";
    date_filter?: "created_at" | "performed_at" | "updated_at";
    from?: string; // ISO 8601
    to?: string; // ISO 8601
    source?: string;
    source_id?: string[];
    owner_uuid?: string[];
    participating_user_uuid?: string[];
    customer_phone_number?: string[];
    customer_email_address?: string[];
    with_simple_transcript?: boolean;
  } = {}): Promise<{ data: unknown[]; pagination?: unknown }> {
    return this.request("/calls", params);
  }

  async getCall(uuid: string, withTranscript: boolean = false): Promise<{ data: unknown }> {
    const params = withTranscript ? { with_simple_transcript: true } : undefined;
    return this.request(`/calls/${uuid}`, params);
  }

  // ─── Users ──────────────────────────────────────────────────────────────

  async listUsers(params: { page?: number; items?: number } = {}): Promise<{
    data: unknown[];
    pagination?: unknown;
  }> {
    return this.request("/users", params);
  }
}

export function getConfigFromEnv(): LeexiConfig {
  const baseUrl = process.env.LEEXI_BASE_URL || "https://public-api.leexi.ai/v1";
  const keyId = process.env.LEEXI_KEY_ID;
  const secretKey = process.env.LEEXI_SECRET_KEY;
  if (!keyId) throw new Error("LEEXI_KEY_ID env var is required");
  if (!secretKey) throw new Error("LEEXI_SECRET_KEY env var is required");
  return { baseUrl, keyId, secretKey };
}
