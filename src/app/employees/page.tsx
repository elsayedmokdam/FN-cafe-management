"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiPlus, FiShield } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import {
  createEmployeeAction,
  createRoleAction,
  getEmployeesAction,
  getPermissionsCatalogAction,
  getRolesAction,
  updateEmployeeAction,
  updateRoleAction,
} from "@/services/actions/cafe.action";
import { Card, Modal, PageHeader } from "@/components/shared/Modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Btn, Field, Input, LoadingBlock, Select } from "@/components/shared/FormControls";

export default function EmployeesPage() {
  const { t, locale } = useT();
  const [tab, setTab] = useState<"employees" | "roles">("employees");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [employees, setEmployees] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [roles, setRoles] = useState<any[]>([]);
  const [catalog, setCatalog] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [empOpen, setEmpOpen] = useState(false);
  const [empForm, setEmpForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    roleId: "",
  });

  const [roleOpen, setRoleOpen] = useState(false);
  const [editRoleId, setEditRoleId] = useState<string | null>(null);
  const [roleForm, setRoleForm] = useState({
    nameAr: "",
    nameEn: "",
    permissions: [] as string[],
  });

  const load = useCallback(async () => {
    setLoading(true);
    const [eRes, rRes, pRes] = await Promise.all([
      getEmployeesAction({ limit: 100 }),
      getRolesAction(),
      getPermissionsCatalogAction(),
    ]);
    if (eRes.ok) setEmployees(eRes.data.data?.data ?? []);
    if (rRes.ok) setRoles(rRes.data.data ?? []);
    if (pRes.ok) setCatalog(pRes.data.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveEmp = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createEmployeeAction(empForm);
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("emp.newEmployee"));
    setEmpOpen(false);
    setEmpForm({ fullName: "", email: "", phone: "", password: "", roleId: roles[0]?._id ?? "" });
    load();
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = editRoleId
      ? await updateRoleAction(editRoleId, roleForm)
      : await createRoleAction(roleForm);
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(t("app.save"));
    setRoleOpen(false);
    setEditRoleId(null);
    load();
  };

  const togglePerm = (perm: string) => {
    setRoleForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter((x) => x !== perm)
        : [...prev.permissions, perm],
    }));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("emp.title")}
        actions={
          <>
            <Btn
              size="sm"
              variant="outline"
              onClick={() => {
                setEditRoleId(null);
                setRoleForm({ nameAr: "", nameEn: "", permissions: [] });
                setRoleOpen(true);
              }}
            >
              <FiShield className="size-4" />
              {t("emp.newRole")}
            </Btn>
            <Btn
              size="sm"
              onClick={() => {
                setEmpForm({ fullName: "", email: "", phone: "", password: "", roleId: roles[0]?._id ?? "" });
                setEmpOpen(true);
              }}
            >
              <FiPlus className="size-4" />
              {t("emp.newEmployee")}
            </Btn>
          </>
        }
      />

      <div className="flex gap-2">
        <Btn size="sm" variant={tab === "employees" ? "primary" : "outline"} onClick={() => setTab("employees")}>
          {t("emp.employees")} ({employees.length})
        </Btn>
        <Btn size="sm" variant={tab === "roles" ? "primary" : "outline"} onClick={() => setTab("roles")}>
          {t("emp.roles")} ({roles.length})
        </Btn>
      </div>

      {loading ? (
        <LoadingBlock text={t("app.loading")} />
      ) : tab === "employees" ? (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="p-3 text-start">{t("emp.employees")}</th>
                <th className="p-3 text-start">{t("app.email")}</th>
                <th className="p-3 text-start">{t("emp.roles")}</th>
                <th className="p-3 text-start">{t("app.status")}</th>
                <th className="p-3 text-center">{t("app.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {employees.map((e) => (
                <tr key={e._id}>
                  <td className="p-3 font-bold">{e.fullName}</td>
                  <td className="p-3 text-xs">{e.email}</td>
                  <td className="p-3">
                    {locale === "ar" ? e.roleId?.nameAr : e.roleId?.nameEn}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={e.status} />
                  </td>
                  <td className="p-3 text-center">
                    <Btn
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        const next = e.status === "active" ? "inactive" : "active";
                        const r = await updateEmployeeAction(e._id, { status: next });
                        if (!r.ok) return toast.error(r.error.message);
                        toast.success(next);
                        load();
                      }}
                    >
                      {e.status === "active" ? t("app.inactive") : t("app.active")}
                    </Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {roles.map((r) => (
            <Card key={r._id} className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold">
                    {locale === "ar" ? r.nameAr : r.nameEn}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {r.slug} • {r.userCount ?? 0} users
                  </p>
                </div>
                {r.slug !== "admin" && (
                  <Btn
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditRoleId(r._id);
                      setRoleForm({
                        nameAr: r.nameAr,
                        nameEn: r.nameEn,
                        permissions: r.permissions ?? [],
                      });
                      setRoleOpen(true);
                    }}
                  >
                    <FiEdit2 className="size-3.5" /> {t("app.edit")}
                  </Btn>
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {(r.permissions ?? []).slice(0, 12).map((p: string) => (
                  <span
                    key={p}
                    className="rounded bg-muted px-2 py-0.5 font-mono text-[10px]"
                  >
                    {p}
                  </span>
                ))}
                {(r.permissions ?? []).length > 12 && (
                  <span className="text-[11px] text-muted-foreground">
                    +{r.permissions.length - 12} more
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={empOpen} onClose={() => setEmpOpen(false)} title={t("emp.newEmployee")}>
        <form onSubmit={handleSaveEmp} className="space-y-3">
          <Field label="Full Name">
            <Input required value={empForm.fullName} onChange={(e) => setEmpForm({ ...empForm, fullName: e.target.value })} />
          </Field>
          <Field label={t("app.email")}>
            <Input type="email" required value={empForm.email} onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })} />
          </Field>
          <Field label={t("auth.password")}>
            <Input type="password" required value={empForm.password} onChange={(e) => setEmpForm({ ...empForm, password: e.target.value })} placeholder="Min 8 chars, upper/lower/digit/symbol" />
          </Field>
          <Field label={t("emp.roles")}>
            <Select required value={empForm.roleId} onChange={(e) => setEmpForm({ ...empForm, roleId: e.target.value })}>
              <option value="">--</option>
              {roles.map((r) => (
                <option key={r._id} value={r._id}>
                  {locale === "ar" ? r.nameAr : r.nameEn}
                </option>
              ))}
            </Select>
          </Field>
          <Btn type="submit" className="w-full">{t("app.create")}</Btn>
        </form>
      </Modal>

      <Modal open={roleOpen} onClose={() => setRoleOpen(false)} title={editRoleId ? t("app.edit") : t("emp.newRole")} maxWidth="max-w-2xl">
        <form onSubmit={handleSaveRole} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("app.nameAr")}>
              <Input required value={roleForm.nameAr} onChange={(e) => setRoleForm({ ...roleForm, nameAr: e.target.value })} />
            </Field>
            <Field label={t("app.nameEn")}>
              <Input required value={roleForm.nameEn} onChange={(e) => setRoleForm({ ...roleForm, nameEn: e.target.value })} />
            </Field>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold">Granular Permissions ({roleForm.permissions.length})</p>
            <div className="grid max-h-64 grid-cols-2 gap-1.5 overflow-y-auto rounded-xl border border-border p-3 sm:grid-cols-3">
              {catalog.map((p) => (
                <label key={p} className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={roleForm.permissions.includes(p)}
                    onChange={() => togglePerm(p)}
                  />
                  <span className="font-mono text-[11px]">{p}</span>
                </label>
              ))}
            </div>
          </div>
          <Btn type="submit" className="w-full">{t("app.save")}</Btn>
        </form>
      </Modal>
    </div>
  );
}
