import { cookies } from "next/headers";
import { dictionaries, type Dict } from "./dictionaries";
import type { Locale } from "@/lib/format";

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get("locale")?.value;
  return v === "en" ? "en" : "ar";
}

export function dictionaryFor(locale: Locale): Dict {
  return dictionaries[locale] ?? dictionaries.ar;
}
