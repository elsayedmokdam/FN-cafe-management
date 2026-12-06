"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { FiCheckCircle, FiCoffee } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { formatMoney } from "@/lib/format";
import { getRealtimeSocket } from "@/lib/socket";
import {
  cancelPublicOrderAction,
  trackPublicOrderAction,
} from "@/services/actions/cafe.action";
import { Card } from "@/components/shared/Modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, Input } from "@/components/shared/FormControls";

const STEPS = ["new", "confirmed", "preparing", "ready", "served", "completed"];

export default function OrderTrackingPage() {
  const { token } = useParams<{ token: string }>();
  const { t, locale } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [order, setOrder] = useState<any>(null);
  const [remSec, setRemSec] = useState(0);
  const [reason, setReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    const res = await trackPublicOrderAction(token);
    if (res.ok) {
      setOrder(res.data.data);
      setRemSec(res.data.data.remainingModifySeconds ?? 0);
    }
  }, [token]);

  useEffect(() => {
    load();
    const socket = getRealtimeSocket();
    socket.emit("join", `order:${token}`);
    const reload = () => load();
    socket.on("order:status_changed", reload);
    socket.on("order:updated", reload);
    const interval = setInterval(() => setRemSec((s) => Math.max(0, s - 1)), 1000);
    return () => {
      clearInterval(interval);
      socket.off("order:status_changed", reload);
      socket.off("order:updated", reload);
    };
  }, [load, token]);

  const handleCancel = async () => {
    if (!reason.trim()) return toast.error(t("app.reason"));
    setCancelling(true);
    const res = await cancelPublicOrderAction(token, reason.trim());
    setCancelling(false);
    if (!res.ok) return toast.error(res.error.message);
    toast.success(t("ord.cancelled"));
    load();
  };

  if (!order) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-4 text-sm text-muted-foreground">
        {t("app.loading")}
      </div>
    );
  }

  const currentIdx = STEPS.indexOf(order.status);

  return (
    <div className="min-h-dvh bg-background p-4">
      <div className="mx-auto max-w-xl space-y-5 pt-6">
        <div className="text-center">
          <span className="mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600">
            <FiCheckCircle className="size-8" />
          </span>
          <h1 className="text-2xl font-extrabold">{t("menu.orderConfirmed")}</h1>
          <p className="mt-1 text-lg font-bold text-primary">{order.orderNumber}</p>
          <div className="mt-2">
            <StatusBadge status={order.status} label={t(`ord.${order.status}`)} />
          </div>
        </div>

        {/* Live Progress Stepper */}
        {order.status !== "cancelled" && (
          <Card>
            <h2 className="mb-3 text-sm font-bold">{t("menu.trackOrder")}</h2>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {STEPS.map((st, idx) => (
                <div
                  key={st}
                  className={`rounded-xl p-2 text-center text-xs font-bold ${
                    idx <= currentIdx
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {t(`ord.${st}`)}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Order Summary */}
        <Card className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{order.tableNumber ? `Table ${order.tableNumber}` : t("menu.takeaway")}</span>
            <span>{order.customerName || ""}</span>
          </div>
          <div className="divide-y divide-border">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {(order.items ?? []).map((it: any, idx: number) => (
              <div key={idx} className="flex justify-between py-2 text-sm">
                <span>
                  <strong className="num">{it.quantity}x</strong>{" "}
                  {locale === "ar" ? it.productNameAr : it.productNameEn}
                </span>
                <span className="num font-semibold">
                  {formatMoney(it.lineTotalMinor, "EGP", locale)}
                </span>
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold">
            <span>{t("app.total")}</span>
            <span className="num text-primary">
              {formatMoney(order.totalMinor, "EGP", locale)}
            </span>
          </div>
        </Card>

        {/* 5-Minute Modification / Cancellation Window */}
        {order.canCustomerModify && remSec > 0 && (
          <Card className="space-y-3 border-amber-500/40">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
              {t("menu.modifyWindowNote", { seconds: remSec })}
            </p>
            <div className="flex gap-2">
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t("app.reason")}
              />
              <Btn
                variant="danger"
                disabled={cancelling}
                onClick={handleCancel}
              >
                {t("menu.cancelWithinWindow")}
              </Btn>
            </div>
          </Card>
        )}

        <div className="text-center">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
          >
            <FiCoffee /> {t("menu.title")}
          </Link>
        </div>
      </div>
    </div>
  );
}
