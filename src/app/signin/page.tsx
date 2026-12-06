"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import toast from "react-hot-toast";
import { FiCoffee, FiLock, FiMail } from "react-icons/fi";
import { useT } from "@/i18n/LocaleProvider";
import { Btn, Field, Input } from "@/components/shared/FormControls";

function SigninInner() {
  const { t } = useT();
  const router = useRouter();
  const sp = useSearchParams();
  const callbackUrl = sp.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        redirect: false,
        ...(challengeId ? { challengeId, otp } : { email, password }),
      });

      if (res?.error?.startsWith("MFA_REQUIRED:")) {
        const payload = JSON.parse(res.error.replace("MFA_REQUIRED:", ""));
        setChallengeId(payload.challengeId);
        toast.success(t("auth.otpPrompt"));
        return;
      }

      if (!res || res.error) {
        toast.error(res?.error || "Login failed");
        return;
      }

      toast.success(t("auth.signIn"));
      router.push(callbackUrl);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-amber-800 to-amber-500 text-white shadow-lg">
            <FiCoffee className="size-7" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">{t("app.name")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {challengeId ? t("auth.otpTitle") : t("auth.signInSubtitle")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!challengeId ? (
            <>
              <Field label={t("app.email")}>
                <div className="relative">
                  <FiMail className="pointer-events-none absolute start-3 top-3 size-4 text-muted-foreground" />
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@brewcraft.cafe"
                    className="ps-9"
                  />
                </div>
              </Field>
              <Field label={t("auth.password")}>
                <div className="relative">
                  <FiLock className="pointer-events-none absolute start-3 top-3 size-4 text-muted-foreground" />
                  <Input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="ps-9"
                  />
                </div>
              </Field>
            </>
          ) : (
            <Field label="OTP" hint={t("auth.otpPrompt")}>
              <Input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="text-center text-lg tracking-widest"
              />
            </Field>
          )}

          <Btn type="submit" disabled={loading} className="w-full" size="lg">
            {loading
              ? t("app.loading")
              : challengeId
                ? t("auth.verify")
                : t("auth.signIn")}
          </Btn>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
          <Link href="/forgot-password" className="hover:text-primary hover:underline">
            {t("auth.forgotPassword")}
          </Link>
          <Link href="/menu" className="font-semibold text-primary hover:underline">
            {t("nav.customerMenu")} →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SigninPage() {
  return (
    <React.Suspense fallback={null}>
      <SigninInner />
    </React.Suspense>
  );
}
