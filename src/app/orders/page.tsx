"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiRefreshCw } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { formatElapsed } from "@/lib/format";
import { getRealtimeSocket } from "@/lib/socket";
import {
  cancelOrderAction,
  checkoutOrderAction,
  getOrdersAction,
  updateOrderStatusAction,
} from "@/services/actions/cafe.action";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { Money } from "@/components/shared/Money";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, EmptyState, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";
import type { PaymentMethod } from "@/services/types/api.types";

const STATUSES = ["all", "new", "confirmed", "preparing", "ready", "served", "completed", "cancelled"];

export default function OrdersPage() {
  const { t, locale } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [orders, setOrders] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [checkoutTarget, setCheckoutTarget] = useState<any>(null);
  const [payMethod, setPayMethod] = useState<PaymentMethod>("cash");
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getOrdersAction({
      limit: 50,
      ...(statusFilter !== "all" ? { status: statusFilter } : {}),
    });
    if (res.ok) setOrders(res.data.data?.data ?? []);
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => {
    load();
    const socket = getRealtimeSocket();
    socket.emit("join", "orders");
    const reload = () => load();
    socket.on("order:created", reload);
    socket.on("order:updated", reload);
    socket.on("order:status_changed", reload);
    return () => {
      socket.off("order:created", reload);
      socket.off("order:updated", reload);
      socket.off("order:status_changed", reload);
    };
  }, [load]);

  const changeStatus = async (id: string, nextStatus: string) => {
    const res = await updateOrderStatusAction(id, nextStatus);
    if (!res.ok) return toast.error(res.error.message);
    toast.success(t(`ord.${nextStatus}`));
    load();
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutTarget) return;
    const res = await checkoutOrderAction(checkoutTarget._id, {
      payments: [{ method: payMethod, amountMinor: checkoutTarget.totalMinor }],
    });
    if (!res.ok) return toast.error(res.error.message);
    toast.success(`Invoice #${res.data.data.invoiceNumber}`);
    setCheckoutTarget(null);
    load();
  };

  const handleCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    const res = await cancelOrderAction(cancelTarget, cancelReason);
    if (!res.ok) return toast.error(res.error.message);
    toast.success(t("ord.cancelled"));
    setCancelTarget(null);
    setCancelReason("");
    load();
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("ord.title")}
        actions={
          <Btn variant="outline" size="sm" onClick={load}>
            <FiRefreshCw className="size-4" />
            {t("app.refresh")}
          </Btn>
        }
      />

      <div className="flex flex-wrap gap-2">
        {STATUSES.map((st) => (
          <Btn
            key={st}
            size="sm"
            variant={statusFilter === st ? "primary" : "outline"}
            onClick={() => setStatusFilter(st)}
          >
            {st === "all" ? t("app.all") : t(`ord.${st}`)}
          </Btn>
        ))}
      </div>

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : orders.length === 0 ? (
        <EmptyState message={t("app.noData")} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {orders.map((o) => (
            <Card key={o._id} className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-base font-extrabold">{o.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">
                      {o.tableNumber ? `Table ${o.tableNumber}` : t("menu.takeaway")} •{" "}
                      {o.source} • ⏱ {formatElapsed(o.elapsedSeconds ?? 0)}
                    </p>
                  </div>
                  <StatusBadge status={o.status} label={t(`ord.${o.status}`)} />
                </div>

                {o.customerName && (
                  <p className="mt-1 text-xs font-medium text-muted-foreground">
                    {o.customerName} {o.customerPhone ? `(${o.customerPhone})` : ""}
                  </p>
                )}

                <div className="mt-3 space-y-1 border-y border-border py-2 text-sm">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(o.items ?? []).map((it: any, i: number) => (
                    <div key={i} className="flex justify-between">
                      <span>
                        <strong className="num">{it.quantity}x</strong>{" "}
                        {locale === "ar" ? it.productNameAr : it.productNameEn}
                      </span>
                      <Money minor={it.lineTotalMinor} className="text-xs" />
                    </div>
                  ))}
                </div>

                <div className="mt-2 flex items-center justify-between text-sm font-bold">
                  <span>{t("app.total")}</span>
                  <Money minor={o.totalMinor} />
                </div>
              </div>

              {!["completed", "cancelled"].includes(o.status) && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {o.status === "new" && (
                    <Btn size="sm" onClick={() => changeStatus(o._id, "confirmed")}>
                      {t("ord.confirmed")}
                    </Btn>
                  )}
                  {["new", "confirmed"].includes(o.status) && (
                    <Btn size="sm" variant="secondary" onClick={() => changeStatus(o._id, "preparing")}>
                      {t("kds.startPreparing")}
                    </Btn>
                  )}
                  {o.status === "preparing" && (
                    <Btn size="sm" onClick={() => changeStatus(o._id, "ready")}>
                      {t("kds.markReady")}
                    </Btn>
                  )}
                  {o.status === "ready" && (
                    <Btn size="sm" onClick={() => changeStatus(o._id, "served")}>
                      {t("kds.markServed")}
                    </Btn>
                  )}
                  {o.paymentStatus !== "paid" && (
                    <Btn
                      size="sm"
                      variant="primary"
                      onClick={() => setCheckoutTarget(o)}
                    >
                      {t("ord.checkoutOrder")}
                    </Btn>
                  )}
                  <Btn
                    size="sm"
                    variant="danger"
                    onClick={() => setCancelTarget(o._id)}
                  >
                    {t("app.cancel")}
                  </Btn>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!checkoutTarget}
        onClose={() => setCheckoutTarget(null)}
        title={`${t("ord.checkoutOrder")} — ${checkoutTarget?.orderNumber ?? ""}`}
      >
        <form onSubmit={handleCheckout} className="space-y-4">
          <div className="rounded-xl bg-muted p-3 text-center">
            <p className="text-xs text-muted-foreground">{t("app.total")}</p>
            <p className="text-2xl font-extrabold">
              <Money minor={checkoutTarget?.totalMinor} />
            </p>
          </div>
          <Field label={t("dash.paymentMethods")}>
            <Select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
            >
              <option value="cash">{t("pay.cash")}</option>
              <option value="wallet">{t("pay.wallet")}</option>
              <option value="bank_transfer">{t("pay.bank_transfer")}</option>
            </Select>
          </Field>
          <Btn type="submit" className="w-full">
            {t("app.confirm")}
          </Btn>
        </form>
      </Modal>

      <Modal
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title={t("app.cancel")}
      >
        <form onSubmit={handleCancel} className="space-y-4">
          <Field label={t("app.reason")}>
            <Input
              required
              minLength={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            />
          </Field>
          <Btn type="submit" variant="danger" className="w-full">
            {t("app.confirm")}
          </Btn>
        </form>
      </Modal>
    </div>
  );
}
