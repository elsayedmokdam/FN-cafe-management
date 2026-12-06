"use server";

import { cookies } from "next/headers";

export async function setLocaleAction(locale: "ar" | "en") {
  (await cookies()).set("locale", locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}
