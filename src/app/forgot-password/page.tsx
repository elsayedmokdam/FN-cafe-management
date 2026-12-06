"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useT } from "@/i18n/LocaleProvider";
import {
  forgotPasswordAction,
  resetPasswordAction,
  verifyResetOtpAction,
} from "@/services/actions/cafe.action";
import { Btn, Field, Input } from "@/components/shared/FormControls";

export default function ForgotPasswordPage() {
  const { t } = useT();
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await forgotPasswordAction(email);
    setLoading(false);
    if (!res.ok) return toast.error(res.error.message);
    if (res.data.data?.challengeId) {
      setChallengeId(res.data.data.challengeId);
      setStep(2);
    }
    toast.success(res.data.message);
  };

  const onStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await verifyResetOtpAction({ challengeId, otp });
    setLoading(false);
    if (!res.ok) return toast.error(res.error.message);
    setResetToken(res.data.data.resetToken);
    setStep(3);
  };

  const onStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await resetPasswordAction({
      resetToken,
      newPassword,
      confirmPassword,
    });
    setLoading(false);
    if (!res.ok) return toast.error(res.error.issues?.[0] ?? res.error.message);
    toast.success(res.data.message);
    router.push("/signin");
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8">
        <h1 className="mb-4 text-xl font-bold">{t("auth.forgotPassword")}</h1>

        {step === 1 && (
          <form onSubmit={onStep1} className="space-y-4">
            <Field label={t("app.email")}>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Btn type="submit" disabled={loading} className="w-full">
              {loading ? t("app.loading") : t("app.confirm")}
            </Btn>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={onStep2} className="space-y-4">
            <Field label="OTP">
              <Input
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </Field>
            <Btn type="submit" disabled={loading} className="w-full">
              {loading ? t("app.loading") : t("auth.verify")}
            </Btn>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={onStep3} className="space-y-4">
            <Field label={t("auth.newPassword")}>
              <Input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </Field>
            <Field label={t("auth.confirmPassword")}>
              <Input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </Field>
            <Btn type="submit" disabled={loading} className="w-full">
              {loading ? t("app.loading") : t("app.save")}
            </Btn>
          </form>
        )}

        <div className="mt-4 text-center text-xs">
          <Link href="/signin" className="text-primary hover:underline">
            {t("auth.signIn")}
          </Link>
        </div>
      </div>
    </div>
  );
}
