"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { egpToMinor, formatDate } from "@/lib/format";
import {
  createExpenseAction,
  getExpenseCategoriesAction,
  getExpensesAction,
  voidExpenseAction,
} from "@/services/actions/cafe.action";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { Money } from "@/components/shared/Money";
import { Btn, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";

export default function ExpensesPage() {
  const { t, locale } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [expenses, setExpenses] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [categories, setCategories] = useState<any[]>([]);
  const [totalMinor, setTotalMinor] = useState(0);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    categoryId: "",
    amountEgp: "",
    paymentMethod: "cash",
    description: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    const [eRes, cRes] = await Promise.all([
      getExpensesAction({ limit: 100 }),
      getExpenseCategoriesAction(),
    ]);
    if (eRes.ok) {
      setExpenses(eRes.data.data?.data ?? []);
      setTotalMinor(eRes.data.data?.totalAmountMinor ?? 0);
    }
    if (cRes.ok) setCategories(cRes.data.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createExpenseAction({
      title: form.title,
      categoryId: form.categoryId,
      amountMinor: egpToMinor(form.amountEgp),
      paymentMethod: form.paymentMethod,
      ...(form.description ? { description: form.description } : {}),
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("exp.newExpense"));
    setOpen(false);
    setForm({ title: "", categoryId: "", amountEgp: "", paymentMethod: "cash", description: "" });
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("exp.title")}
        subtitle={`${t("app.total")}: ${(totalMinor / 100).toFixed(2)} EGP`}
        actions={
          <Btn size="sm" onClick={() => setOpen(true)}>
            <FiPlus className="size-4" />
            {t("exp.newExpense")}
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
                <th className="p-3 text-start">{t("app.date")}</th>
                <th className="p-3 text-start">{t("exp.title")}</th>
                <th className="p-3 text-start">{t("prod.category")}</th>
                <th className="p-3 text-start">{t("dash.paymentMethods")}</th>
                <th className="p-3 text-end">{t("app.total")}</th>
                <th className="p-3 text-center">{t("app.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {expenses.map((ex) => (
                <tr key={ex._id}>
                  <td className="p-3 text-xs">{formatDate(ex.expenseDate, locale)}</td>
                  <td className="p-3 font-bold">{ex.title}</td>
                  <td className="p-3">{locale === "ar" ? ex.categoryId?.nameAr : ex.categoryId?.nameEn}</td>
                  <td className="p-3">{t(`pay.${ex.paymentMethod}`)}</td>
                  <td className="p-3 text-end"><Money minor={ex.amountMinor} className="text-red-600" /></td>
                  <td className="p-3 text-center">
                    <Btn
                      size="sm"
                      variant="ghost"
                      onClick={async () => {
                        const r = await voidExpenseAction(ex._id, "Voided by user");
                        if (!r.ok) return toast.error(r.error.message);
                        toast.success("Voided");
                        load();
                      }}
                    >
                      <FiTrash2 className="size-4 text-destructive" />
                    </Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t("exp.newExpense")}>
        <form onSubmit={handleSave} className="space-y-3">
          <Field label="Title">
            <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label={t("prod.category")}>
            <Select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              <option value="">--</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {locale === "ar" ? c.nameAr : c.nameEn}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount (EGP)">
              <Input type="number" step="0.01" min="0.01" required value={form.amountEgp} onChange={(e) => setForm({ ...form, amountEgp: e.target.value })} />
            </Field>
            <Field label={t("dash.paymentMethods")}>
              <Select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                <option value="cash">{t("pay.cash")}</option>
                <option value="wallet">{t("pay.wallet")}</option>
                <option value="bank_transfer">{t("pay.bank_transfer")}</option>
              </Select>
            </Field>
          </div>
          <Field label={t("app.notes")}>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <Btn type="submit" className="w-full">{t("app.save")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
