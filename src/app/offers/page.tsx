"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { formatDate } from "@/lib/format";
import {
  createOfferAction,
  deleteOfferAction,
  getOffersAction,
  updateOfferAction,
} from "@/services/actions/cafe.action";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";

export default function OffersPage() {
  const { t, locale } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    nameAr: "",
    nameEn: "",
    offerType: "percentage",
    value: "1000",
    couponCode: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10),
    minOrderEgp: "0",
    usageLimit: "0",
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getOffersAction();
    if (res.ok) setOffers(res.data.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createOfferAction({
      nameAr: form.nameAr,
      nameEn: form.nameEn,
      offerType: form.offerType,
      scope: "all",
      value: Number(form.value) || 0,
      startDate: form.startDate,
      endDate: form.endDate,
      minOrderMinor: Math.round(Number(form.minOrderEgp || 0) * 100),
      usageLimit: Number(form.usageLimit) || 0,
      ...(form.couponCode.trim() ? { couponCode: form.couponCode.trim().toUpperCase() } : {}),
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("offer.newOffer"));
    setOpen(false);
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("offer.title")}
        actions={
          <Btn size="sm" onClick={() => setOpen(true)}>
            <FiPlus className="size-4" />
            {t("offer.newOffer")}
          </Btn>
        }
      />

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((o) => (
            <Card key={o._id} className="space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold">{locale === "ar" ? o.nameAr : o.nameEn}</h3>
                  <p className="text-xs text-muted-foreground">{o.offerType}</p>
                </div>
                <StatusBadge status={o.isActive ? "active" : "inactive"} />
              </div>
              {o.couponCode && (
                <code className="inline-block rounded bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">
                  {o.couponCode}
                </code>
              )}
              <p className="text-xs text-muted-foreground">
                {formatDate(o.startDate, locale)} → {formatDate(o.endDate, locale)} • Used: {o.usageCount}
                {o.usageLimit > 0 ? `/${o.usageLimit}` : ""}
              </p>
              <div className="flex justify-between pt-2">
                <Btn
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await updateOfferAction(o._id, { isActive: !o.isActive });
                    load();
                  }}
                >
                  {o.isActive ? t("app.inactive") : t("app.active")}
                </Btn>
                <Btn
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await deleteOfferAction(o._id);
                    toast.success(t("app.delete"));
                    load();
                  }}
                >
                  <FiTrash2 className="size-4 text-destructive" />
                </Btn>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t("offer.newOffer")}>
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("app.nameAr")}>
              <Input required value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} />
            </Field>
            <Field label={t("app.nameEn")}>
              <Input required value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
            </Field>
            <Field label={t("prod.type")}>
              <Select value={form.offerType} onChange={(e) => setForm({ ...form, offerType: e.target.value })}>
                <option value="percentage">Percentage (bps: 1000 = 10%)</option>
                <option value="fixed_amount">Fixed Amount (piasters)</option>
                <option value="bogo">Buy 1 Get 1</option>
                <option value="buy_x_get_y">Buy X Get Y</option>
                <option value="happy_hour">Happy Hour</option>
              </Select>
            </Field>
            <Field label="Value">
              <Input type="number" min="0" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
            </Field>
            <Field label="Start Date">
              <Input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </Field>
            <Field label="End Date">
              <Input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </Field>
            <Field label={t("pos.couponCode")}>
              <Input value={form.couponCode} onChange={(e) => setForm({ ...form, couponCode: e.target.value.toUpperCase() })} />
            </Field>
            <Field label="Min Order (EGP)">
              <Input type="number" min="0" value={form.minOrderEgp} onChange={(e) => setForm({ ...form, minOrderEgp: e.target.value })} />
            </Field>
          </div>
          <Btn type="submit" className="w-full">{t("app.create")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
