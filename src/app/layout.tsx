import type { Metadata } from "next";
import "./globals.css";
import React from "react";
import { Toaster } from "react-hot-toast";
import AppShell from "@/components/app-shell/AppShell";
import ThemeProvider from "@/components/theme/ThemeProvider";
import Providers from "./_providers/Providers";
import { getMyToken } from "@/services/utils/helpers/getMyToken";
import $SERVICE_REPOSITORY from "@/services/service.repo";
import { dictionaryFor, getLocale } from "@/i18n/server";
import type { PublicUser } from "@/redux/store/slices/userSlice";

export const metadata: Metadata = {
  title: { default: "BrewCraft Cafe", template: "%s | BrewCraft Cafe" },
  description: "Full-Stack Cafe Management Ecosystem — POS, KDS, Inventory, Recipes & Digital Menu",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  let profile: PublicUser | null = null;
  let unread = 0;
  let currency = "EGP";
  let cafeNameAr = "كافيه برو كرافت";
  let cafeNameEn = "BrewCraft Cafe";
  let sessionExpired = false;

  const [token, publicInfoRes] = await Promise.all([
    getMyToken(),
    $SERVICE_REPOSITORY.Settings.getPublic().catch(() => null),
  ]);

  if (publicInfoRes && publicInfoRes.ok) {
    const info = publicInfoRes.data.data;
    currency = info.currency || "EGP";
    cafeNameAr = info.cafeNameAr || cafeNameAr;
    cafeNameEn = info.cafeNameEn || cafeNameEn;
  }

  if (token) {
    const [meRes, notifRes] = await Promise.all([
      $SERVICE_REPOSITORY.Auth.me(),
      $SERVICE_REPOSITORY.Notifications.list({ page: 1, limit: 1, unread: "true" }),
    ]);

    if (meRes.ok) {
      profile = meRes.data.data.user;
    } else if (meRes.error.status === 401) {
      sessionExpired = true;
    }

    if (notifRes.ok) {
      unread = notifRes.data.data.meta?.unreadCount ?? 0;
    }
  }

  const preloadedState = {
    user: { profile },
    ui: {
      privacy: false,
      unreadNotifications: unread,
      currency,
      cafeNameAr,
      cafeNameEn,
    },
  };

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider>
          <Providers
            preloadedState={preloadedState}
            sessionExpired={sessionExpired}
            locale={locale}
            dict={dictionaryFor(locale)}
          >
            <AppShell viewer={profile}>{children}</AppShell>
            <Toaster
              position="top-center"
              toastOptions={{
                style: {
                  background: "var(--popover)",
                  color: "var(--popover-foreground)",
                  border: "1px solid var(--border)",
                },
              }}
            />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
