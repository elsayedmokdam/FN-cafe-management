"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiDollarSign, FiFileText, FiPlus } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { egpToMinor, formatDate } from "@/lib/format";
import {
  addSupplierPaymentAction,
  createSupplierAction,
  getSupplierProfileAction,
  getSuppliersAction,
} from "@/services/actions/cafe.action";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { Money } from "@/components/shared/Money";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";

export default function SuppliersPage() {
  const { t, locale } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    openingEgp: "0",
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [statement, setStatement] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [payTarget, setPayTarget] = useState<any>(null);
  const [payForm, setPayForm] = useState({ amountEgp: "", paymentMethod: "cash", notes: "" });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getSuppliersAction({ limit: 100 });
    if (res.ok) setSuppliers(res.data.data?.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createSupplierAction({
      name: form.name,
      phone: form.phone,
      ...(form.email ? { email: form.email } : {}),
      ...(form.address ? { address: form.address } : {}),
      openingBalanceMinor: egpToMinor(form.openingEgp),
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("sup.newSupplier"));
    setCreateOpen(false);
    setForm({ name: "", phone: "", email: "", address: "", openingEgp: "0" });
    load();
  };

  const openStatement = async (id: string) => {
    const res = await getSupplierProfileAction(id);
    if (!res.ok) return toast.error(res.error.message);
    setStatement(res.data.data);
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    const res = await addSupplierPaymentAction(payTarget._id, {
      amountMinor: egpToMinor(payForm.amountEgp),
      paymentMethod: payForm.paymentMethod,
      direction: "debit",
      ...(payForm.notes ? { notes: payForm.notes } : {}),
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("sup.recordPayment"));
    setPayTarget(null);
    setPayForm({ amountEgp: "", paymentMethod: "cash", notes: "" });
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("sup.title")}
        actions={
          <Btn size="sm" onClick={() => setCreateOpen(true)}>
            <FiPlus className="size-4" />
            {t("sup.newSupplier")}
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
                <th className="p-3 text-start">{t("sup.title")}</th>
                <th className="p-3 text-start">{t("app.phone")}</th>
                <th className="p-3 text-end">{t("sup.openingBalance")}</th>
                <th className="p-3 text-end">{t("sup.currentBalance")}</th>
                <th className="p-3 text-center">{t("app.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {suppliers.map((s) => (
                <tr key={s._id}>
                  <td className="p-3">
                    <p className="font-bold">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.address || s.email || ""}</p>
                  </td>
                  <td className="num p-3">{s.phone}</td>
                  <td className="p-3 text-end">
                    <Money minor={s.openingBalanceMinor} />
                  </td>
                  <td className="p-3 text-end">
                    <Money
                      minor={s.currentBalanceMinor}
                      className={s.currentBalanceMinor > 0 ? "text-amber-600" : "text-emerald-600"}
                    />
                  </td>
                  <td className="p-3 text-center">
                    <div className="flex justify-center gap-1.5">
                      <Btn size="sm" variant="outline" onClick={() => openStatement(s._id)}>
                        <FiFileText className="size-3.5" />
                        {t("sup.statement")}
                      </Btn>
                      <Btn size="sm" onClick={() => setPayTarget(s)}>
                        <FiDollarSign className="size-3.5" />
                        {t("sup.recordPayment")}
                      </Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title={t("sup.newSupplier")}>
        <form onSubmit={handleCreate} className="space-y-3">
          <Field label={t("app.nameEn")}>
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label={t("app.phone")}>
            <Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+201012345678" />
          </Field>
          <Field label={t("app.email")}>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label={t("app.address")}>
            <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </Field>
          <Field label={`${t("sup.openingBalance")} (EGP)`}>
            <Input type="number" step="0.01" value={form.openingEgp} onChange={(e) => setForm({ ...form, openingEgp: e.target.value })} />
          </Field>
          <Btn type="submit" className="w-full">{t("app.create")}</Btn>
        </form>
      </Modal>

      <Modal open={!!payTarget} onClose={() => setPayTarget(null)} title={`${t("sup.recordPayment")} — ${payTarget?.name ?? ""}`}>
        <form onSubmit={handlePay} className="space-y-3">
          <Field label="Amount (EGP)">
            <Input type="number" step="0.01" min="0.01" required value={payForm.amountEgp} onChange={(e) => setPayForm({ ...payForm, amountEgp: e.target.value })} />
          </Field>
          <Field label={t("dash.paymentMethods")}>
            <Select value={payForm.paymentMethod} onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}>
              <option value="cash">{t("pay.cash")}</option>
              <option value="wallet">{t("pay.wallet")}</option>
              <option value="bank_transfer">{t("pay.bank_transfer")}</option>
            </Select>
          </Field>
          <Field label={t("app.notes")}>
            <Input value={payForm.notes} onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })} />
          </Field>
          <Btn type="submit" className="w-full">{t("app.confirm")}</Btn>
        </form>
      </Modal>

      <Modal open={!!statement} onClose={() => setStatement(null)} title={`${t("sup.statement")} — ${statement?.supplier?.name ?? ""}`} maxWidth="max-w-3xl">
        {statement && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-muted p-3">
                <p className="text-xs text-muted-foreground">{t("sup.openingBalance")}</p>
                <Money minor={statement.summary.openingBalanceMinor} />
              </div>
              <div className="rounded-xl bg-muted p-3">
                <p className="text-xs text-muted-foreground">{t("sup.currentBalance")}</p>
                <Money minor={statement.summary.currentBalanceMinor} className="text-primary" />
              </div>
              <div className="rounded-xl bg-muted p-3">
                <p className="text-xs text-muted-foreground">Invoices</p>
                <p className="num font-bold">{statement.summary.invoiceCount}</p>
              </div>
            </div>
            <div className="divide-y divide-border text-xs">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(statement.transactions ?? []).map((tx: any) => (
                <div key={tx._id} className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-semibold">{tx.notes || tx.type}</p>
                    <p className="text-muted-foreground">{formatDate(tx.transactionDate, locale)}</p>
                  </div>
                  <div className="text-end">
                    <StatusBadge status={tx.direction === "credit" ? "occupied" : "active"} label={tx.direction} />
                    <div className="mt-1">
                      <Money minor={tx.amountMinor} /> → <Money minor={tx.balanceAfterMinor} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
