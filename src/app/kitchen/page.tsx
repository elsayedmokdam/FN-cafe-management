"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiCheckCircle, FiClock, FiPlay, FiRefreshCw } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { formatElapsed } from "@/lib/format";
import { getRealtimeSocket } from "@/lib/socket";
import {
  getKdsQueueAction,
  updateOrderStatusAction,
} from "@/services/actions/cafe.action";
import { Card, PageHeader } from "@/components/shared/Modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, EmptyState, LoadingBlock } from "@/components/shared/FormControls";

export default function KitchenDisplayPage() {
  const { t, locale } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [queue, setQueue] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  const load = useCallback(async () => {
    const res = await getKdsQueueAction();
    if (res.ok) setQueue(res.data.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const socket = getRealtimeSocket();
    socket.emit("join", "kds");
    const reload = () => load();
    socket.on("order:created", reload);
    socket.on("order:updated", reload);
    socket.on("order:status_changed", reload);
    const timer = setInterval(() => setTick((x) => x + 1), 1000);
    return () => {
      clearInterval(timer);
      socket.off("order:created", reload);
      socket.off("order:updated", reload);
      socket.off("order:status_changed", reload);
    };
  }, [load]);

  const advance = async (id: string, status: string) => {
    const res = await updateOrderStatusAction(id, status);
    if (!res.ok) return toast.error(res.error.message);
    toast.success(t(`ord.${status}`));
    load();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("kds.title")}
        actions={
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
              {t("kds.live")}
            </span>
            <Btn size="sm" variant="outline" onClick={load}>
              <FiRefreshCw className="size-4" />
            </Btn>
          </div>
        }
      />

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : queue.length === 0 ? (
        <EmptyState message={t("kds.empty")} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {queue.map((order) => {
            const elapsed = (order.elapsedSeconds ?? 0) + tick;
            const urgent = elapsed > 600;
            return (
              <Card
                key={order._id}
                className={
                  order.status === "ready"
                    ? "border-2 border-emerald-500"
                    : urgent
                      ? "border-2 border-red-500"
                      : "border-2 border-amber-500/50"
                }
              >
                <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <p className="text-xl font-black">{order.orderNumber}</p>
                    <p className="text-sm font-semibold text-muted-foreground">
                      {order.tableNumber
                        ? `Table ${order.tableNumber}`
                        : t("menu.takeaway")}
                    </p>
                  </div>
                  <div className="text-end">
                    <StatusBadge status={order.status} label={t(`ord.${order.status}`)} />
                    <p className="num mt-1 flex items-center justify-end gap-1 text-sm font-bold text-foreground">
                      <FiClock className="size-3.5" /> {formatElapsed(elapsed)}
                    </p>
                  </div>
                </div>

                <ul className="my-3 space-y-2">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {(order.items ?? []).map((it: any, idx: number) => (
                    <li
                      key={idx}
                      className="rounded-xl bg-muted/60 px-3 py-2 text-base"
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>
                          <span className="num me-2 inline-flex size-6 items-center justify-center rounded-md bg-primary text-xs text-primary-foreground">
                            {it.quantity}
                          </span>
                          {locale === "ar" ? it.productNameAr : it.productNameEn}
                        </span>
                        {it.customizations?.sizeName && (
                          <span className="rounded bg-accent px-1.5 py-0.5 text-xs">
                            {it.customizations.sizeName}
                          </span>
                        )}
                      </div>
                      {it.customizations?.addons?.length > 0 && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          + {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          {it.customizations.addons.map((a: any) =>
                            locale === "ar" ? a.nameAr : a.nameEn,
                          ).join(", ")}
                        </p>
                      )}
                      {it.customizations?.notes && (
                        <p className="mt-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                          📝 {it.customizations.notes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>

                {order.notes && (
                  <p className="mb-3 rounded-lg bg-amber-500/10 p-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                    {order.notes}
                  </p>
                )}

                <div className="flex gap-2">
                  {["new", "confirmed"].includes(order.status) && (
                    <Btn
                      size="lg"
                      className="flex-1"
                      onClick={() => advance(order._id, "preparing")}
                    >
                      <FiPlay className="size-4" />
                      {t("kds.startPreparing")}
                    </Btn>
                  )}
                  {order.status === "preparing" && (
                    <Btn
                      size="lg"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => advance(order._id, "ready")}
                    >
                      <FiCheckCircle className="size-4" />
                      {t("kds.markReady")}
                    </Btn>
                  )}
                  {order.status === "ready" && (
                    <Btn
                      size="lg"
                      variant="secondary"
                      className="flex-1"
                      onClick={() => advance(order._id, "served")}
                    >
                      {t("kds.markServed")}
                    </Btn>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
