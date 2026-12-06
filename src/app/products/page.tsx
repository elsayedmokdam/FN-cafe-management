"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { egpToMinor } from "@/lib/format";
import {
  createCategoryAction,
  createProductAction,
  deactivateProductAction,
  deleteCategoryAction,
  getCategoriesAction,
  getProductsAction,
  updateProductAction,
} from "@/services/actions/cafe.action";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { Money } from "@/components/shared/Money";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";

export default function ProductsPage() {
  const { t, locale } = useT();
  const [tab, setTab] = useState<"products" | "categories">("products");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [products, setProducts] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [catOpen, setCatOpen] = useState(false);
  const [catForm, setCatForm] = useState({ nameAr: "", nameEn: "", displayOrder: "0" });

  const [prodOpen, setProdOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    nameAr: "",
    nameEn: "",
    categoryId: "",
    productType: "ready",
    purchaseEgp: "0",
    sellingEgp: "0",
    currentStock: "0",
    minStockThreshold: "5",
    unit: "pcs",
    barcode: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    const [pRes, cRes] = await Promise.all([
      getProductsAction({ limit: 100, ...(search ? { search } : {}) }),
      getCategoriesAction(),
    ]);
    if (pRes.ok) setProducts(pRes.data.data?.data ?? []);
    if (cRes.ok) setCategories(cRes.data.data ?? []);
    setLoading(false);
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createCategoryAction({
      nameAr: catForm.nameAr,
      nameEn: catForm.nameEn,
      displayOrder: Number(catForm.displayOrder) || 0,
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("prod.newCategory"));
    setCatOpen(false);
    setCatForm({ nameAr: "", nameEn: "", displayOrder: "0" });
    load();
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      nameAr: prodForm.nameAr,
      nameEn: prodForm.nameEn,
      categoryId: prodForm.categoryId,
      productType: prodForm.productType,
      purchasePriceMinor: egpToMinor(prodForm.purchaseEgp),
      sellingPriceMinor: egpToMinor(prodForm.sellingEgp),
      ...(editId ? {} : { currentStock: Number(prodForm.currentStock) || 0 }),
      minStockThreshold: Number(prodForm.minStockThreshold) || 5,
      unit: prodForm.unit,
      ...(prodForm.barcode.trim() ? { barcode: prodForm.barcode.trim() } : {}),
    };
    const res = editId
      ? await updateProductAction(editId, payload)
      : await createProductAction(payload);
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("app.save"));
    setProdOpen(false);
    setEditId(null);
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("prod.title")}
        actions={
          <>
            <Btn size="sm" variant="outline" onClick={() => setCatOpen(true)}>
              <FiPlus className="size-4" />
              {t("prod.newCategory")}
            </Btn>
            <Btn
              size="sm"
              onClick={() => {
                setEditId(null);
                setProdForm({
                  nameAr: "",
                  nameEn: "",
                  categoryId: categories[0]?._id ?? "",
                  productType: "ready",
                  purchaseEgp: "0",
                  sellingEgp: "0",
                  currentStock: "0",
                  minStockThreshold: "5",
                  unit: "pcs",
                  barcode: "",
                });
                setProdOpen(true);
              }}
            >
              <FiPlus className="size-4" />
              {t("prod.newProduct")}
            </Btn>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Btn
            size="sm"
            variant={tab === "products" ? "primary" : "outline"}
            onClick={() => setTab("products")}
          >
            {t("prod.products")} ({products.length})
          </Btn>
          <Btn
            size="sm"
            variant={tab === "categories" ? "primary" : "outline"}
            onClick={() => setTab("categories")}
          >
            {t("prod.categories")} ({categories.length})
          </Btn>
        </div>
        {tab === "products" && (
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("app.search")}
            className="max-w-xs"
          />
        )}
      </div>

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : tab === "products" ? (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="p-3 text-start">{t("prod.products")}</th>
                <th className="p-3 text-start">{t("prod.category")}</th>
                <th className="p-3 text-start">{t("prod.type")}</th>
                <th className="p-3 text-end">{t("app.cost")}</th>
                <th className="p-3 text-end">{t("prod.sellingPrice")}</th>
                <th className="p-3 text-end">{t("app.profit")}</th>
                <th className="p-3 text-end">{t("prod.stock")}</th>
                <th className="p-3 text-center">{t("app.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-muted/30">
                  <td className="p-3">
                    <p className="font-bold">{locale === "ar" ? p.nameAr : p.nameEn}</p>
                    <p className="text-xs text-muted-foreground">
                      {locale === "ar" ? p.nameEn : p.nameAr} {p.barcode ? `• ${p.barcode}` : ""}
                    </p>
                  </td>
                  <td className="p-3">
                    {locale === "ar" ? p.categoryId?.nameAr : p.categoryId?.nameEn}
                  </td>
                  <td className="p-3">
                    <StatusBadge
                      status={p.productType === "recipe" ? "confirmed" : "active"}
                      label={p.productType === "recipe" ? t("prod.recipe") : t("prod.ready")}
                    />
                  </td>
                  <td className="p-3 text-end">
                    <Money minor={p.effectiveCostMinor} />
                  </td>
                  <td className="p-3 text-end">
                    <Money minor={p.sellingPriceMinor} />
                  </td>
                  <td className="p-3 text-end">
                    <Money minor={p.profitMinor} className="text-emerald-600" />
                    <span className="ms-1 text-xs text-muted-foreground">
                      ({p.marginPercent}%)
                    </span>
                  </td>
                  <td className="p-3 text-end">
                    {p.productType === "recipe" ? (
                      <span className="text-xs text-muted-foreground">Recipe</span>
                    ) : (
                      <StatusBadge
                        status={p.stockStatus}
                        label={`${p.currentStock} ${p.unit}`}
                      />
                    )}
                  </td>
                  <td className="p-3 text-center">
                    <div className="flex justify-center gap-1">
                      <Btn
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditId(p._id);
                          setProdForm({
                            nameAr: p.nameAr,
                            nameEn: p.nameEn,
                            categoryId: p.categoryId?._id ?? p.categoryId,
                            productType: p.productType,
                            purchaseEgp: ((p.purchasePriceMinor ?? 0) / 100).toFixed(2),
                            sellingEgp: ((p.sellingPriceMinor ?? 0) / 100).toFixed(2),
                            currentStock: String(p.currentStock ?? 0),
                            minStockThreshold: String(p.minStockThreshold ?? 5),
                            unit: p.unit ?? "pcs",
                            barcode: p.barcode ?? "",
                          });
                          setProdOpen(true);
                        }}
                      >
                        <FiEdit2 className="size-3.5" />
                      </Btn>
                      <Btn
                        size="sm"
                        variant="ghost"
                        onClick={async () => {
                          const r = await deactivateProductAction(p._id);
                          if (!r.ok) return toast.error(r.error.message);
                          toast.success(t("app.inactive"));
                          load();
                        }}
                      >
                        <FiTrash2 className="size-3.5 text-destructive" />
                      </Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Card key={c._id} className="flex items-center justify-between">
              <div>
                <p className="font-bold">{locale === "ar" ? c.nameAr : c.nameEn}</p>
                <p className="text-xs text-muted-foreground">
                  {c.productCount ?? 0} {t("prod.products")}
                </p>
              </div>
              <Btn
                size="sm"
                variant="ghost"
                onClick={async () => {
                  const r = await deleteCategoryAction(c._id);
                  if (!r.ok) return toast.error(r.error.message);
                  toast.success(t("app.delete"));
                  load();
                }}
              >
                <FiTrash2 className="size-4 text-destructive" />
              </Btn>
            </Card>
          ))}
        </div>
      )}

      <Modal open={catOpen} onClose={() => setCatOpen(false)} title={t("prod.newCategory")}>
        <form onSubmit={handleSaveCategory} className="space-y-3">
          <Field label={t("app.nameAr")}>
            <Input required value={catForm.nameAr} onChange={(e) => setCatForm({ ...catForm, nameAr: e.target.value })} />
          </Field>
          <Field label={t("app.nameEn")}>
            <Input required value={catForm.nameEn} onChange={(e) => setCatForm({ ...catForm, nameEn: e.target.value })} />
          </Field>
          <Btn type="submit" className="w-full">{t("app.create")}</Btn>
        </form>
      </Modal>

      <Modal
        open={prodOpen}
        onClose={() => setProdOpen(false)}
        title={editId ? t("app.edit") : t("prod.newProduct")}
      >
        <form onSubmit={handleSaveProduct} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("app.nameAr")}>
              <Input required value={prodForm.nameAr} onChange={(e) => setProdForm({ ...prodForm, nameAr: e.target.value })} />
            </Field>
            <Field label={t("app.nameEn")}>
              <Input required value={prodForm.nameEn} onChange={(e) => setProdForm({ ...prodForm, nameEn: e.target.value })} />
            </Field>
            <Field label={t("prod.category")}>
              <Select required value={prodForm.categoryId} onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}>
                <option value="">--</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {locale === "ar" ? c.nameAr : c.nameEn}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t("prod.type")}>
              <Select value={prodForm.productType} onChange={(e) => setProdForm({ ...prodForm, productType: e.target.value })}>
                <option value="ready">{t("prod.ready")}</option>
                <option value="recipe">{t("prod.recipe")}</option>
              </Select>
            </Field>
            <Field label={`${t("prod.purchasePrice")} (EGP)`}>
              <Input type="number" step="0.01" min="0" value={prodForm.purchaseEgp} onChange={(e) => setProdForm({ ...prodForm, purchaseEgp: e.target.value })} />
            </Field>
            <Field label={`${t("prod.sellingPrice")} (EGP)`}>
              <Input type="number" step="0.01" min="0" required value={prodForm.sellingEgp} onChange={(e) => setProdForm({ ...prodForm, sellingEgp: e.target.value })} />
            </Field>
            {!editId && prodForm.productType === "ready" && (
              <Field label={t("prod.stock")}>
                <Input type="number" min="0" value={prodForm.currentStock} onChange={(e) => setProdForm({ ...prodForm, currentStock: e.target.value })} />
              </Field>
            )}
            <Field label={t("prod.minStock")}>
              <Input type="number" min="0" value={prodForm.minStockThreshold} onChange={(e) => setProdForm({ ...prodForm, minStockThreshold: e.target.value })} />
            </Field>
            <Field label={t("prod.unit")}>
              <Select value={prodForm.unit} onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })}>
                {["pcs", "cup", "bottle", "can", "box", "pack", "slice", "portion"].map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </Select>
            </Field>
            <Field label={t("prod.barcode")}>
              <Input value={prodForm.barcode} onChange={(e) => setProdForm({ ...prodForm, barcode: e.target.value })} />
            </Field>
          </div>
          <Btn type="submit" className="w-full">{t("app.save")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
