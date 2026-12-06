import { cookies } from "next/headers";

export async function apiLanguage(): Promise<"0" | "1"> {
  const v = (await cookies()).get("locale")?.value;
  return v === "en" ? "0" : "1";
}

export function toQueryString(params: Record<string, unknown> = {}): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") {
      qs.set(k, String(v));
    }
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}
