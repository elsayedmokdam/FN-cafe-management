"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiMove, FiPlus, FiRefreshCw, FiTrash2 } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { formatElapsed } from "@/lib/format";
import { getRealtimeSocket } from "@/lib/socket";
import {
  createTableAction,
  deleteTableAction,
  getTableQrAction,
  getTablesAction,
  mergeTableOrdersAction,
  moveTableOrderAction,
  regenerateTableQrAction,
} from "@/services/actions/cafe.action";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { Money } from "@/components/shared/Money";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";

export default function TablesPage() {
  const { t } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [tables, setTables] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ tableNumber: "", name: "", zone: "Indoor", capacity: "4" });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [qrModal, setQrModal] = useState<any>(null);
  const [moveOpen, setMoveOpen] = useState(false);
  const [moveForm, setMoveForm] = useState({ fromTableId: "", toTableId: "", mode: "move" });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getTablesAction();
    if (res.ok) setTables(res.data.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const socket = getRealtimeSocket();
    socket.emit("join", "tables");
    const reload = () => load();
    socket.on("table:updated", reload);
    return () => {
      socket.off("table:updated", reload);
    };
  }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createTableAction({
      tableNumber: form.tableNumber,
      name: form.name || undefined,
      zone: form.zone || "Indoor",
      capacity: Number(form.capacity) || 4,
    });
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("tbl.newTable"));
    setAddOpen(false);
    setForm({ tableNumber: "", name: "", zone: "Indoor", capacity: "4" });
    load();
  };

  const openQr = async (id: string) => {
    const res = await getTableQrAction(id);
    if (!res.ok) return toast.error(res.error.message);
    setQrModal(res.data.data);
  };

  const handleMoveOrMerge = async (e: React.FormEvent) => {
    e.preventDefault();
    const res =
      moveForm.mode === "move"
        ? await moveTableOrderAction({
            fromTableId: moveForm.fromTableId,
            toTableId: moveForm.toTableId,
          })
        : await mergeTableOrdersAction({
            sourceTableId: moveForm.fromTableId,
            targetTableId: moveForm.toTableId,
          });
    if (!res.ok) return toast.error(res.error.message);
    toast.success(t("app.confirm"));
    setMoveOpen(false);
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("tbl.title")}
        actions={
          <>
            <Btn variant="outline" size="sm" onClick={() => setMoveOpen(true)}>
              <FiMove className="size-4" />
              {t("tbl.moveOrder")} / {t("tbl.mergeOrders")}
            </Btn>
            <Btn size="sm" onClick={() => setAddOpen(true)}>
              <FiPlus className="size-4" />
              {t("tbl.newTable")}
            </Btn>
          </>
        }
      />

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tables.map((tb) => (
            <Card
              key={tb._id}
              className={
                tb.status === "occupied"
                  ? "border-amber-500/60 bg-amber-500/5"
                  : tb.status === "waiting_payment"
                    ? "border-purple-500/60 bg-purple-500/5"
                    : ""
              }
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-extrabold">{tb.tableNumber}</h3>
                  <p className="text-xs text-muted-foreground">
                    {tb.zone} • {t("tbl.capacity")}: {tb.capacity}
                  </p>
                </div>
                <StatusBadge status={tb.status} label={t(`tbl.${tb.status}`)} />
              </div>

              {tb.currentOrderId ? (
                <div className="mt-3 rounded-xl bg-background/80 p-2.5 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{tb.currentOrderId.orderNumber}</span>
                    <Money minor={tb.currentOrderId.totalMinor} />
                  </div>
                  <p className="mt-1 text-muted-foreground">
                    ⏱ {formatElapsed(tb.elapsedSeconds ?? 0)}
                  </p>
                </div>
              ) : (
                <div className="mt-3 py-3 text-center text-xs text-muted-foreground">
                  {t("tbl.available")}
                </div>
              )}

              <div className="mt-3 flex items-center gap-2">
                <Btn
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => openQr(tb._id)}
                >
                  QR
                </Btn>
                {tb.status === "available" && (
                  <Btn
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      const r = await deleteTableAction(tb._id);
                      if (!r.ok) return toast.error(r.error.message);
                      toast.success(t("app.delete"));
                      load();
                    }}
                  >
                    <FiTrash2 className="size-4 text-destructive" />
                  </Btn>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title={t("tbl.newTable")}>
        <form onSubmit={handleAdd} className="space-y-3">
          <Field label="Table Number (e.g. T7)">
            <Input
              required
              value={form.tableNumber}
              onChange={(e) => setForm({ ...form, tableNumber: e.target.value })}
            />
          </Field>
          <Field label={t("tbl.zone")}>
            <Input
              value={form.zone}
              onChange={(e) => setForm({ ...form, zone: e.target.value })}
            />
          </Field>
          <Field label={t("tbl.capacity")}>
            <Input
              type="number"
              min="1"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            />
          </Field>
          <Btn type="submit" className="w-full">
            {t("app.create")}
          </Btn>
        </form>
      </Modal>

      <Modal
        open={!!qrModal}
        onClose={() => setQrModal(null)}
        title={`${t("tbl.qrCode")} — ${qrModal?.tableNumber ?? ""}`}
      >
        {qrModal && (
          <div className="flex flex-col items-center space-y-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrModal.qrDataUrl}
              alt="Table QR"
              className="size-64 rounded-2xl border border-border bg-white p-2"
            />
            <code className="block max-w-full break-all rounded-lg bg-muted p-2 text-[11px]">
              {qrModal.qrUrl}
            </code>
            <div className="flex gap-2">
              <Btn
                size="sm"
                variant="outline"
                onClick={async () => {
                  const r = await regenerateTableQrAction(qrModal.tableId);
                  if (r.ok) {
                    setQrModal(r.data.data);
                    toast.success("QR Regenerated");
                  }
                }}
              >
                <FiRefreshCw className="size-3.5" /> Regenerate
              </Btn>
              <a
                href={qrModal.qrUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground"
              >
                Open Menu Link
              </a>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={moveOpen}
        onClose={() => setMoveOpen(false)}
        title={`${t("tbl.moveOrder")} / ${t("tbl.mergeOrders")}`}
      >
        <form onSubmit={handleMoveOrMerge} className="space-y-3">
          <Field label="Operation">
            <Select
              value={moveForm.mode}
              onChange={(e) => setMoveForm({ ...moveForm, mode: e.target.value })}
            >
              <option value="move">{t("tbl.moveOrder")}</option>
              <option value="merge">{t("tbl.mergeOrders")}</option>
            </Select>
          </Field>
          <Field label="From Table">
            <Select
              required
              value={moveForm.fromTableId}
              onChange={(e) => setMoveForm({ ...moveForm, fromTableId: e.target.value })}
            >
              <option value="">--</option>
              {tables
                .filter((x) => x.currentOrderId)
                .map((x) => (
                  <option key={x._id} value={x._id}>
                    {x.tableNumber} ({x.currentOrderId.orderNumber})
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="To Table">
            <Select
              required
              value={moveForm.toTableId}
              onChange={(e) => setMoveForm({ ...moveForm, toTableId: e.target.value })}
            >
              <option value="">--</option>
              {tables.map((x) => (
                <option key={x._id} value={x._id}>
                  {x.tableNumber} ({t(`tbl.${x.status}`)})
                </option>
              ))}
            </Select>
          </Field>
          <Btn type="submit" className="w-full">
            {t("app.confirm")}
          </Btn>
        </form>
      </Modal>
    </div>
  );
}
