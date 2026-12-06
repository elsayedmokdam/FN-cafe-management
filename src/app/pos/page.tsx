"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FiMinus,
  FiPlus,
  FiPrinter,
  FiSearch,
  FiShoppingCart,
  FiTrash2,
} from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { egpToMinor } from "@/lib/format";
import {
  createSaleAction,
  getCategoriesAction,
  getCustomersAction,
  getProductByBarcodeAction,
  getProductsAction,
  getTablesAction,
} from "@/services/actions/cafe.action";
import { Money } from "@/components/shared/Money";
import { Card, PageHeader } from "@/components/shared/Modal";
import { Btn, Input, Select } from "@/components/shared/FormControls";
import type { PaymentMethod } from "@/services/types/api.types";

interface CartLine {
  productId: string;
  nameAr: string;
  nameEn: string;
  unitPriceMinor: number;
  quantity: number;
}

interface PaymentLine {
  method: PaymentMethod;
  amountEgp: string;
}

export default function PosPage() {
  const { t, locale } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [categories, setCategories] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [products, setProducts] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [tables, setTables] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [tableId, setTableId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discountEgp, setDiscountEgp] = useState("0");
  const [notes, setNotes] = useState("");
  const [payments, setPayments] = useState<PaymentLine[]>([
    { method: "cash", amountEgp: "" },
  ]);
  const [submitting, setSubmitting] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [lastReceipt, setLastReceipt] = useState<any>(null);

  const load = useCallback(async () => {
    const [cRes, pRes, tRes, custRes] = await Promise.all([
      getCategoriesAction({ isActive: "true" }),
      getProductsAction({ isActive: "true", limit: 100 }),
      getTablesAction({ isActive: "true" }),
      getCustomersAction({ limit: 100 }),
    ]);
    if (cRes.ok) setCategories(cRes.data.data ?? []);
    if (pRes.ok) setProducts(pRes.data.data?.data ?? []);
    if (tRes.ok) setTables(tRes.data.data ?? []);
    if (custRes.ok) setCustomers(custRes.data.data?.data ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCat !== "all" && String(p.categoryId?._id ?? p.categoryId) !== selectedCat)
        return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        p.nameEn?.toLowerCase().includes(q) ||
        p.nameAr?.toLowerCase().includes(q) ||
        p.barcode?.includes(q)
      );
    });
  }, [products, selectedCat, search]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const addToCart = (p: any) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === p._id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        return copy;
      }
      return [
        ...prev,
        {
          productId: p._id,
          nameAr: p.nameAr,
          nameEn: p.nameEn,
          unitPriceMinor: p.sellingPriceMinor,
          quantity: 1,
        },
      ];
    });
  };

  const handleBarcodeEnter = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" || !search.trim()) return;
    const res = await getProductByBarcodeAction(search.trim());
    if (res.ok) {
      addToCart(res.data.data);
      setSearch("");
      toast.success(locale === "ar" ? res.data.data.nameAr : res.data.data.nameEn);
    }
  };

  const subtotalMinor = cart.reduce(
    (acc, i) => acc + i.unitPriceMinor * i.quantity,
    0,
  );
  const discountMinor = Math.min(subtotalMinor, egpToMinor(discountEgp));
  const netTotalMinor = Math.max(0, subtotalMinor - discountMinor);

  const handleCheckout = async () => {
    if (!cart.length) return toast.error(t("pos.emptyCart"));
    const normalizedPayments =
      payments.length === 1 && !payments[0].amountEgp
        ? [{ method: payments[0].method, amountMinor: netTotalMinor }]
        : payments
            .filter((p) => egpToMinor(p.amountEgp) > 0)
            .map((p) => ({ method: p.method, amountMinor: egpToMinor(p.amountEgp) }));

    setSubmitting(true);
    const res = await createSaleAction({
      items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      payments: normalizedPayments,
      discountMinor,
      ...(couponCode.trim() ? { couponCode: couponCode.trim() } : {}),
      ...(tableId ? { tableId } : {}),
      ...(customerId ? { customerId } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    });
    setSubmitting(false);

    if (!res.ok) {
      return toast.error(res.error.issues?.[0] ?? res.error.message);
    }

    toast.success(`${t("pos.checkout")} #${res.data.data.invoiceNumber}`);
    setLastReceipt(res.data.data);
    setCart([]);
    setDiscountEgp("0");
    setCouponCode("");
    setNotes("");
    setPayments([{ method: "cash", amountEgp: "" }]);
    load();
  };

  const printReceipt = () => {
    document.body.classList.add("printing-receipt");
    window.print();
    setTimeout(() => document.body.classList.remove("printing-receipt"), 500);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("pos.title")}
        actions={
          lastReceipt && (
            <Btn variant="outline" size="sm" onClick={printReceipt}>
              <FiPrinter className="size-4" />
              {t("pos.printReceipt")} ({lastReceipt.invoiceNumber})
            </Btn>
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: Categories + Product Grid */}
        <div className="space-y-4 xl:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <FiSearch className="pointer-events-none absolute start-3 top-3 size-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleBarcodeEnter}
                placeholder={t("pos.barcodePlaceholder")}
                className="ps-9"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            <Btn
              size="sm"
              variant={selectedCat === "all" ? "primary" : "outline"}
              onClick={() => setSelectedCat("all")}
            >
              {t("app.all")}
            </Btn>
            {categories.map((c) => (
              <Btn
                key={c._id}
                size="sm"
                variant={selectedCat === c._id ? "primary" : "outline"}
                onClick={() => setSelectedCat(c._id)}
              >
                {locale === "ar" ? c.nameAr : c.nameEn}
              </Btn>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {filteredProducts.map((p) => (
              <button
                key={p._id}
                type="button"
                onClick={() => addToCart(p)}
                className="flex cursor-pointer flex-col justify-between rounded-2xl border border-border bg-card p-3.5 text-start shadow-xs transition hover:border-primary hover:shadow-md active:scale-[0.98]"
              >
                <div>
                  <span className="inline-block rounded-md bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
                    {p.productType === "recipe" ? t("prod.recipe") : `${t("prod.stock")}: ${p.currentStock}`}
                  </span>
                  <p className="mt-2 line-clamp-2 text-sm font-bold text-foreground">
                    {locale === "ar" ? p.nameAr : p.nameEn}
                  </p>
                </div>
                <div className="mt-3 text-base font-extrabold text-primary">
                  <Money minor={p.sellingPriceMinor} />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Cart & Split Payment Panel */}
        <Card className="flex flex-col justify-between xl:col-span-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <FiShoppingCart className="size-4 text-primary" />
                {t("pos.cart")} ({cart.reduce((a, b) => a + b.quantity, 0)})
              </h2>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="cursor-pointer text-xs font-semibold text-destructive hover:underline"
                >
                  {t("app.cancel")}
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                {t("pos.emptyCart")}
              </p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto pe-1">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between gap-2 rounded-xl bg-muted/60 px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {locale === "ar" ? item.nameAr : item.nameEn}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        <Money minor={item.unitPriceMinor * item.quantity} />
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setCart((prev) =>
                            prev
                              .map((x) =>
                                x.productId === item.productId
                                  ? { ...x, quantity: x.quantity - 1 }
                                  : x,
                              )
                              .filter((x) => x.quantity > 0),
                          )
                        }
                        className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-border bg-card"
                      >
                        <FiMinus className="size-3" />
                      </button>
                      <span className="num w-6 text-center text-sm font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCart((prev) =>
                            prev.map((x) =>
                              x.productId === item.productId
                                ? { ...x, quantity: x.quantity + 1 }
                                : x,
                            ),
                          )
                        }
                        className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-border bg-card"
                      >
                        <FiPlus className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCart((prev) =>
                            prev.filter((x) => x.productId !== item.productId),
                          )
                        }
                        className="ms-1 text-destructive"
                      >
                        <FiTrash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Table, Customer, Discount, Coupon */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Select value={tableId} onChange={(e) => setTableId(e.target.value)}>
                <option value="">{t("pos.selectTable")}</option>
                {tables.map((tb) => (
                  <option key={tb._id} value={tb._id}>
                    {tb.tableNumber} ({tb.name || tb.zone})
                  </option>
                ))}
              </Select>
              <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">{t("pos.selectCustomer")}</option>
                {customers.map((cu) => (
                  <option key={cu._id} value={cu._id}>
                    {cu.name} ({cu.loyaltyPoints} pts)
                  </option>
                ))}
              </Select>
              <Input
                type="number"
                min="0"
                step="0.5"
                value={discountEgp}
                onChange={(e) => setDiscountEgp(e.target.value)}
                placeholder={t("pos.manualDiscount")}
              />
              <Input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder={t("pos.couponCode")}
              />
            </div>

            {/* Split Payments Builder */}
            <div className="space-y-2 rounded-xl border border-border p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">{t("pay.splitPayment")}</span>
                <button
                  type="button"
                  onClick={() =>
                    setPayments((prev) => [...prev, { method: "wallet", amountEgp: "" }])
                  }
                  className="cursor-pointer text-xs font-semibold text-primary hover:underline"
                >
                  + {t("pay.addMethod")}
                </button>
              </div>
              {payments.map((p, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Select
                    value={p.method}
                    onChange={(e) =>
                      setPayments((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, method: e.target.value as PaymentMethod } : x,
                        ),
                      )
                    }
                    className="h-9 text-xs"
                  >
                    <option value="cash">{t("pay.cash")}</option>
                    <option value="wallet">{t("pay.wallet")}</option>
                    <option value="bank_transfer">{t("pay.bank_transfer")}</option>
                  </Select>
                  <Input
                    type="number"
                    min="0"
                    step="0.5"
                    value={p.amountEgp}
                    onChange={(e) =>
                      setPayments((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, amountEgp: e.target.value } : x,
                        ),
                      )
                    }
                    placeholder={
                      payments.length === 1
                        ? ((netTotalMinor / 100).toFixed(2))
                        : "0.00"
                    }
                    className="h-9 text-xs"
                  />
                  {payments.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPayments((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-destructive"
                    >
                      <FiTrash2 className="size-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("app.notes")}
            />
          </div>

          <div className="mt-4 space-y-2 border-t border-border pt-3">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{t("app.subtotal")}</span>
              <Money minor={subtotalMinor} />
            </div>
            {discountMinor > 0 && (
              <div className="flex justify-between text-xs text-emerald-600">
                <span>{t("app.discount")}</span>
                <Money minor={-discountMinor} />
              </div>
            )}
            <div className="flex justify-between text-lg font-extrabold text-foreground">
              <span>{t("app.total")}</span>
              <Money minor={netTotalMinor} />
            </div>
            <Btn
              size="lg"
              className="mt-2 w-full"
              disabled={submitting || !cart.length}
              onClick={handleCheckout}
            >
              {submitting ? t("app.loading") : t("pos.checkout")}
            </Btn>
          </div>
        </Card>
      </div>

      {/* 80mm Thermal Print Receipt */}
      {lastReceipt && (
        <div className="print-only-receipt">
          <div className="text-center font-bold text-sm">{t("app.name")}</div>
          <div className="text-center text-xs mb-2">#{lastReceipt.invoiceNumber}</div>
          <hr className="my-1 border-dashed" />
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {(lastReceipt.items ?? []).map((it: any, idx: number) => (
            <div key={idx} className="flex justify-between text-xs py-0.5">
              <span>
                {it.quantity}x {locale === "ar" ? it.productNameAr : it.productNameEn}
              </span>
              <span>{(it.lineTotalMinor / 100).toFixed(2)}</span>
            </div>
          ))}
          <hr className="my-1 border-dashed" />
          <div className="flex justify-between font-bold text-xs">
            <span>{t("app.total")}</span>
            <span>{(lastReceipt.totalMinor / 100).toFixed(2)} EGP</span>
          </div>
        </div>
      )}
    </div>
  );
}
