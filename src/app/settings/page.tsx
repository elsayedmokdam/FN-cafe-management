"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useT } from "@/i18n/LocaleProvider";
import {
  getSettingsAction,
  updateSettingsAction,
} from "@/services/actions/cafe.action";
import { Card, PageHeader } from "@/components/shared/Modal";
import { Btn, Field, Input, LoadingBlock } from "@/components/shared/FormControls";

export default function SettingsPage() {
  const { t } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettingsAction().then((res) => {
      if (res.ok) setForm(res.data.data);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    const res = await updateSettingsAction({
      cafeNameAr: form.cafeNameAr,
      cafeNameEn: form.cafeNameEn,
      taglineAr: form.taglineAr,
      taglineEn: form.taglineEn,
      phone: form.phone,
      addressAr: form.addressAr,
      addressEn: form.addressEn,
      currency: form.currency,
      taxEnabled: Boolean(form.taxEnabled),
      taxRateBps: Number(form.taxRateBps) || 0,
      expiryAlertDays: Number(form.expiryAlertDays) || 30,
      defaultLowStockThreshold: Number(form.defaultLowStockThreshold) || 10,
      orderModificationWindowMinutes: Number(form.orderModificationWindowMinutes) || 5,
      allowNegativeStock: Boolean(form.allowNegativeStock),
      allowPartialSalePayment: Boolean(form.allowPartialSalePayment),
      loyaltyEnabled: Boolean(form.loyaltyEnabled),
      loyaltySpendPerPointMinor: Number(form.loyaltySpendPerPointMinor) || 1000,
      loyaltyPointValueMinor: Number(form.loyaltyPointValueMinor) || 100,
    });
    setSaving(false);
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("app.save"));
    setForm(res.data.data);
  };

  if (!form) return <LoadingBlock text={t("app.loading")} />;

  return (
    <div className="space-y-5">
      <PageHeader title={t("set.title")} />
      <form onSubmit={handleSave} className="space-y-5">
        <Card className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t("app.nameAr")}>
            <Input value={form.cafeNameAr ?? ""} onChange={(e) => setForm({ ...form, cafeNameAr: e.target.value })} />
          </Field>
          <Field label={t("app.nameEn")}>
            <Input value={form.cafeNameEn ?? ""} onChange={(e) => setForm({ ...form, cafeNameEn: e.target.value })} />
          </Field>
          <Field label="Tagline (AR)">
            <Input value={form.taglineAr ?? ""} onChange={(e) => setForm({ ...form, taglineAr: e.target.value })} />
          </Field>
          <Field label="Tagline (EN)">
            <Input value={form.taglineEn ?? ""} onChange={(e) => setForm({ ...form, taglineEn: e.target.value })} />
          </Field>
          <Field label={t("app.phone")}>
            <Input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
          <Field label="Currency">
            <Input value={form.currency ?? "EGP"} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
          </Field>
          <Field label="Tax Rate (bps, e.g. 1400 = 14%)">
            <Input type="number" min="0" max="10000" value={form.taxRateBps ?? 0} onChange={(e) => setForm({ ...form, taxRateBps: e.target.value })} />
          </Field>
          <Field label="Expiry Alert Threshold (Days)">
            <Input type="number" min="1" max="365" value={form.expiryAlertDays ?? 30} onChange={(e) => setForm({ ...form, expiryAlertDays: e.target.value })} />
          </Field>
          <Field label="Order Modification Window (Minutes)">
            <Input type="number" min="1" max="60" value={form.orderModificationWindowMinutes ?? 5} onChange={(e) => setForm({ ...form, orderModificationWindowMinutes: e.target.value })} />
          </Field>
          <Field label="Loyalty: Spend per 1 Point (Piasters)">
            <Input type="number" min="100" value={form.loyaltySpendPerPointMinor ?? 1000} onChange={(e) => setForm({ ...form, loyaltySpendPerPointMinor: e.target.value })} />
          </Field>

          <div className="col-span-full flex flex-wrap gap-6 pt-2 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={Boolean(form.taxEnabled)} onChange={(e) => setForm({ ...form, taxEnabled: e.target.checked })} />
              Enable Tax
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={Boolean(form.loyaltyEnabled)} onChange={(e) => setForm({ ...form, loyaltyEnabled: e.target.checked })} />
              Enable Loyalty Program
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={Boolean(form.allowNegativeStock)} onChange={(e) => setForm({ ...form, allowNegativeStock: e.target.checked })} />
              Allow Negative Stock
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={Boolean(form.allowPartialSalePayment)} onChange={(e) => setForm({ ...form, allowPartialSalePayment: e.target.checked })} />
              Allow Partial Sale Payment
            </label>
          </div>
        </Card>
        <Btn type="submit" disabled={saving} size="lg">
          {saving ? t("app.loading") : t("app.save")}
        </Btn>
      </form>
    </div>
  );
}
