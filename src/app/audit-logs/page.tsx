"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useT } from "@/i18n/LocaleProvider";
import { formatDateTime } from "@/lib/format";
import { getAuditLogsAction } from "@/services/actions/cafe.action";
import { Card, PageHeader } from "@/components/shared/Modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Input, LoadingBlock } from "@/components/shared/FormControls";

export default function AuditLogsPage() {
  const { t, locale } = useT();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [logs, setLogs] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await getAuditLogsAction({ limit: 80, ...(search ? { search } : {}) });
    if (res.ok) setLogs(res.data.data?.data ?? []);
    setLoading(false);
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("audit.title")}
        actions={
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("app.search")}
            className="h-9 w-56 text-xs"
          />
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
                <th className="p-3 text-start">User</th>
                <th className="p-3 text-start">Action</th>
                <th className="p-3 text-start">Entity</th>
                <th className="p-3 text-start">{t("app.reason")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs.map((l) => (
                <tr key={l._id}>
                  <td className="p-3 text-xs">{formatDateTime(l.createdAt, locale)}</td>
                  <td className="p-3 font-semibold">{l.userId?.fullName ?? "Customer / System"}</td>
                  <td className="p-3">
                    <StatusBadge status="confirmed" label={l.action} />
                  </td>
                  <td className="p-3 font-mono text-xs">{l.entityType}</td>
                  <td className="p-3 text-xs text-muted-foreground">{l.reason || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
