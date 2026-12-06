"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useT } from "@/i18n/LocaleProvider";
import { egpToMinor, formatDateTime } from "@/lib/format";
import {
  cashMovementAction,
  closeShiftAction,
  getActiveShiftAction,
  getShiftsAction,
  openShiftAction,
} from "@/services/actions/cafe.action";
import { StatCard } from "@/components/shared/StatCard";
import { Money } from "@/components/shared/Money";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { Btn, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";

export default function ShiftsPage() {
  const { t, locale } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [active, setActive] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [openModal, setOpenModal] = useState(false);
  const [openingEgp, setOpeningEgp] = useState("500");

  const [moveModal, setMoveModal] = useState(false);
  const [moveForm, setMoveForm] = useState({ type: "deposit", amountEgp: "", reason: "" });

  const [closeModal, setCloseModal] = useState(false);
  const [actualEgp, setActualEgp] = useState("");
  const [closeNotes, setCloseNotes] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const [aRes, sRes] = await Promise.all([
      getActiveShiftAction(),
      getShiftsAction({ limit: 50 }),
    ]);
    if (aRes.ok) setActive(aRes.data.data);
    if (sRes.ok) setShifts(sRes.data.data?.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleOpen = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await openShiftAction({ openingCashMinor: egpToMinor(openingEgp) });
    if (!res.ok) return toast.error(res.error.message);
    toast.success(t("shift.openShift"));
    setOpenModal(false);
    load();
  };

  const handleMove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    const res = await cashMovementAction(active._id, {
      type: moveForm.type as "deposit" | "withdrawal",
      amountMinor: egpToMinor(moveForm.amountEgp),
      reason: moveForm.reason,
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("app.confirm"));
    setMoveModal(false);
    setMoveForm({ type: "deposit", amountEgp: "", reason: "" });
    load();
  };

  const handleClose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    const res = await closeShiftAction(active._id, {
      actualCashMinor: egpToMinor(actualEgp),
      ...(closeNotes ? { notes: closeNotes } : {}),
    });
    if (!res.ok) return toast.error(res.error.message);
    toast.success(t("shift.closeShift"));
    setCloseModal(false);
    setActualEgp("");
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("shift.title")}
        actions={
          !active ? (
            <Btn size="sm" onClick={() => setOpenModal(true)}>
              {t("shift.openShift")}
            </Btn>
          ) : (
            <>
              <Btn size="sm" variant="outline" onClick={() => setMoveModal(true)}>
                {t("shift.deposit")} / {t("shift.withdrawal")}
              </Btn>
              <Btn size="sm" variant="danger" onClick={() => setCloseModal(true)}>
                {t("shift.closeShift")}
              </Btn>
            </>
          )
        }
      />

      {active && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard label={t("shift.openingCash")} value={<Money minor={active.openingCashMinor} />} />
          <StatCard label={t("pay.cash")} value={<Money minor={active.cashSalesMinor} />} tone="success" />
          <StatCard label={t("pay.wallet")} value={<Money minor={active.walletSalesMinor} />} />
          <StatCard label={t("pay.bank_transfer")} value={<Money minor={active.bankTransferSalesMinor} />} />
          <StatCard label={t("shift.expectedCash")} value={<Money minor={active.expectedCashMinor} />} tone="warning" />
        </div>
      )}

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="p-3 text-start">Employee</th>
                <th className="p-3 text-start">Opened</th>
                <th className="p-3 text-end">{t("shift.expectedCash")}</th>
                <th className="p-3 text-end">{t("shift.actualCash")}</th>
                <th className="p-3 text-end">{t("shift.difference")}</th>
                <th className="p-3 text-start">{t("app.status")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {shifts.map((sh) => (
                <tr key={sh._id}>
                  <td className="p-3 font-bold">{sh.employeeId?.fullName ?? "-"}</td>
                  <td className="p-3 text-xs">{formatDateTime(sh.openedAt, locale)}</td>
                  <td className="p-3 text-end"><Money minor={sh.expectedCashMinor} /></td>
                  <td className="p-3 text-end">
                    {sh.actualCashMinor != null ? <Money minor={sh.actualCashMinor} /> : "-"}
                  </td>
                  <td className="p-3 text-end">
                    {sh.status === "closed" ? <Money minor={sh.cashDifferenceMinor} signed /> : "-"}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={sh.discrepancyStatus ?? sh.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={openModal} onClose={() => setOpenModal(false)} title={t("shift.openShift")}>
        <form onSubmit={handleOpen} className="space-y-3">
          <Field label={`${t("shift.openingCash")} (EGP)`}>
            <Input type="number" step="0.01" min="0" required value={openingEgp} onChange={(e) => setOpeningEgp(e.target.value)} />
          </Field>
          <Btn type="submit" className="w-full">{t("shift.openShift")}</Btn>
        </form>
      </Modal>

      <Modal open={moveModal} onClose={() => setMoveModal(false)} title={`${t("shift.deposit")} / ${t("shift.withdrawal")}`}>
        <form onSubmit={handleMove} className="space-y-3">
          <Field label={t("prod.type")}>
            <Select value={moveForm.type} onChange={(e) => setMoveForm({ ...moveForm, type: e.target.value })}>
              <option value="deposit">{t("shift.deposit")}</option>
              <option value="withdrawal">{t("shift.withdrawal")}</option>
            </Select>
          </Field>
          <Field label="Amount (EGP)">
            <Input type="number" step="0.01" min="0.01" required value={moveForm.amountEgp} onChange={(e) => setMoveForm({ ...moveForm, amountEgp: e.target.value })} />
          </Field>
          <Field label={t("app.reason")}>
            <Input required minLength={3} value={moveForm.reason} onChange={(e) => setMoveForm({ ...moveForm, reason: e.target.value })} />
          </Field>
          <Btn type="submit" className="w-full">{t("app.confirm")}</Btn>
        </form>
      </Modal>

      <Modal open={closeModal} onClose={() => setCloseModal(false)} title={t("shift.closeShift")}>
        <form onSubmit={handleClose} className="space-y-3">
          <div className="rounded-xl bg-muted p-3 text-center">
            <p className="text-xs text-muted-foreground">{t("shift.expectedCash")}</p>
            <p className="text-xl font-extrabold">
              <Money minor={active?.expectedCashMinor} />
            </p>
          </div>
          <Field label={`${t("shift.actualCash")} (EGP)`}>
            <Input type="number" step="0.01" min="0" required value={actualEgp} onChange={(e) => setActualEgp(e.target.value)} />
          </Field>
          <Field label={t("app.notes")}>
            <Input value={closeNotes} onChange={(e) => setCloseNotes(e.target.value)} />
          </Field>
          <Btn type="submit" variant="danger" className="w-full">{t("shift.closeShift")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
