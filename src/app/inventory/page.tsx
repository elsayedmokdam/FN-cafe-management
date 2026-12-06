"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { egpToMinor, formatDate, formatDateTime } from "@/lib/format";
import {
  createBatchAction,
  createStockAdjustmentAction,
  getBatchesAction,
  getIngredientsAction,
  getInventoryOverviewAction,
  getProductsAction,
  getStockMovementsAction,
} from "@/services/actions/cafe.action";
import { StatCard } from "@/components/shared/StatCard";
import { Money } from "@/components/shared/Money";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { Btn, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";

export default function InventoryPage() {
  const { t, locale } = useT();
  const [tab, setTab] = useState<"overview" | "batches" | "movements">("overview");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [overview, setOverview] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [batches, setBatches] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [movements, setMovements] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [products, setProducts] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [adjOpen, setAdjOpen] = useState(false);
  const [adjForm, setAdjForm] = useState({
    itemType: "product",
    productId: "",
    ingredientId: "",
    adjustmentType: "damaged",
    quantity: "1",
    reason: "",
  });

  const [batchOpen, setBatchOpen] = useState(false);
  const [batchForm, setBatchForm] = useState({
    productId: "",
    batchNumber: "",
    quantityReceived: "10",
    costEgp: "10",
    expiryDate: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    const [ovRes, bRes, mRes, pRes, iRes] = await Promise.all([
      getInventoryOverviewAction(),
      getBatchesAction({ limit: 100 }),
      getStockMovementsAction({ limit: 100 }),
      getProductsAction({ productType: "ready", limit: 100 }),
      getIngredientsAction({ limit: 100 }),
    ]);
    if (ovRes.ok) setOverview(ovRes.data.data);
    if (bRes.ok) setBatches(bRes.data.data?.data ?? []);
    if (mRes.ok) setMovements(mRes.data.data?.data ?? []);
    if (pRes.ok) setProducts(pRes.data.data?.data ?? []);
    if (iRes.ok) setIngredients(iRes.data.data?.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdj = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createStockAdjustmentAction({
      itemType: adjForm.itemType,
      ...(adjForm.itemType === "product"
        ? { productId: adjForm.productId }
        : { ingredientId: adjForm.ingredientId }),
      adjustmentType: adjForm.adjustmentType,
      quantity: Number(adjForm.quantity),
      reason: adjForm.reason,
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("inv.newAdjustment"));
    setAdjOpen(false);
    load();
  };

  const handleBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createBatchAction({
      productId: batchForm.productId,
      batchNumber: batchForm.batchNumber,
      quantityReceived: Number(batchForm.quantityReceived),
      purchaseCostMinor: egpToMinor(batchForm.costEgp),
      ...(batchForm.expiryDate ? { expiryDate: batchForm.expiryDate } : {}),
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("inv.newBatch"));
    setBatchOpen(false);
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("inv.title")}
        actions={
          <>
            <Btn size="sm" variant="outline" onClick={() => setBatchOpen(true)}>
              <FiPlus className="size-4" />
              {t("inv.newBatch")}
            </Btn>
            <Btn size="sm" onClick={() => setAdjOpen(true)}>
              <FiPlus className="size-4" />
              {t("inv.newAdjustment")}
            </Btn>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("inv.valuation")}
          value={<Money minor={overview?.valuation?.totalInventoryValueMinor} />}
        />
        <StatCard
          label={t("dash.lowStock")}
          value={
            <span className="num">
              {(overview?.lowStockProducts?.length ?? 0) +
                (overview?.lowStockIngredients?.length ?? 0)}
            </span>
          }
          tone="warning"
        />
        <StatCard
          label={t("inv.expiringSoon")}
          value={<span className="num">{overview?.expiringBatches?.length ?? 0}</span>}
          tone="warning"
        />
        <StatCard
          label={t("inv.expired")}
          value={<span className="num">{overview?.expiredBatches?.length ?? 0}</span>}
          tone="danger"
        />
      </div>

      <div className="flex gap-2">
        {(["overview", "batches", "movements"] as const).map((k) => (
          <Btn
            key={k}
            size="sm"
            variant={tab === k ? "primary" : "outline"}
            onClick={() => setTab(k)}
          >
            {t(`inv.${k}`)}
          </Btn>
        ))}
      </div>

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : tab === "batches" ? (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="p-3 text-start">{t("inv.batchNumber")}</th>
                <th className="p-3 text-start">{t("prod.products")}</th>
                <th className="p-3 text-end">{t("app.remaining")}</th>
                <th className="p-3 text-end">{t("app.cost")}</th>
                <th className="p-3 text-start">{t("inv.expiryDate")}</th>
                <th className="p-3 text-start">{t("app.status")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {batches.map((b) => (
                <tr key={b._id}>
                  <td className="p-3 font-mono text-xs font-bold">{b.batchNumber}</td>
                  <td className="p-3">
                    {locale === "ar" ? b.productId?.nameAr : b.productId?.nameEn}
                  </td>
                  <td className="num p-3 text-end font-bold">
                    {b.remainingQuantity} / {b.quantityReceived}
                  </td>
                  <td className="p-3 text-end">
                    <Money minor={b.purchaseCostMinor} />
                  </td>
                  <td className="p-3">{formatDate(b.expiryDate, locale)}</td>
                  <td className="p-3">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : tab === "movements" ? (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="p-3 text-start">{t("app.date")}</th>
                <th className="p-3 text-start">{t("prod.products")}</th>
                <th className="p-3 text-start">{t("prod.type")}</th>
                <th className="p-3 text-end">{t("app.quantity")}</th>
                <th className="p-3 text-end">{t("app.remaining")}</th>
                <th className="p-3 text-start">{t("app.reason")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {movements.map((m) => (
                <tr key={m._id}>
                  <td className="p-3 text-xs">{formatDateTime(m.createdAt, locale)}</td>
                  <td className="p-3 font-semibold">
                    {m.productId
                      ? locale === "ar"
                        ? m.productId.nameAr
                        : m.productId.nameEn
                      : locale === "ar"
                        ? m.ingredientId?.nameAr
                        : m.ingredientId?.nameEn}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={m.quantityChange >= 0 ? "active" : "occupied"} label={m.type} />
                  </td>
                  <td className={`num p-3 text-end font-bold ${m.quantityChange >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                    {m.quantityChange > 0 ? `+${m.quantityChange}` : m.quantityChange}
                  </td>
                  <td className="num p-3 text-end">{m.balanceAfter}</td>
                  <td className="p-3 text-xs text-muted-foreground">{m.reason || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <h3 className="mb-3 text-sm font-bold">{t("inv.expiringSoon")} ({overview?.expiryAlertDays ?? 30}d)</h3>
            <div className="divide-y divide-border text-sm">
              {(overview?.expiringBatches ?? []).length === 0 ? (
                <p className="py-6 text-center text-muted-foreground">{t("app.noData")}</p>
              ) : (
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (overview?.expiringBatches ?? []).map((b: any) => (
                  <div key={b._id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-semibold">
                        {locale === "ar" ? b.productId?.nameAr : b.productId?.nameEn}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {b.batchNumber} • {b.remainingQuantity} units
                      </p>
                    </div>
                    <StatusBadge status="low_stock" label={formatDate(b.expiryDate, locale)} />
                  </div>
                ))
              )}
            </div>
          </Card>
          <Card>
            <h3 className="mb-3 text-sm font-bold">{t("dash.lowStock")}</h3>
            <div className="divide-y divide-border text-sm">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(overview?.lowStockProducts ?? []).map((p: any) => (
                <div key={p._id} className="flex items-center justify-between py-2">
                  <span>{locale === "ar" ? p.nameAr : p.nameEn}</span>
                  <StatusBadge status="low_stock" label={`${p.currentStock} / ${p.minStockThreshold}`} />
                </div>
              ))}
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(overview?.lowStockIngredients ?? []).map((i: any) => (
                <div key={i._id} className="flex items-center justify-between py-2">
                  <span>{locale === "ar" ? i.nameAr : i.nameEn}</span>
                  <StatusBadge status="low_stock" label={`${i.availableQuantity} ${i.unit}`} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      <Modal open={adjOpen} onClose={() => setAdjOpen(false)} title={t("inv.newAdjustment")}>
        <form onSubmit={handleAdj} className="space-y-3">
          <Field label="Item Type">
            <Select value={adjForm.itemType} onChange={(e) => setAdjForm({ ...adjForm, itemType: e.target.value })}>
              <option value="product">{t("prod.products")}</option>
              <option value="ingredient">{t("rec.ingredients")}</option>
            </Select>
          </Field>
          {adjForm.itemType === "product" ? (
            <Field label={t("prod.products")}>
              <Select required value={adjForm.productId} onChange={(e) => setAdjForm({ ...adjForm, productId: e.target.value })}>
                <option value="">--</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {locale === "ar" ? p.nameAr : p.nameEn} ({p.currentStock})
                  </option>
                ))}
              </Select>
            </Field>
          ) : (
            <Field label={t("rec.ingredients")}>
              <Select required value={adjForm.ingredientId} onChange={(e) => setAdjForm({ ...adjForm, ingredientId: e.target.value })}>
                <option value="">--</option>
                {ingredients.map((i) => (
                  <option key={i._id} value={i._id}>
                    {locale === "ar" ? i.nameAr : i.nameEn} ({i.availableQuantity} {i.unit})
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label={t("prod.type")}>
            <Select value={adjForm.adjustmentType} onChange={(e) => setAdjForm({ ...adjForm, adjustmentType: e.target.value })}>
              {["positive", "negative", "damaged", "wasted", "expired", "correction"].map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </Select>
          </Field>
          <Field label={t("app.quantity")}>
            <Input type="number" step="0.01" min="0.01" required value={adjForm.quantity} onChange={(e) => setAdjForm({ ...adjForm, quantity: e.target.value })} />
          </Field>
          <Field label={t("app.reason")}>
            <Input required minLength={3} value={adjForm.reason} onChange={(e) => setAdjForm({ ...adjForm, reason: e.target.value })} />
          </Field>
          <Btn type="submit" className="w-full">{t("app.save")}</Btn>
        </form>
      </Modal>

      <Modal open={batchOpen} onClose={() => setBatchOpen(false)} title={t("inv.newBatch")}>
        <form onSubmit={handleBatch} className="space-y-3">
          <Field label={t("prod.products")}>
            <Select required value={batchForm.productId} onChange={(e) => setBatchForm({ ...batchForm, productId: e.target.value })}>
              <option value="">--</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {locale === "ar" ? p.nameAr : p.nameEn}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("inv.batchNumber")}>
            <Input required value={batchForm.batchNumber} onChange={(e) => setBatchForm({ ...batchForm, batchNumber: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("app.quantity")}>
              <Input type="number" min="1" required value={batchForm.quantityReceived} onChange={(e) => setBatchForm({ ...batchForm, quantityReceived: e.target.value })} />
            </Field>
            <Field label={`${t("app.cost")} (EGP)`}>
              <Input type="number" step="0.01" min="0" required value={batchForm.costEgp} onChange={(e) => setBatchForm({ ...batchForm, costEgp: e.target.value })} />
            </Field>
          </div>
          <Field label={t("inv.expiryDate")}>
            <Input type="date" value={batchForm.expiryDate} onChange={(e) => setBatchForm({ ...batchForm, expiryDate: e.target.value })} />
          </Field>
          <Btn type="submit" className="w-full">{t("app.create")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
