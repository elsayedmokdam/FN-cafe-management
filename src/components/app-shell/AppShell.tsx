"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { signOut } from "next-auth/react";
import {
  FiActivity,
  FiBarChart2,
  FiBell,
  FiBox,
  FiClipboard,
  FiClock,
  FiCoffee,
  FiDollarSign,
  FiEye,
  FiEyeOff,
  FiFileText,
  FiGlobe,
  FiGrid,
  FiHome,
  FiLayers,
  FiLogOut,
  FiMenu,
  FiMonitor,
  FiPackage,
  FiPercent,
  FiSettings,
  FiShoppingBag,
  FiShoppingCart,
  FiSmartphone,
  FiTruck,
  FiUser,
  FiUserCheck,
  FiUsers,
  FiX,
} from "react-icons/fi";
import ThemeToggle from "../theme/ThemeToggle";
import { useAppDispatch, useAppSelector } from "@/redux/store/hooks";
import { setPrivacy } from "@/redux/store/slices/uiSlice";
import { useT } from "@/i18n/LocaleProvider";
import { setLocaleAction } from "@/services/actions/locale.action";
import { logoutAction, updateProfileAction } from "@/services/actions/cafe.action";
import { can, PERMISSIONS as P } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { PublicUser } from "@/redux/store/slices/userSlice";

interface NavItem {
  href: string;
  labelKey: string;
  icon: typeof FiHome;
  perms?: string[];
  badge?: number;
  external?: boolean;
}

