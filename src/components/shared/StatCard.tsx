"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  sub,
  icon,
  tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "default" | "success" | "warning" | "danger";
}) {
  const ring =
    tone === "success"
      ? "border-emerald-500/30"
      : tone === "warning"
        ? "border-amber-500/30"
        : tone === "danger"
          ? "border-red-500/30"
          : "border-border";

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 rounded-2xl border bg-card p-4 shadow-xs transition hover:shadow-sm",
        ring,
      )}
    >
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
        <div className="mt-1.5 text-xl font-bold text-foreground">{value}</div>
        {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
      </div>
      {icon && (
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          {icon}
        </div>
      )}
    </div>
  );
}
