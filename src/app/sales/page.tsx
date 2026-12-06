"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiDownload, FiRotateCcw } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { formatDateTime } from "@/lib/format";
import {
  createReturnAction,
  getReturnsAction,
  getSalesAction,
} from "@/services/actions/cafe.action";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { Money } from "@/components/shared/Money";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";

export default function SalesPage() {
  const { t, locale } = useT();
  const [tab, setTab] = useState<"invoices" | "returns">("invoices");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [sales, setSales] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [returns, setReturns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [retTarget, setRetTarget] = useState<any>(null);
  const [retIdx, setRetIdx] = useState("0");
  const [retQty, setRetQty] = useState("1");
  const [retCondition, setRetCondition] = useState("reusable");
  const [retMethod, setRetMethod] = useState("cash");
  const [retReason, setRetReason] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const [sRes, rRes] = await Promise.all([
      getSalesAction({ limit: 50 }),
      getReturnsAction({ limit: 50 }),
    ]);
    if (sRes.ok) setSales(sRes.data.data?.data ?? []);
    if (rRes.ok) setReturns(rRes.data.data?.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!retTarget) return;
    const res = await createReturnAction({
      salesInvoiceId: retTarget._id,
      items: [
        {
          salesItemIndex: Number(retIdx),
          quantity: Number(retQty),
          condition: retCondition,
        },
      ],
      refundMethod: retMethod,
      reason: retReason,
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("sales.processReturn"));
    setRetTarget(null);
    setRetReason("");
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader title={t("sales.title")} />

      <div className="flex gap-2">
        <Btn size="sm" variant={tab === "invoices" ? "primary" : "outline"} onClick={() => setTab("invoices")}>
          {t("sales.invoices")} ({sales.length})
        </Btn>
        <Btn size="sm" variant={tab === "returns" ? "primary" : "outline"} onClick={() => setTab("returns")}>
          {t("sales.returns")} ({returns.length})
        </Btn>
      </div>

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : tab === "invoices" ? (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="p-3 text-start">#</th>
                <th className="p-3 text-start">{t("app.date")}</th>
                <th className="p-3 text-start">Cashier</th>
                <th className="p-3 text-start">{t("dash.paymentMethods")}</th>
                <th className="p-3 text-end">{t("app.total")}</th>
                <th className="p-3 text-start">{t("app.status")}</th>
                <th className="p-3 text-center">{t("app.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sales.map((s) => (
                <tr key={s._id}>
                  <td className="p-3 font-mono text-xs font-bold">{s.invoiceNumber}</td>
                  <td className="p-3 text-xs">{formatDateTime(s.soldAt, locale)}</td>
                  <td className="p-3">{s.cashierId?.fullName ?? "-"}</td>
                  <td className="p-3 text-xs">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(s.payments ?? []).map((p: any) => t(`pay.${p.method}`)).join(" + ")}
                  </td>
                  <td className="p-3 text-end"><Money minor={s.totalMinor} /></td>
                  <td className="p-3"><StatusBadge status={s.status} /></td>
                  <td className="p-3 text-center">
                    <div className="flex justify-center gap-1.5">
                      <a
                        href={`/api/invoices/sale/${s._id}/pdf?lang=${locale}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2 text-xs font-semibold hover:bg-muted"
                      >
                        <FiDownload className="size-3.5" /> PDF
                      </a>
                      {["completed", "partially_returned"].includes(s.status) && (
                        <Btn
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setRetTarget(s);
                            setRetIdx("0");
                            setRetQty("1");
                          }}
                        >
                          <FiRotateCcw className="size-3.5" />
                          {t("sales.processReturn")}
                        </Btn>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="p-3 text-start">#</th>
                <th className="p-3 text-start">Invoice</th>
                <th className="p-3 text-start">{t("app.date")}</th>
                <th className="p-3 text-end">Refund</th>
                <th className="p-3 text-start">Method</th>
                <th className="p-3 text-start">{t("app.reason")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {returns.map((r) => (
                <tr key={r._id}>
                  <td className="p-3 font-mono text-xs font-bold">{r.returnNumber}</td>
                  <td className="p-3 font-mono text-xs">{r.salesInvoiceId?.invoiceNumber}</td>
                  <td className="p-3 text-xs">{formatDateTime(r.returnedAt, locale)}</td>
                  <td className="p-3 text-end"><Money minor={r.totalRefundMinor} className="text-red-600" /></td>
                  <td className="p-3">{t(`pay.${r.refundMethod}`)}</td>
                  <td className="p-3 text-xs text-muted-foreground">{r.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={!!retTarget} onClose={() => setRetTarget(null)} title={`${t("sales.processReturn")} — ${retTarget?.invoiceNumber ?? ""}`}>
        {retTarget && (
          <form onSubmit={handleReturn} className="space-y-3">
            <Field label={t("prod.products")}>
              <Select value={retIdx} onChange={(e) => setRetIdx(e.target.value)}>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {(retTarget.items ?? []).map((it: any, idx: number) => (
                  <option key={idx} value={String(idx)}>
                    {locale === "ar" ? it.productNameAr : it.productNameEn} (max {it.quantity - (it.returnedQuantity ?? 0)})
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t("app.quantity")}>
                <Input type="number" min="1" required value={retQty} onChange={(e) => setRetQty(e.target.value)} />
              </Field>
              <Field label="Condition">
                <Select value={retCondition} onChange={(e) => setRetCondition(e.target.value)}>
                  <option value="reusable">Reusable (Restock)</option>
                  <option value="damaged">Damaged (Loss)</option>
                  <option value="expired">Expired (Loss)</option>
                </Select>
              </Field>
            </div>
            <Field label="Refund Method">
              <Select value={retMethod} onChange={(e) => setRetMethod(e.target.value)}>
                <option value="cash">{t("pay.cash")}</option>
                <option value="wallet">{t("pay.wallet")}</option>
                <option value="bank_transfer">{t("pay.bank_transfer")}</option>
              </Select>
            </Field>
            <Field label={t("app.reason")}>
              <Input required minLength={3} value={retReason} onChange={(e) => setRetReason(e.target.value)} />
            </Field>
            <Btn type="submit" className="w-full">{t("app.confirm")}</Btn>
          </form>
        )}
      </Modal>
    </div>
  );
}
