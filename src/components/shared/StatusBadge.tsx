"use client";

import { cn } from "@/lib/utils";

const TONES: Record<string, string> = {
  active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  available: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  in_stock: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  paid: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  completed: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  balanced: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  ready: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  served: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  confirmed: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  new: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  preparing: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  partial: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  low_stock: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  occupied: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  waiting_payment: "bg-purple-500/15 text-purple-700 dark:text-purple-300",
  reserved: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
  surplus: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  open: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  closed: "bg-stone-500/15 text-stone-700 dark:text-stone-300",
  partially_returned: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  inactive: "bg-stone-500/15 text-stone-600 dark:text-stone-400",
  depleted: "bg-stone-500/15 text-stone-600 dark:text-stone-400",
  unpaid: "bg-red-500/15 text-red-700 dark:text-red-300",
  cancelled: "bg-red-500/15 text-red-700 dark:text-red-300",
  voided: "bg-red-500/15 text-red-700 dark:text-red-300",
  expired: "bg-red-500/15 text-red-700 dark:text-red-300",
  out_of_stock: "bg-red-500/15 text-red-700 dark:text-red-300",
  shortage: "bg-red-500/15 text-red-700 dark:text-red-300",
  fully_returned: "bg-red-500/15 text-red-700 dark:text-red-300",
};

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: string;
  label?: string;
  className?: string;
}) {
  const tone = TONES[status] ?? "bg-muted text-muted-foreground";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
        tone,
        className,
      )}
    >
      {label ?? status.replaceAll("_", " ")}
    </span>
  );
}
