"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { egpToMinor } from "@/lib/format";
import {
  createIngredientAction,
  getIngredientsAction,
  getProductsAction,
  getRecipesAction,
  upsertRecipeAction,
} from "@/services/actions/cafe.action";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { Money } from "@/components/shared/Money";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";

export default function IngredientsRecipesPage() {
  const { t, locale } = useT();
  const [tab, setTab] = useState<"ingredients" | "recipes">("ingredients");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [ingredients, setIngredients] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [recipes, setRecipes] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [ingOpen, setIngOpen] = useState(false);
  const [ingForm, setIngForm] = useState({
    nameAr: "",
    nameEn: "",
    unit: "g",
    costEgp: "0.50",
    availableQuantity: "1000",
    minStockThreshold: "100",
    expiryDate: "",
  });

  const [recOpen, setRecOpen] = useState(false);
  const [recProductId, setRecProductId] = useState("");
  const [recItems, setRecItems] = useState<{ ingredientId: string; quantity: string }[]>([
    { ingredientId: "", quantity: "1" },
  ]);

  const load = useCallback(async () => {
    setLoading(true);
    const [iRes, rRes, pRes] = await Promise.all([
      getIngredientsAction({ limit: 100 }),
      getRecipesAction(),
      getProductsAction({ limit: 100 }),
    ]);
    if (iRes.ok) setIngredients(iRes.data.data?.data ?? []);
    if (rRes.ok) setRecipes(rRes.data.data ?? []);
    if (pRes.ok) setProducts(pRes.data.data?.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveIng = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createIngredientAction({
      nameAr: ingForm.nameAr,
      nameEn: ingForm.nameEn,
      unit: ingForm.unit,
      purchaseCostMinor: egpToMinor(ingForm.costEgp),
      availableQuantity: Number(ingForm.availableQuantity) || 0,
      minStockThreshold: Number(ingForm.minStockThreshold) || 100,
      ...(ingForm.expiryDate ? { expiryDate: ingForm.expiryDate } : {}),
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("rec.newIngredient"));
    setIngOpen(false);
    load();
  };

  const handleSaveRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    const valid = recItems.filter((i) => i.ingredientId && Number(i.quantity) > 0);
    if (!recProductId || !valid.length) return toast.error("Select product and ingredients");
    const res = await upsertRecipeAction({
      productId: recProductId,
      items: valid.map((i) => ({ ingredientId: i.ingredientId, quantity: Number(i.quantity) })),
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("app.save"));
    setRecOpen(false);
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("rec.title")}
        actions={
          <>
            <Btn size="sm" variant="outline" onClick={() => setIngOpen(true)}>
              <FiPlus className="size-4" />
              {t("rec.newIngredient")}
            </Btn>
            <Btn size="sm" onClick={() => setRecOpen(true)}>
              <FiPlus className="size-4" />
              {t("rec.editRecipe")}
            </Btn>
          </>
        }
      />

      <div className="flex gap-2">
        <Btn size="sm" variant={tab === "ingredients" ? "primary" : "outline"} onClick={() => setTab("ingredients")}>
          {t("rec.ingredients")} ({ingredients.length})
        </Btn>
        <Btn size="sm" variant={tab === "recipes" ? "primary" : "outline"} onClick={() => setTab("recipes")}>
          {t("rec.recipes")} ({recipes.length})
        </Btn>
      </div>

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : tab === "ingredients" ? (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="p-3 text-start">{t("rec.ingredients")}</th>
                <th className="p-3 text-start">{t("prod.unit")}</th>
                <th className="p-3 text-end">{t("app.cost")} / {t("prod.unit")}</th>
                <th className="p-3 text-end">{t("prod.stock")}</th>
                <th className="p-3 text-start">{t("app.status")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ingredients.map((i) => (
                <tr key={i._id}>
                  <td className="p-3 font-bold">
                    {locale === "ar" ? i.nameAr : i.nameEn}
                  </td>
                  <td className="p-3">{i.unit}</td>
                  <td className="p-3 text-end">
                    <Money minor={i.purchaseCostMinor} />
                  </td>
                  <td className="num p-3 text-end font-bold">
                    {i.availableQuantity} {i.unit}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={i.stockStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {recipes.map((r) => (
            <Card key={r._id} className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold">
                    {locale === "ar" ? r.productId?.nameAr : r.productId?.nameEn}
                  </h3>
                  <p className="text-xs text-muted-foreground">v{r.version}</p>
                </div>
                <div className="text-end">
                  <p className="text-xs text-muted-foreground">{t("rec.recipeCost")}</p>
                  <Money minor={r.calculatedCostMinor} className="text-base text-primary" />
                </div>
              </div>
              <ul className="divide-y divide-border text-xs">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {(r.items ?? []).map((it: any, idx: number) => (
                  <li key={idx} className="flex justify-between py-1.5">
                    <span>
                      {locale === "ar" ? it.ingredientNameAr : it.ingredientNameEn} —{" "}
                      <strong className="num">{it.quantity} {it.unit}</strong>
                    </span>
                    <Money minor={it.lineCostMinor} />
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

      <Modal open={ingOpen} onClose={() => setIngOpen(false)} title={t("rec.newIngredient")}>
        <form onSubmit={handleSaveIng} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("app.nameAr")}>
              <Input required value={ingForm.nameAr} onChange={(e) => setIngForm({ ...ingForm, nameAr: e.target.value })} />
            </Field>
            <Field label={t("app.nameEn")}>
              <Input required value={ingForm.nameEn} onChange={(e) => setIngForm({ ...ingForm, nameEn: e.target.value })} />
            </Field>
            <Field label={t("prod.unit")}>
              <Select value={ingForm.unit} onChange={(e) => setIngForm({ ...ingForm, unit: e.target.value })}>
                {["g", "kg", "ml", "l", "pcs", "cup", "pack"].map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </Select>
            </Field>
            <Field label={`${t("app.cost")} / unit (EGP)`}>
              <Input type="number" step="0.01" min="0" required value={ingForm.costEgp} onChange={(e) => setIngForm({ ...ingForm, costEgp: e.target.value })} />
            </Field>
            <Field label={t("prod.stock")}>
              <Input type="number" step="0.01" min="0" value={ingForm.availableQuantity} onChange={(e) => setIngForm({ ...ingForm, availableQuantity: e.target.value })} />
            </Field>
            <Field label={t("prod.minStock")}>
              <Input type="number" step="0.01" min="0" value={ingForm.minStockThreshold} onChange={(e) => setIngForm({ ...ingForm, minStockThreshold: e.target.value })} />
            </Field>
          </div>
          <Btn type="submit" className="w-full">{t("app.create")}</Btn>
        </form>
      </Modal>

      <Modal open={recOpen} onClose={() => setRecOpen(false)} title={t("rec.editRecipe")}>
        <form onSubmit={handleSaveRecipe} className="space-y-3">
          <Field label={t("prod.products")}>
            <Select required value={recProductId} onChange={(e) => setRecProductId(e.target.value)}>
              <option value="">--</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {locale === "ar" ? p.nameAr : p.nameEn}
                </option>
              ))}
            </Select>
          </Field>
          <div className="space-y-2">
            {recItems.map((line, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Select
                  value={line.ingredientId}
                  onChange={(e) =>
                    setRecItems((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, ingredientId: e.target.value } : x)),
                    )
                  }
                >
                  <option value="">--</option>
                  {ingredients.map((ing) => (
                    <option key={ing._id} value={ing._id}>
                      {locale === "ar" ? ing.nameAr : ing.nameEn} ({ing.unit})
                    </option>
                  ))}
                </Select>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="w-28"
                  value={line.quantity}
                  onChange={(e) =>
                    setRecItems((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, quantity: e.target.value } : x)),
                    )
                  }
                />
                {recItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setRecItems((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-destructive"
                  >
                    <FiTrash2 />
                  </button>
                )}
              </div>
            ))}
            <Btn
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setRecItems((prev) => [...prev, { ingredientId: "", quantity: "1" }])}
            >
              + {t("rec.addIngredient")}
            </Btn>
          </div>
          <Btn type="submit" className="w-full">{t("app.save")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
