"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiBell, FiCheckCircle, FiRefreshCw } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { formatDateTime } from "@/lib/format";
import { useAppDispatch } from "@/redux/store/hooks";
import { setUnread } from "@/redux/store/slices/uiSlice";
import {
  getNotificationsAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
  runAlertsAction,
} from "@/services/actions/cafe.action";
import { Card, PageHeader } from "@/components/shared/Modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, EmptyState, LoadingBlock } from "@/components/shared/FormControls";

export default function NotificationsPage() {
  const { t, locale } = useT();
  const dispatch = useAppDispatch();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getNotificationsAction({ limit: 50 });
    if (res.ok) {
      setItems(res.data.data?.data ?? []);
      dispatch(setUnread(res.data.data?.meta?.unreadCount ?? 0));
    }
    setLoading(false);
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("notif.title")}
        actions={
          <>
            <Btn
              size="sm"
              variant="outline"
              onClick={async () => {
                const r = await runAlertsAction();
                if (r.ok) {
                  toast.success("Alert scan completed");
                  load();
                }
              }}
            >
              <FiRefreshCw className="size-4" />
              {t("notif.runAlerts")}
            </Btn>
            <Btn
              size="sm"
              onClick={async () => {
                await markAllNotificationsReadAction();
                load();
              }}
            >
              <FiCheckCircle className="size-4" />
              {t("notif.markAllRead")}
            </Btn>
          </>
        }
      />

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : items.length === 0 ? (
        <EmptyState message={t("app.noData")} />
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <Card
              key={n._id}
              className={`flex items-start justify-between gap-3 ${!n.isRead ? "border-primary/50 bg-accent/20" : ""}`}
            >
              <div className="flex items-start gap-3">
                <FiBell className="mt-1 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-bold">
                    {locale === "ar" ? n.titleAr : n.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {locale === "ar" ? n.messageAr : n.message}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {formatDateTime(n.createdAt, locale)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={n.severity === "danger" ? "expired" : n.severity === "warning" ? "low_stock" : "confirmed"} label={n.type} />
                {!n.isRead && (
                  <Btn
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await markNotificationReadAction(n._id);
                      load();
                    }}
                  >
                    ✓
                  </Btn>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
