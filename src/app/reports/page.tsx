"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FiDownload } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { getReportAction } from "@/services/actions/cafe.action";
import { Card, PageHeader } from "@/components/shared/Modal";
import { Money } from "@/components/shared/Money";
import { StatCard } from "@/components/shared/StatCard";
import { Btn, Input, LoadingBlock } from "@/components/shared/FormControls";

const KINDS = [
  "financial",
  "sales",
  "products",
  "inventory",
  "employees",
  "suppliers",
  "expenses",
  "shifts",
] as const;

export default function ReportsPage() {
  const { t, locale } = useT();
  const [kind, setKind] = useState<string>("financial");
  const [period, setPeriod] = useState("monthly");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getReportAction(kind, {
      period,
      lang: locale,
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    });
    if (res.ok) setReport(res.data.data);
    setLoading(false);
  }, [kind, period, from, to, locale]);

  useEffect(() => {
    load();
  }, [load]);

  const exportUrl = (format: "pdf" | "excel") => {
    const qs = new URLSearchParams({
      format,
      report: kind,
      period,
      lang: locale,
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    });
    return `/api/reports/export?${qs.toString()}`;
  };

  const summaryMoneyKeys = Object.entries(report?.summary ?? {}).filter(
    ([k, v]) => typeof v === "number" && k.endsWith("Minor"),
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("rep.title")}
        actions={
          <div className="flex flex-wrap gap-2">
            <a
              href={exportUrl("pdf")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-bold text-primary-foreground hover:opacity-90"
            >
              <FiDownload className="size-3.5" /> {t("app.exportPdf")}
            </a>
            <a
              href={exportUrl("excel")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-bold hover:bg-muted"
            >
              <FiDownload className="size-3.5" /> {t("app.exportExcel")}
            </a>
          </div>
        }
      />

      <div className="flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <Btn
            key={k}
            size="sm"
            variant={kind === k ? "primary" : "outline"}
            onClick={() => setKind(k)}
            className="capitalize"
          >
            {k}
          </Btn>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(["daily", "weekly", "monthly", "yearly"] as const).map((p) => (
          <Btn
            key={p}
            size="sm"
            variant={period === p && !from ? "secondary" : "outline"}
            onClick={() => {
              setFrom("");
              setTo("");
              setPeriod(p);
            }}
          >
            {t(`dash.${p}`)}
          </Btn>
        ))}
        <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-8 w-36 text-xs" />
        <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-8 w-36 text-xs" />
      </div>

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {summaryMoneyKeys.slice(0, 8).map(([k, v]) => (
              <StatCard
                key={k}
                label={k.replace(/Minor$/, "").replace(/([A-Z])/g, " $1")}
                value={<Money minor={v as number} />}
              />
            ))}
          </div>

          <Card className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(report?.columns ?? []).map((c: any) => (
                    <th key={c.key} className={`p-3 ${c.money || c.num ? "text-end" : "text-start"}`}>
                      {locale === "ar" ? c.labelAr : c.labelEn}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {(report?.rows ?? []).map((row: any, idx: number) => (
                  <tr key={idx}>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(report?.columns ?? []).map((c: any) => (
                      <td key={c.key} className={`p-3 ${c.money || c.num ? "text-end" : "text-start"}`}>
                        {c.money ? <Money minor={row[c.key]} /> : String(row[c.key] ?? "-")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
}
