"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  FiAlertTriangle,
  FiBox,
  FiClock,
  FiDollarSign,
  FiShoppingBag,
  FiTrendingUp,
  FiTruck,
} from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { getDashboardAction } from "@/services/actions/cafe.action";
import { StatCard } from "@/components/shared/StatCard";
import { Money } from "@/components/shared/Money";
import { Card, PageHeader } from "@/components/shared/Modal";
import { Btn, Input, LoadingBlock } from "@/components/shared/FormControls";

const PIE_COLORS = ["#78350f", "#d97706", "#0f766e", "#2563eb"];

export default function DashboardPage() {
  const { t, locale } = useT();
  const [period, setPeriod] = useState("daily");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getDashboardAction({
      period,
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    });
    if (res.ok) setData(res.data.data);
    setLoading(false);
  }, [period, from, to]);

  useEffect(() => {
    load();
  }, [load]);

  const k = data?.kpis ?? {};
  const charts = data?.charts ?? {};

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("dash.title")}
        subtitle={
          data?.period
            ? `${data.period.from} → ${data.period.to}`
            : undefined
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {(["daily", "weekly", "monthly", "yearly"] as const).map((p) => (
              <Btn
                key={p}
                size="sm"
                variant={period === p && !from ? "primary" : "outline"}
                onClick={() => {
                  setFrom("");
                  setTo("");
                  setPeriod(p);
                }}
              >
                {t(`dash.${p}`)}
              </Btn>
            ))}
            <Input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="h-8 w-36 text-xs"
            />
            <Input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="h-8 w-36 text-xs"
            />
          </div>
        }
      />

      {loading && !data ? (
        <LoadingBlock text={t("app.loading")} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label={t("dash.todaySales")}
              value={<Money minor={k.totalSalesMinor} />}
              sub={`${k.ordersCount ?? 0} ${t("dash.ordersCount")}`}
              icon={<FiDollarSign className="size-5" />}
            />
            {k.grossProfitMinor !== undefined && (
              <StatCard
                label={t("dash.grossProfit")}
                value={<Money minor={k.grossProfitMinor} />}
                tone="success"
                icon={<FiTrendingUp className="size-5" />}
              />
            )}
            {k.netProfitMinor !== undefined && (
              <StatCard
                label={t("dash.netProfit")}
                value={<Money minor={k.netProfitMinor} />}
                tone={k.netProfitMinor >= 0 ? "success" : "danger"}
                icon={<FiTrendingUp className="size-5" />}
              />
            )}
            {k.operatingExpensesMinor !== undefined && (
              <StatCard
                label={t("dash.expenses")}
                value={<Money minor={k.operatingExpensesMinor} />}
                tone="warning"
                icon={<FiShoppingBag className="size-5" />}
              />
            )}
            <StatCard
              label={t("dash.avgOrder")}
              value={<Money minor={k.averageOrderValueMinor} />}
              icon={<FiShoppingBag className="size-5" />}
            />
            <StatCard
              label={t("dash.availableStock")}
              value={<span className="num">{k.availableStockUnits ?? 0}</span>}
              icon={<FiBox className="size-5" />}
            />
            <StatCard
              label={t("dash.lowStock")}
              value={<span className="num">{k.lowStockCount ?? 0}</span>}
              tone={(k.lowStockCount ?? 0) > 0 ? "warning" : "default"}
              icon={<FiAlertTriangle className="size-5" />}
            />
            <StatCard
              label={t("dash.expiring")}
              value={
                <span className="num">
                  {k.expiringProductsCount ?? 0}
                  {k.expiredProductsCount > 0 ? ` (+${k.expiredProductsCount})` : ""}
                </span>
              }
              tone={(k.expiringProductsCount ?? 0) > 0 ? "danger" : "default"}
              icon={<FiClock className="size-5" />}
            />
            <StatCard
              label={t("dash.pendingSuppliers")}
              value={<Money minor={k.pendingSupplierPaymentsMinor} />}
              tone={(k.pendingSupplierPaymentsMinor ?? 0) > 0 ? "warning" : "default"}
              icon={<FiTruck className="size-5" />}
            />
            <StatCard
              label={t("nav.tables")}
              value={
                <span className="num">
                  {k.occupiedTablesCount ?? 0} / {k.totalTablesCount ?? 0}
                </span>
              }
              sub={`${k.activeOrdersCount ?? 0} ${t("nav.orders")}`}
              icon={<FiClock className="size-5" />}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <h2 className="mb-4 text-sm font-bold">{t("dash.salesOverTime")}</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={(charts.salesOverTime ?? []).map(
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      (d: any) => ({
                        date: d.date,
                        sales: Number(((d.salesMinor ?? 0) / 100).toFixed(2)),
                        profit: Number(((d.netProfitMinor ?? 0) / 100).toFixed(2)),
                      }),
                    )}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      name={t("dash.todaySales")}
                      stroke="#78350f"
                      fill="#f59e0b"
                      fillOpacity={0.22}
                    />
                    {k.netProfitMinor !== undefined && (
                      <Area
                        type="monotone"
                        dataKey="profit"
                        name={t("dash.netProfit")}
                        stroke="#0f766e"
                        fill="#14b8a6"
                        fillOpacity={0.2}
                      />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <h2 className="mb-4 text-sm font-bold">{t("dash.paymentMethods")}</h2>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={(charts.paymentDistribution ?? []).map(
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        (p: any) => ({
                          name: t(`pay.${p.method}`),
                          value: Number(((p.amountMinor ?? 0) / 100).toFixed(2)),
                        }),
                      )}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={78}
                    >
                      {(charts.paymentDistribution ?? []).map(
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        (_: any, idx: number) => (
                          <Cell
                            key={idx}
                            fill={PIE_COLORS[idx % PIE_COLORS.length]}
                          />
                        ),
                      )}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5">
                {(charts.paymentDistribution ?? []).map(
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  (p: any, idx: number) => (
                    <div
                      key={p.method}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="size-2.5 rounded-full"
                          style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }}
                        />
                        {t(`pay.${p.method}`)}
                      </span>
                      <Money minor={p.amountMinor} />
                    </div>
                  ),
                )}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card>
              <h2 className="mb-4 text-sm font-bold">{t("dash.salesByCategory")}</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={(charts.salesByCategory ?? []).map(
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      (c: any) => ({
                        name: locale === "ar" ? c.nameAr : c.nameEn,
                        sales: Number(((c.salesMinor ?? 0) / 100).toFixed(2)),
                      }),
                    )}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="sales" fill="#b45309" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <h2 className="mb-4 text-sm font-bold">{t("dash.bestSellers")}</h2>
              <div className="divide-y divide-border">
                {(charts.bestSellingProducts ?? []).length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    {t("app.noData")}
                  </p>
                ) : (
                  (charts.bestSellingProducts ?? []).map(
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    (p: any) => (
                      <div
                        key={p._id}
                        className="flex items-center justify-between py-2.5 text-sm"
                      >
                        <div>
                          <p className="font-semibold">
                            {locale === "ar" ? p.nameAr : p.nameEn}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {t("app.quantity")}: <span className="num">{p.quantitySold}</span>
                          </p>
                        </div>
                        <Money minor={p.salesMinor} />
                      </div>
                    ),
                  )
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
