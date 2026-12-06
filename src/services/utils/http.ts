import { cookies, headers as getRequestHeaders } from "next/headers";

export interface HttpConfig {
  timeout?: number;
  requiredAuthToken?: boolean;
  token?: string;
  language?: "0" | "1";
}

export interface HttpErrorShape {
  message: string;
  status: number;
  issues?: string[];
  data?: unknown;
}

export type HttpResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: HttpErrorShape };

async function createHeaders(
  options: RequestInit,
  config: HttpConfig,
): Promise<Headers> {
  const headers = new Headers(options.headers || {});
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  if (!headers.has("Content-Type") && options.body && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  const cookieLocale = (await cookies()).get("locale")?.value;
  headers.set(
    "Accept-Language",
    config.language ?? (cookieLocale === "en" ? "0" : "1"),
  );

  if (config.requiredAuthToken && config.token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${config.token}`);
  }

  const requestHeaders = await getRequestHeaders();
  const forwardedIp =
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip")?.trim();
  if (forwardedIp && !headers.has("x-forwarded-for")) {
    headers.set("x-forwarded-for", forwardedIp);
  }
  return headers;
}

export async function http<T = unknown>(
  url: string,
  options: RequestInit = {},
  config: HttpConfig = {},
): Promise<HttpResult<T>> {
  const timeout = config.timeout ?? 30000;
  if (config.requiredAuthToken && !config.token) {
    return {
      ok: false,
      error: { message: "Please sign in to continue", status: 401 },
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const headers = await createHeaders(options, config);
    const res = await fetch(url, {
      cache: "no-store",
      ...options,
      headers,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    clearTimeout(timeoutId);

    if (!res.ok) {
      const issues = Array.isArray(data?.issues)
        ? data.issues.filter((i: unknown) => typeof i === "string")
        : undefined;
      return {
        ok: false,
        error: {
          message: data?.message || "Something went wrong",
          status: res.status,
          issues: issues?.length ? issues : undefined,
          data,
        },
      };
    }

    return { ok: true, data: data as T };
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const errorObj = err as { name?: string; message?: string };
    if (errorObj?.name === "AbortError") {
      return { ok: false, error: { message: "Request timeout", status: 408 } };
    }
    return {
      ok: false,
      error: { message: errorObj?.message || "Network error", status: 0 },
    };
  }
}

const jsonBody = (data?: unknown) =>
  data === undefined ? undefined : JSON.stringify(data);

export const httpClient = {
  get: <T>(url: string, config?: HttpConfig) =>
    http<T>(url, { method: "GET" }, config),
  post: <T>(url: string, data?: unknown, config?: HttpConfig) =>
    http<T>(url, { method: "POST", body: jsonBody(data) }, config),
  patch: <T>(url: string, data?: unknown, config?: HttpConfig) =>
    http<T>(url, { method: "PATCH", body: jsonBody(data) }, config),
  delete: <T>(url: string, config?: HttpConfig) =>
    http<T>(url, { method: "DELETE" }, config),
  postForm: <T>(url: string, form: FormData, config?: HttpConfig) =>
    http<T>(url, { method: "POST", body: form }, config),
};
