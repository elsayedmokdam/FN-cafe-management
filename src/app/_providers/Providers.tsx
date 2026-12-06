"use client";

import { Provider } from "react-redux";
import { SessionProvider, signOut } from "next-auth/react";
import React, { useEffect, useState } from "react";
import { AppStore, makeStore, RootState } from "@/redux/store/store";
import { setUserProfile } from "@/redux/store/slices/userSlice";
import { setBranding, setPrivacy, setUnread } from "@/redux/store/slices/uiSlice";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import type { Dict } from "@/i18n/dictionaries";
import type { Locale } from "@/lib/format";

interface ProvidersProps {
  children: React.ReactNode;
  preloadedState: Pick<RootState, "user" | "ui">;
  sessionExpired: boolean;
  locale: Locale;
  dict: Dict;
}

export default function Providers({
  children,
  preloadedState,
  sessionExpired,
  locale,
  dict,
}: ProvidersProps) {
  const [store] = useState<AppStore>(() => makeStore(preloadedState));
  const { user, ui } = preloadedState;

  useEffect(() => {
    store.dispatch(setUserProfile(user.profile));
    store.dispatch(setUnread(ui.unreadNotifications));
    store.dispatch(
      setBranding({
        currency: ui.currency,
        cafeNameAr: ui.cafeNameAr,
        cafeNameEn: ui.cafeNameEn,
      }),
    );
  }, [store, user.profile, ui.unreadNotifications, ui.currency, ui.cafeNameAr, ui.cafeNameEn]);

  useEffect(() => {
    if (sessionExpired) {
      signOut({ callbackUrl: "/signin" });
    }
  }, [sessionExpired]);

  useEffect(() => {
    try {
      store.dispatch(setPrivacy(localStorage.getItem("cafe_privacy") === "1"));
    } catch {
      /* ignore */
    }
    return store.subscribe(() => {
      try {
        localStorage.setItem(
          "cafe_privacy",
          store.getState().ui.privacy ? "1" : "0",
        );
      } catch {
        /* ignore */
      }
    });
  }, [store]);

  return (
    <LocaleProvider locale={locale} dict={dict}>
      <SessionProvider refetchInterval={120} refetchOnWindowFocus>
        <Provider store={store}>{children}</Provider>
      </SessionProvider>
    </LocaleProvider>
  );
}
