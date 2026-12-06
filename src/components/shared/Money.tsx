"use client";

import { useAppSelector } from "@/redux/store/hooks";
import { useT } from "@/i18n/LocaleProvider";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Money({
  minor,
  className,
  signed = false,
}: {
  minor: number | undefined | null;
  className?: string;
  signed?: boolean;
}) {
  const privacy = useAppSelector((s) => s.ui.privacy);
  const currency = useAppSelector((s) => s.ui.currency);
  const { locale } = useT();
  const val = minor ?? 0;

  if (privacy) {
    return <span className={cn("num tracking-widest", className)}>••••</span>;
  }

  const prefix = signed && val > 0 ? "+" : "";
  return (
    <span className={cn("num font-semibold", className)}>
      {prefix}
      {formatMoney(val, currency, locale)}
    </span>
  );
}