export default function AppShell({
  viewer,
  children,
}: {
  viewer: PublicUser | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const privacy = useAppSelector((s) => s.ui.privacy);
  const unread = useAppSelector((s) => s.ui.unreadNotifications);
  const cafeNameAr = useAppSelector((s) => s.ui.cafeNameAr);
  const cafeNameEn = useAppSelector((s) => s.ui.cafeNameEn);
  const { t, locale } = useT();
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();

  // Separate Customer Website & Auth screens NEVER render the admin shell
  const isStandalone =
    !viewer ||
    pathname.startsWith("/menu") ||
    pathname.startsWith("/signin") ||
    pathname.startsWith("/forgot-password");

  if (isStandalone) return <>{children}</>;

  const allItems: NavItem[] = [
    { href: "/dashboard", labelKey: "nav.dashboard", icon: FiHome, perms: [P.DASHBOARD_VIEW, P.REPORTS_VIEW] },
    { href: "/pos", labelKey: "nav.pos", icon: FiShoppingCart, perms: [P.SALES_CREATE] },
    { href: "/orders", labelKey: "nav.orders", icon: FiClipboard, perms: [P.ORDERS_VIEW, P.ORDERS_MANAGE] },
    { href: "/tables", labelKey: "nav.tables", icon: FiGrid, perms: [P.TABLES_VIEW, P.TABLES_MANAGE] },
    { href: "/kitchen", labelKey: "nav.kitchen", icon: FiMonitor, perms: [P.KDS_VIEW, P.KDS_MANAGE] },
    { href: "/products", labelKey: "nav.products", icon: FiPackage, perms: [P.PRODUCTS_VIEW, P.CATEGORIES_VIEW] },
    { href: "/inventory", labelKey: "nav.inventory", icon: FiBox, perms: [P.INVENTORY_VIEW] },
    { href: "/ingredients", labelKey: "nav.ingredients", icon: FiLayers, perms: [P.INGREDIENTS_VIEW, P.RECIPES_VIEW] },
    { href: "/suppliers", labelKey: "nav.suppliers", icon: FiTruck, perms: [P.SUPPLIERS_VIEW] },
    { href: "/purchases", labelKey: "nav.purchases", icon: FiShoppingBag, perms: [P.PURCHASES_VIEW] },
    { href: "/sales", labelKey: "nav.sales", icon: FiFileText, perms: [P.SALES_VIEW, P.RETURNS_VIEW] },
    { href: "/expenses", labelKey: "nav.expenses", icon: FiDollarSign, perms: [P.EXPENSES_VIEW, P.EXPENSES_MANAGE] },
    { href: "/shifts", labelKey: "nav.shifts", icon: FiClock, perms: [P.SHIFTS_MANAGE, P.SHIFTS_VIEW_ALL] },
    { href: "/offers", labelKey: "nav.offers", icon: FiPercent, perms: [P.OFFERS_VIEW, P.OFFERS_MANAGE] },
    { href: "/customers", labelKey: "nav.customers", icon: FiUsers, perms: [P.CUSTOMERS_VIEW, P.CUSTOMERS_MANAGE] },
    { href: "/employees", labelKey: "nav.employees", icon: FiUserCheck, perms: [P.EMPLOYEES_MANAGE, P.ROLES_MANAGE] },
    { href: "/reports", labelKey: "nav.reports", icon: FiBarChart2, perms: [P.REPORTS_VIEW, P.FINANCE_VIEW_PROFITS] },
    { href: "/notifications", labelKey: "nav.notifications", icon: FiBell, badge: unread },
    { href: "/audit-logs", labelKey: "nav.auditLogs", icon: FiActivity, perms: [P.AUDIT_VIEW] },
    { href: "/settings", labelKey: "nav.settings", icon: FiSettings, perms: [P.SETTINGS_MANAGE] },
    { href: "/menu", labelKey: "nav.customerMenu", icon: FiSmartphone, external: true },
  ];

  const items = allItems.filter(
    (item) => !item.perms || can(viewer, ...item.perms),
  );

  const cafeTitle = locale === "ar" ? cafeNameAr : cafeNameEn;

  const logout = async () => {
    await logoutAction().catch(() => {});
    await signOut({ redirect: false });
    router.push("/signin");
    router.refresh();
  };

  const switchLocale = () =>
    startTransition(async () => {
      const next = locale === "ar" ? "en" : "ar";
      await setLocaleAction(next);
      await updateProfileAction({ preferences: { language: next } }).catch(() => {});
      router.refresh();
    });

  const navList = (
    <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto py-2">
      {items.map(({ href, labelKey, icon: Icon, badge, external }) => {
        const isActive =
          href === "/dashboard"
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            target={external ? "_blank" : undefined}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition",
              isActive
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span className="flex-1 truncate">{t(labelKey)}</span>
            {!!badge && badge > 0 && (
              <span className="rounded-full bg-red-500 px-2 text-[11px] font-bold leading-5 text-white">
                {badge > 99 ? "99+" : badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  const brand = (
    <Link href="/dashboard" className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-linear-to-br from-amber-800 to-amber-500 text-white shadow-md">
        <FiCoffee className="size-5" />
      </span>
      <div className="min-w-0">
        <span className="block truncate text-sm font-bold text-foreground">
          {cafeTitle}
        </span>
        <span className="block truncate text-[11px] text-muted-foreground">
          {t("app.tagline")}
        </span>
      </div>
    </Link>
  );

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <aside className="no-print hidden w-64 shrink-0 flex-col gap-2 border-e border-sidebar-border bg-sidebar p-4 lg:flex">
        {brand}
        <div className="mt-2 flex min-h-0 flex-1 flex-col">{navList}</div>
        <div className="border-t border-sidebar-border pt-3">
          <p className="truncate px-2 text-xs font-bold text-foreground">
            {viewer.fullName}
          </p>
          <p className="truncate px-2 text-[11px] text-muted-foreground">
            {locale === "ar" ? viewer.role?.nameAr : viewer.role?.nameEn}
          </p>
        </div>
      </aside>

      {open && (
        <div
          className="no-print fixed inset-0 z-40 lg:hidden"
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 start-0 flex w-72 flex-col gap-2 bg-sidebar p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              {brand}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex size-9 cursor-pointer items-center justify-center rounded-lg hover:bg-muted"
              >
                <FiX />
              </button>
            </div>
            <div className="mt-2 flex min-h-0 flex-1 flex-col">{navList}</div>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-3 lg:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={t("nav.menu")}
              className="flex size-10 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-muted lg:hidden"
            >
              <FiMenu className="size-5" />
            </button>
            <span className="hidden text-xs font-semibold text-muted-foreground sm:inline">
              {cafeTitle}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => dispatch(setPrivacy(!privacy))}
              title={privacy ? t("privacy.show") : t("privacy.hide")}
              className={cn(
                "flex size-10 cursor-pointer items-center justify-center rounded-xl transition hover:bg-muted",
                privacy ? "bg-accent text-accent-foreground" : "text-muted-foreground",
              )}
            >
              {privacy ? <FiEyeOff className="size-5" /> : <FiEye className="size-5" />}
            </button>
            <button
              type="button"
              onClick={switchLocale}
              className="flex h-10 cursor-pointer items-center gap-1 rounded-xl px-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted"
            >
              <FiGlobe className="size-4" />
              <span>{locale === "ar" ? "EN" : "عربي"}</span>
            </button>
            <ThemeToggle />
            <Link
              href="/notifications"
              className="relative flex size-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted"
            >
              <FiBell className="size-5" />
              {unread > 0 && (
                <span className="absolute end-2 top-2 size-2.5 rounded-full bg-red-500 ring-2 ring-card" />
              )}
            </Link>
            <Link
              href="/profile"
              title={t("nav.profile")}
              className="flex size-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted"
            >
              <FiUser className="size-5" />
            </Link>
            <button
              type="button"
              onClick={logout}
              title={t("auth.signOut")}
              className="flex size-10 cursor-pointer items-center justify-center rounded-xl text-destructive hover:bg-destructive/10"
            >
              <FiLogOut className="size-5" />
            </button>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
