"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useT } from "@/i18n/LocaleProvider";
import { formatDateTime } from "@/lib/format";
import { useAppSelector } from "@/redux/store/hooks";
import {
  changePasswordAction,
  getSessionsAction,
  revokeSessionAction,
} from "@/services/actions/cafe.action";
import { Card, PageHeader } from "@/components/shared/Modal";
import { Btn, Field, Input } from "@/components/shared/FormControls";

export default function ProfilePage() {
  const { t, locale } = useT();
  const profile = useAppSelector((s) => s.user.profile);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [sessions, setSessions] = useState<any[]>([]);
  const [pwd, setPwd] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const loadSessions = () => {
    getSessionsAction().then((r) => {
      if (r.ok) setSessions(r.data.data ?? []);
    });
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const onChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await changePasswordAction(pwd);
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("auth.changePassword"));
    setPwd({ currentPassword: "", newPassword: "", confirmPassword: "" });
    loadSessions();
  };

  return (
    <div className="space-y-5">
      <PageHeader title={t("nav.profile")} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-base font-bold">{profile?.fullName}</h2>
          <p className="text-sm text-muted-foreground">{profile?.email}</p>
          <form onSubmit={onChangePassword} className="space-y-3 pt-3">
            <h3 className="text-sm font-bold">{t("auth.changePassword")}</h3>
            <Field label={t("auth.currentPassword")}>
              <Input type="password" required value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} />
            </Field>
            <Field label={t("auth.newPassword")}>
              <Input type="password" required value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} />
            </Field>
            <Field label={t("auth.confirmPassword")}>
              <Input type="password" required value={pwd.confirmPassword} onChange={(e) => setPwd({ ...pwd, confirmPassword: e.target.value })} />
            </Field>
            <Btn type="submit">{t("app.save")}</Btn>
          </form>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-base font-bold">{t("auth.activeSessions")}</h2>
          <div className="divide-y divide-border text-xs">
            {sessions.map((s) => (
              <div key={s._id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-semibold">
                    {s.ipAddress || "Local"} {s.isCurrent ? "(Current)" : ""}
                  </p>
                  <p className="text-muted-foreground">
                    {formatDateTime(s.lastActivityAt, locale)}
                  </p>
                </div>
                {!s.isCurrent && (
                  <Btn
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await revokeSessionAction(s._id);
                      loadSessions();
                    }}
                  >
                    Revoke
                  </Btn>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
