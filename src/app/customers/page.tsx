"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiAward, FiPlus } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import {
  adjustCustomerLoyaltyAction,
  createCustomerAction,
  getCustomersAction,
} from "@/services/actions/cafe.action";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { Money } from "@/components/shared/Money";
import { Btn, Field, Input, LoadingBlock } from "@/components/shared/FormControls";

export default function CustomersPage() {
  const { t } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", notes: "" });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [loyTarget, setLoyTarget] = useState<any>(null);
  const [pointsChange, setPointsChange] = useState("10");
  const [pointsNotes, setPointsNotes] = useState("Bonus reward");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getCustomersAction({ limit: 100, ...(search ? { search } : {}) });
    if (res.ok) setCustomers(res.data.data?.data ?? []);
    setLoading(false);
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createCustomerAction({
      name: form.name,
      ...(form.phone ? { phone: form.phone } : {}),
      ...(form.email ? { email: form.email } : {}),
      ...(form.notes ? { notes: form.notes } : {}),
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("cust.newCustomer"));
    setOpen(false);
    setForm({ name: "", phone: "", email: "", notes: "" });
    load();
  };

  const handleLoyalty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loyTarget) return;
    const res = await adjustCustomerLoyaltyAction(loyTarget._id, {
      pointsChange: Number(pointsChange),
      notes: pointsNotes,
    });
    if (!res.ok) return toast.error(res.error.message);
    toast.success("Loyalty updated");
    setLoyTarget(null);
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("cust.title")}
        actions={
          <div className="flex gap-2">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("app.search")}
              className="h-8 w-48 text-xs"
            />
            <Btn size="sm" onClick={() => setOpen(true)}>
              <FiPlus className="size-4" />
              {t("cust.newCustomer")}
            </Btn>
          </div>
        }
      />

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="p-3 text-start">{t("app.nameEn")}</th>
                <th className="p-3 text-start">{t("app.phone")}</th>
                <th className="p-3 text-end">{t("dash.ordersCount")}</th>
                <th className="p-3 text-end">{t("cust.totalSpent")}</th>
                <th className="p-3 text-end">{t("cust.points")}</th>
                <th className="p-3 text-center">{t("app.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((c) => (
                <tr key={c._id}>
                  <td className="p-3 font-bold">{c.name}</td>
                  <td className="num p-3">{c.phone || "-"}</td>
                  <td className="num p-3 text-end">{c.orderCount}</td>
                  <td className="p-3 text-end"><Money minor={c.totalSpentMinor} /></td>
                  <td className="num p-3 text-end font-bold text-primary">{c.loyaltyPoints} pts</td>
                  <td className="p-3 text-center">
                    <Btn size="sm" variant="outline" onClick={() => setLoyTarget(c)}>
                      <FiAward className="size-3.5" /> Loyalty
                    </Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t("cust.newCustomer")}>
        <form onSubmit={handleCreate} className="space-y-3">
          <Field label={t("app.nameEn")}>
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label={t("app.phone")}>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
          <Field label={t("app.email")}>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Btn type="submit" className="w-full">{t("app.create")}</Btn>
        </form>
      </Modal>

      <Modal open={!!loyTarget} onClose={() => setLoyTarget(null)} title={`Loyalty — ${loyTarget?.name ?? ""}`}>
        <form onSubmit={handleLoyalty} className="space-y-3">
          <Field label="Points Change (+/-)">
            <Input type="number" required value={pointsChange} onChange={(e) => setPointsChange(e.target.value)} />
          </Field>
          <Field label={t("app.reason")}>
            <Input required value={pointsNotes} onChange={(e) => setPointsNotes(e.target.value)} />
          </Field>
          <Btn type="submit" className="w-full">{t("app.confirm")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
