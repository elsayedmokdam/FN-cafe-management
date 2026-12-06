export type Locale = "ar" | "en";

export function formatMoney(
  minor: number | undefined | null,
  currency = "EGP",
  locale: Locale = "ar",
): string {
  const val = (minor ?? 0) / 100;
  const formatted = new Intl.NumberFormat(locale === "ar" ? "en-US" : "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
  const label = currency === "EGP" ? (locale === "ar" ? "ج.م" : "EGP") : currency;
  return `${formatted} ${label}`;
}

export function egpToMinor(value: string | number): number {
  const n = typeof value === "number" ? value : parseFloat(String(value || "0"));
  if (Number.isNaN(n)) return 0;
  return Math.round(n * 100);
}

export function minorToEgpString(minor: number | undefined | null): string {
  return ((minor ?? 0) / 100).toFixed(2);
}

export function formatDate(
  iso: string | Date | undefined | null,
  locale: Locale = "ar",
): string {
  if (!iso) return "-";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(
  iso: string | Date | undefined | null,
  locale: Locale = "ar",
): string {
  if (!iso) return "-";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString(locale === "ar" ? "ar-EG" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatElapsed(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  }
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}
