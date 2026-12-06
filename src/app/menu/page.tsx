"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  FiCheck,
  FiCoffee,
  FiGlobe,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
} from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { formatMoney } from "@/lib/format";
import { setLocaleAction } from "@/services/actions/locale.action";
import {
  getPublicMenuAction,
  placePublicOrderAction,
} from "@/services/actions/cafe.action";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { Modal } from "@/components/shared/Modal";
import { Btn, Field, Input, Select, Textarea } from "@/components/shared/FormControls";

interface MenuCartItem {
  key: string;
  productId: string;
  nameAr: string;
  nameEn: string;
  unitPriceMinor: number;
  quantity: number;
  sizeName?: string;
  addonNames: string[];
  notes?: string;
}

function CustomerMenuInner() {
  const { t, locale } = useT();
  const router = useRouter();
  const sp = useSearchParams();
  const qrToken = sp.get("t") || undefined;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCat, setSelectedCat] = useState("all");
  const [cart, setCart] = useState<MenuCartItem[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [customizing, setCustomizing] = useState<any>(null);
  const [pickedSize, setPickedSize] = useState<string>("");
  const [pickedAddons, setPickedAddons] = useState<string[]>([]);
  const [pickedQty, setPickedQty] = useState(1);
  const [pickedNote, setPickedNote] = useState("");

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderType, setOrderType] = useState<"dine_in" | "takeaway">("dine_in");
  const [tableNumber, setTableNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getPublicMenuAction(qrToken);
    if (res.ok) {
      setData(res.data.data);
      if (res.data.data.qrTable) {
        setOrderType("dine_in");
        setTableNumber(res.data.data.qrTable.tableNumber);
      }
    } else {
      toast.error(res.error.message);
    }
    setLoading(false);
  }, [qrToken]);

  useEffect(() => {
    load();
  }, [load]);

  const cafe = data?.cafe;
  const currency = cafe?.currency ?? "EGP";
  const qrTable = data?.qrTable;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const openProduct = (p: any) => {
    setCustomizing(p);
    setPickedSize(p.sizes?.[0]?.nameEn ?? "");
    setPickedAddons([]);
    setPickedQty(1);
    setPickedNote("");
  };

  const confirmAddCustomized = () => {
    if (!customizing) return;
    let unitPrice = customizing.sellingPriceMinor;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sz = customizing.sizes?.find((s: any) => s.nameEn === pickedSize);
    if (sz) unitPrice += sz.priceDeltaMinor;
    for (const aName of pickedAddons) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ad = customizing.addons?.find((a: any) => a.nameEn === aName);
      if (ad) unitPrice += ad.priceMinor;
    }
    const key = `${customizing._id}|${pickedSize}|${pickedAddons.sort().join(",")}|${pickedNote}`;
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + pickedQty };
        return copy;
      }
      return [
        ...prev,
        {
          key,
          productId: customizing._id,
          nameAr: customizing.nameAr,
          nameEn: customizing.nameEn,
          unitPriceMinor: unitPrice,
          quantity: pickedQty,
          sizeName: pickedSize || undefined,
          addonNames: [...pickedAddons],
          notes: pickedNote.trim() || undefined,
        },
      ];
    });
    setCustomizing(null);
    toast.success(t("menu.addToCart"));
  };

  const subtotalMinor = cart.reduce((a, i) => a + i.unitPriceMinor * i.quantity, 0);
  const taxMinor =
    cafe?.taxEnabled && cafe?.taxRateBps
      ? Math.round((subtotalMinor * cafe.taxRateBps) / 10000)
      : 0;
  const estimatedTotal = subtotalMinor + taxMinor;

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart.length) return;
    setSubmitting(true);
    const res = await placePublicOrderAction({
      orderType: qrTable ? "dine_in" : orderType,
      ...(qrTable
        ? { qrToken: qrTable.qrToken }
        : orderType === "dine_in" && tableNumber
          ? { tableNumber }
          : {}),
      ...(customerName.trim() ? { customerName: customerName.trim() } : {}),
      ...(customerPhone.trim() ? { customerPhone: customerPhone.trim() } : {}),
      ...(couponCode.trim() ? { couponCode: couponCode.trim() } : {}),
      ...(orderNotes.trim() ? { notes: orderNotes.trim() } : {}),
      items: cart.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        ...(i.sizeName ? { sizeName: i.sizeName } : {}),
        ...(i.addonNames.length ? { addonNames: i.addonNames } : {}),
        ...(i.notes ? { notes: i.notes } : {}),
      })),
    });
    setSubmitting(false);
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("menu.orderConfirmed"));
    setCart([]);
    setCheckoutOpen(false);
    router.push(`/menu/order/${res.data.data.trackingToken}`);
  };

  const products = (data?.products ?? []).filter(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (p: any) => selectedCat === "all" || String(p.categoryId) === selectedCat,
  );

  return (
    <div className="min-h-dvh bg-background pb-24">
      {/* Public Customer Header (NO admin links!) */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-linear-to-br from-amber-800 to-amber-500 text-white shadow">
              <FiCoffee className="size-5" />
            </span>
            <div>
              <h1 className="text-base font-extrabold text-foreground">
                {cafe ? (locale === "ar" ? cafe.cafeNameAr : cafe.cafeNameEn) : t("app.name")}
              </h1>
              <p className="text-xs text-muted-foreground">
                {cafe ? (locale === "ar" ? cafe.taglineAr : cafe.taglineEn) : t("menu.welcome")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={async () => {
                await setLocaleAction(locale === "ar" ? "en" : "ar");
                router.refresh();
              }}
              className="flex h-9 cursor-pointer items-center gap-1 rounded-xl px-2.5 text-xs font-bold text-muted-foreground hover:bg-muted"
            >
              <FiGlobe className="size-4" /> {locale === "ar" ? "EN" : "عربي"}
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-5 px-4 pt-5">
        {qrTable && (
          <div className="flex items-center justify-between rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-bold text-amber-900 dark:text-amber-200">
            <span>{t("menu.tableLocked", { table: qrTable.tableNumber })}</span>
            <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs">
              QR Verified
            </span>
          </div>
        )}

        {/* Active Offers Banner */}
        {(data?.offers ?? []).length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {(data?.offers ?? []).map((off: any) => (
              <div
                key={off._id}
                className="min-w-[240px] shrink-0 rounded-2xl bg-linear-to-r from-amber-900 to-amber-700 p-4 text-white shadow"
              >
                <p className="text-sm font-extrabold">
                  {locale === "ar" ? off.nameAr : off.nameEn}
                </p>
                {off.couponCode && (
                  <p className="mt-1 inline-block rounded bg-white/20 px-2 py-0.5 font-mono text-xs">
                    {off.couponCode}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Btn
            size="sm"
            variant={selectedCat === "all" ? "primary" : "outline"}
            onClick={() => setSelectedCat("all")}
          >
            {t("app.all")}
          </Btn>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {(data?.categories ?? []).map((c: any) => (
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

        {/* Product Grid */}
        {loading ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            {t("app.loading")}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {products.map((p: any) => (
              <div
                key={p._id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-xs transition hover:shadow-md"
              >
                <div>
                  {p.imageFileId && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/api/files/${p.imageFileId}?public=1`}
                      alt={p.nameEn}
                      className="mb-3 h-40 w-full rounded-xl object-cover"
                    />
                  )}
                  <h3 className="text-base font-bold text-foreground">
                    {locale === "ar" ? p.nameAr : p.nameEn}
                  </h3>
                  {(p.descriptionAr || p.descriptionEn) && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {locale === "ar" ? p.descriptionAr : p.descriptionEn}
                    </p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="num text-base font-extrabold text-primary">
                    {formatMoney(p.sellingPriceMinor, currency, locale)}
                  </span>
                  <Btn size="sm" onClick={() => openProduct(p)}>
                    <FiPlus className="size-4" />
                    {t("menu.addToCart")}
                  </Btn>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sticky Bottom Cart Bar */}
      {cart.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 p-3 shadow-2xl backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">
                {cart.reduce((a, i) => a + i.quantity, 0)} {t("prod.products")}
              </p>
              <p className="num text-lg font-extrabold text-primary">
                {formatMoney(estimatedTotal, currency, locale)}
              </p>
            </div>
            <Btn size="lg" onClick={() => setCheckoutOpen(true)}>
              <FiShoppingBag className="size-4" />
              {t("menu.reviewOrder")}
            </Btn>
          </div>
        </div>
      )}

      {/* Product Customization Modal */}
      <Modal
        open={!!customizing}
        onClose={() => setCustomizing(null)}
        title={
          customizing
            ? locale === "ar"
              ? customizing.nameAr
              : customizing.nameEn
            : ""
        }
      >
        {customizing && (
          <div className="space-y-4">
            {customizing.sizes?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold">Size</p>
                <div className="flex flex-wrap gap-2">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {customizing.sizes.map((s: any) => (
                    <Btn
                      key={s.nameEn}
                      size="sm"
                      variant={pickedSize === s.nameEn ? "primary" : "outline"}
                      onClick={() => setPickedSize(s.nameEn)}
                    >
                      {locale === "ar" ? s.nameAr : s.nameEn}
                      {s.priceDeltaMinor > 0 &&
                        ` (+${(s.priceDeltaMinor / 100).toFixed(0)})`}
                    </Btn>
                  ))}
                </div>
              </div>
            )}

            {customizing.addons?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold">Add-ons</p>
                <div className="space-y-1.5">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {customizing.addons.map((a: any) => {
                    const checked = pickedAddons.includes(a.nameEn);
                    return (
                      <button
                        key={a.nameEn}
                        type="button"
                        onClick={() =>
                          setPickedAddons((prev) =>
                            checked
                              ? prev.filter((x) => x !== a.nameEn)
                              : [...prev, a.nameEn],
                          )
                        }
                        className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-border px-3 py-2 text-sm"
                      >
                        <span className="flex items-center gap-2">
                          {checked && <FiCheck className="text-primary" />}
                          {locale === "ar" ? a.nameAr : a.nameEn}
                        </span>
                        <span className="num text-xs font-bold">
                          +{formatMoney(a.priceMinor, currency, locale)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <Field label={t("menu.specialInstructions")}>
              <Input
                value={pickedNote}
                onChange={(e) => setPickedNote(e.target.value)}
                placeholder="No sugar, extra hot..."
              />
            </Field>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Btn
                  size="sm"
                  variant="outline"
                  onClick={() => setPickedQty((q) => Math.max(1, q - 1))}
                >
                  <FiMinus />
                </Btn>
                <span className="num w-8 text-center font-bold">{pickedQty}</span>
                <Btn
                  size="sm"
                  variant="outline"
                  onClick={() => setPickedQty((q) => q + 1)}
                >
                  <FiPlus />
                </Btn>
              </div>
              <Btn onClick={confirmAddCustomized}>{t("menu.addToCart")}</Btn>
            </div>
          </div>
        )}
      </Modal>

      {/* Checkout & Full Invoice Review Modal */}
      <Modal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        title={t("menu.reviewOrder")}
      >
        <form onSubmit={submitOrder} className="space-y-4">
          <div className="space-y-2 rounded-xl bg-muted/60 p-3">
            {cart.map((item) => (
              <div key={item.key} className="flex items-center justify-between text-sm">
                <div>
                  <span className="num font-bold me-1">{item.quantity}x</span>
                  <span>{locale === "ar" ? item.nameAr : item.nameEn}</span>
                  {item.sizeName && (
                    <span className="ms-1 text-xs text-muted-foreground">({item.sizeName})</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="num font-semibold">
                    {formatMoney(item.unitPriceMinor * item.quantity, currency, locale)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCart((prev) => prev.filter((x) => x.key !== item.key))
                    }
                    className="text-destructive"
                  >
                    <FiTrash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
            <div className="border-t border-border pt-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>{t("app.subtotal")}</span>
                <span className="num">{formatMoney(subtotalMinor, currency, locale)}</span>
              </div>
              {taxMinor > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>{t("app.tax")}</span>
                  <span className="num">{formatMoney(taxMinor, currency, locale)}</span>
                </div>
              )}
              <div className="mt-1 flex justify-between text-base font-extrabold">
                <span>{t("app.total")}</span>
                <span className="num text-primary">
                  {formatMoney(estimatedTotal, currency, locale)}
                </span>
              </div>
            </div>
          </div>

          {!qrTable && (
            <div className="grid grid-cols-2 gap-2">
              <Btn
                type="button"
                variant={orderType === "dine_in" ? "primary" : "outline"}
                onClick={() => setOrderType("dine_in")}
              >
                {t("menu.dineIn")}
              </Btn>
              <Btn
                type="button"
                variant={orderType === "takeaway" ? "primary" : "outline"}
                onClick={() => setOrderType("takeaway")}
              >
                {t("menu.takeaway")}
              </Btn>
            </div>
          )}

          {!qrTable && orderType === "dine_in" && (
            <Field label={t("pos.selectTable")}>
              <Select
                required
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
              >
                <option value="">--</option>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {(data?.tables ?? []).map((tb: any) => (
                  <option key={tb._id} value={tb.tableNumber}>
                    {tb.tableNumber} ({tb.zone})
                  </option>
                ))}
              </Select>
            </Field>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label={t("menu.customerName")}>
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </Field>
            <Field label={t("menu.customerPhone")}>
              <Input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </Field>
          </div>

          <Field label={t("pos.couponCode")}>
            <Input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            />
          </Field>

          <Field label={t("app.notes")}>
            <Textarea
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
            />
          </Field>

          <Btn type="submit" size="lg" disabled={submitting} className="w-full">
            {submitting ? t("app.loading") : t("menu.placeOrder")}
          </Btn>
        </form>
      </Modal>
    </div>
  );
}

export default function CustomerMenuPage() {
  return (
    <React.Suspense fallback={null}>
      <CustomerMenuInner />
    </React.Suspense>
  );
}
