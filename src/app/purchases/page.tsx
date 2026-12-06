"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiDownload, FiPlus, FiTrash2 } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { egpToMinor, formatDate } from "@/lib/format";
import {
  addPurchasePaymentAction,
  cancelPurchaseAction,
  createPurchaseAction,
  getIngredientsAction,
  getProductsAction,
  getPurchasesAction,
  getSuppliersAction,
} from "@/services/actions/cafe.action";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { Money } from "@/components/shared/Money";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";

export default function PurchasesPage() {
  const { t, locale } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [purchases, setPurchases] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [suppliers, setSuppliers] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [products, setProducts] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [supplierId, setSupplierId] = useState("");
  const [paidEgp, setPaidEgp] = useState("0");
  const [payMethod, setPayMethod] = useState("cash");
  const [items, setItems] = useState([
    { itemType: "product", targetId: "", quantity: "10", priceEgp: "10", batchNumber: "", expiryDate: "" },
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [payTarget, setPayTarget] = useState<any>(null);
  const [addPayEgp, setAddPayEgp] = useState("");
  const [addPayMethod, setAddPayMethod] = useState("cash");

  const load = useCallback(async () => {
    setLoading(true);
    const [pRes, sRes, prRes, inRes] = await Promise.all([
      getPurchasesAction({ limit: 50 }),
      getSuppliersAction({ limit: 100 }),
      getProductsAction({ productType: "ready", limit: 100 }),
      getIngredientsAction({ limit: 100 }),
    ]);
    if (pRes.ok) setPurchases(pRes.data.data?.data ?? []);
    if (sRes.ok) setSuppliers(sRes.data.data?.data ?? []);
    if (prRes.ok) setProducts(prRes.data.data?.data ?? []);
    if (inRes.ok) setIngredients(inRes.data.data?.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const paidMinor = egpToMinor(paidEgp);
    const res = await createPurchaseAction({
      supplierId,
      items: items.map((l) => ({
        itemType: l.itemType,
        ...(l.itemType === "product" ? { productId: l.targetId } : { ingredientId: l.targetId }),
        quantity: Number(l.quantity),
        unitPurchasePriceMinor: egpToMinor(l.priceEgp),
        ...(l.batchNumber ? { batchNumber: l.batchNumber } : {}),
        ...(l.expiryDate ? { expiryDate: l.expiryDate } : {}),
      })),
      paidAmountMinor: paidMinor,
      ...(paidMinor > 0 ? { paymentMethod: payMethod } : {}),
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(`#${res.data.data.invoiceNumber}`);
    setCreateOpen(false);
    load();
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    const res = await addPurchasePaymentAction(payTarget._id, {
      amountMinor: egpToMinor(addPayEgp),
      paymentMethod: addPayMethod,
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("pur.addPayment"));
    setPayTarget(null);
    setAddPayEgp("");
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("pur.title")}
        actions={
          <Btn size="sm" onClick={() => setCreateOpen(true)}>
            <FiPlus className="size-4" />
            {t("pur.newPurchase")}
          </Btn>
        }
      />

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="p-3 text-start">#</th>
                <th className="p-3 text-start">{t("sup.title")}</th>
                <th className="p-3 text-start">{t("app.date")}</th>
                <th className="p-3 text-end">{t("app.total")}</th>
                <th className="p-3 text-end">{t("app.paid")}</th>
                <th className="p-3 text-end">{t("app.remaining")}</th>
                <th className="p-3 text-start">{t("app.status")}</th>
                <th className="p-3 text-center">{t("app.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {purchases.map((p) => (
                <tr key={p._id}>
                  <td className="p-3 font-mono text-xs font-bold">{p.invoiceNumber}</td>
                  <td className="p-3 font-semibold">{p.supplierId?.name}</td>
                  <td className="p-3 text-xs">{formatDate(p.invoiceDate, locale)}</td>
                  <td className="p-3 text-end"><Money minor={p.totalMinor} /></td>
                  <td className="p-3 text-end"><Money minor={p.paidAmountMinor} className="text-emerald-600" /></td>
                  <td className="p-3 text-end"><Money minor={p.remainingAmountMinor} className="text-amber-600" /></td>
                  <td className="p-3">
                    <StatusBadge status={p.status === "cancelled" ? "cancelled" : p.paymentStatus} />
                  </td>
                  <td className="p-3 text-center">
                    <div className="flex justify-center gap-1">
                      {p.status !== "cancelled" && p.remainingAmountMinor > 0 && (
                        <Btn size="sm" onClick={() => setPayTarget(p)}>
                          {t("pur.addPayment")}
                        </Btn>
                      )}
                      <a
                        href={`/api/invoices/purchase/${p._id}/pdf?lang=${locale}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2 text-xs font-semibold hover:bg-muted"
                      >
                        <FiDownload className="size-3.5" /> PDF
                      </a>
                      {p.status !== "cancelled" && (
                        <Btn
                          size="sm"
                          variant="ghost"
                          onClick={async () => {
                            const r = await cancelPurchaseAction(p._id, "Cancelled by admin");
                            if (!r.ok) return toast.error(r.error.message);
                            toast.success(t("pur.cancelInvoice"));
                            load();
                          }}
                        >
                          <FiTrash2 className="size-3.5 text-destructive" />
                        </Btn>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title={t("pur.newPurchase")} maxWidth="max-w-3xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <Field label={t("sup.title")}>
            <Select required value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              <option value="">--</option>
              {suppliers.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </Select>
          </Field>

          <div className="space-y-2">
            {items.map((l, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 rounded-xl border border-border p-3 sm:grid-cols-6">
                <Select
                  value={l.itemType}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, itemType: e.target.value, targetId: "" } : x)),
                    )
                  }
                >
                  <option value="product">Product</option>
                  <option value="ingredient">Ingredient</option>
                </Select>
                <Select
                  required
                  value={l.targetId}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, targetId: e.target.value } : x)),
                    )
                  }
                  className="sm:col-span-2"
                >
                  <option value="">--</option>
                  {(l.itemType === "product" ? products : ingredients).map((item) => (
                    <option key={item._id} value={item._id}>
                      {locale === "ar" ? item.nameAr : item.nameEn}
                    </option>
                  ))}
                </Select>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Qty"
                  value={l.quantity}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, quantity: e.target.value } : x)),
                    )
                  }
                />
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Unit EGP"
                  value={l.priceEgp}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, priceEgp: e.target.value } : x)),
                    )
                  }
                />
                <Input
                  type="date"
                  value={l.expiryDate}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, expiryDate: e.target.value } : x)),
                    )
                  }
                />
              </div>
            ))}
            <Btn
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                setItems((prev) => [
                  ...prev,
                  { itemType: "product", targetId: "", quantity: "10", priceEgp: "10", batchNumber: "", expiryDate: "" },
                ])
              }
            >
              + Add Line
            </Btn>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label={`${t("app.paid")} (EGP)`}>
              <Input type="number" step="0.01" min="0" value={paidEgp} onChange={(e) => setPaidEgp(e.target.value)} />
            </Field>
            <Field label={t("dash.paymentMethods")}>
              <Select value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                <option value="cash">{t("pay.cash")}</option>
                <option value="wallet">{t("pay.wallet")}</option>
                <option value="bank_transfer">{t("pay.bank_transfer")}</option>
              </Select>
            </Field>
          </div>

          <Btn type="submit" className="w-full">{t("app.create")}</Btn>
        </form>
      </Modal>

      <Modal open={!!payTarget} onClose={() => setPayTarget(null)} title={`${t("pur.addPayment")} — ${payTarget?.invoiceNumber ?? ""}`}>
        <form onSubmit={handleAddPayment} className="space-y-3">
          <p className="text-sm">
            {t("app.remaining")}: <Money minor={payTarget?.remainingAmountMinor} />
          </p>
          <Field label="Payment Amount (EGP)">
            <Input type="number" step="0.01" min="0.01" required value={addPayEgp} onChange={(e) => setAddPayEgp(e.target.value)} />
          </Field>
          <Field label={t("dash.paymentMethods")}>
            <Select value={addPayMethod} onChange={(e) => setAddPayMethod(e.target.value)}>
              <option value="cash">{t("pay.cash")}</option>
              <option value="wallet">{t("pay.wallet")}</option>
              <option value="bank_transfer">{t("pay.bank_transfer")}</option>
            </Select>
          </Field>
          <Btn type="submit" className="w-full">{t("app.confirm")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
