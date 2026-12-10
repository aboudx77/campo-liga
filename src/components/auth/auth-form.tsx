"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, ShieldCheck, UserRound } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { sanitizeReturnTo } from "@/lib/auth/return-to";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";
import type { User } from "@/lib/services/types";

type AuthFormProps = {
  locale: Locale;
  mode: "login" | "register";
  demoMode: boolean;
};

export function AuthForm({ locale, mode, demoMode }: AuthFormProps) {
  const dictionary = getDictionary(locale);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"form" | "customer" | "admin" | null>(null);

  const returnTo = sanitizeReturnTo(searchParams.get("returnTo") ?? searchParams.get("next"));

  const finish = (user: User) => {
    const fallback = user.role === "admin" ? `/${locale}/admin` : `/${locale}/account`;
    router.push(returnTo ?? fallback);
    router.refresh();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (mode === "register" && fullName.trim().length < 2) {
      setError(dictionary.auth.requiredFields);
      return;
    }
    if (!email.trim() || password.length < (mode === "register" ? 6 : 1)) {
      setError(mode === "register" ? dictionary.auth.weakPassword : dictionary.auth.requiredFields);
      return;
    }

    setPending("form");
    try {
      const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? { email: email.trim(), password }
            : { fullName: fullName.trim(), email: email.trim(), password },
        ),
      });
      const data = (await response.json()) as { user?: User; error?: { code: string } };

      if (!response.ok || !data.user) {
        const code = data.error?.code;
        if (code === "EMAIL_TAKEN") setError(dictionary.auth.emailTaken);
        else if (code === "VALIDATION") setError(dictionary.auth.weakPassword);
        else if (code === "RATE_LIMITED") setError(dictionary.errors.serverErrorBody);
        else setError(dictionary.auth.invalidCredentials);
        return;
      }

      finish(data.user);
    } catch {
      setError(dictionary.errors.serverErrorBody);
    } finally {
      setPending(null);
    }
  };

  const demo = async (role: "customer" | "admin") => {
    setError(null);
    setPending(role);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ demo: role }),
      });
      const data = (await response.json()) as { user?: User; error?: { code: string } };
      if (!response.ok || !data.user) {
        setError(dictionary.auth.invalidCredentials);
        return;
      }
      finish(data.user);
    } catch {
      setError(dictionary.errors.serverErrorBody);
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 lg:py-16">
      <div className="border-b border-hairline-soft pb-6">
        <h1 className="text-h1 font-semibold text-ink">
          {mode === "login" ? dictionary.auth.loginTitle : dictionary.auth.registerTitle}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {mode === "login" ? dictionary.auth.loginSubtitle : dictionary.auth.registerSubtitle}
        </p>
      </div>

      <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
        {error ? <Alert variant="error">{error}</Alert> : null}

        {mode === "register" ? (
          <Field label={dictionary.common.name} htmlFor="auth-name" required>
            <Input
              id="auth-name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              autoComplete="name"
              placeholder="Yusuf Demir"
              required
            />
          </Field>
        ) : null}

        <Field label={dictionary.common.email} htmlFor="auth-email" required>
          <Input
            id="auth-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            inputMode="email"
            placeholder="name@example.com"
            required
          />
        </Field>

        <Field label={dictionary.common.password} htmlFor="auth-password" required>
          <div className="relative">
            <Input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className="pe-12"
              required
              minLength={mode === "register" ? 6 : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? dictionary.common.close : dictionary.common.edit}
              className="absolute end-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-stage hover:text-ink"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="size-4" />
              ) : (
                <Eye aria-hidden="true" className="size-4" />
              )}
            </button>
          </div>
        </Field>

        <Button type="submit" size="lg" className="w-full" disabled={pending !== null}>
          {pending === "form"
            ? dictionary.checkout.processing
            : mode === "login"
              ? dictionary.auth.loginButton
              : dictionary.auth.registerButton}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        {mode === "login" ? dictionary.auth.noAccount : dictionary.auth.haveAccount}{" "}
        <Link
          href={`/${locale}/${mode === "login" ? "register" : "login"}${
            returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ""
          }`}
          className="font-medium text-ink underline underline-offset-4 hover:text-charcoal"
        >
          {mode === "login" ? dictionary.auth.createAccount : dictionary.auth.loginButton}
        </Link>
      </p>

      {demoMode ? (
        <div className="mt-8 border-t border-line pt-6">
          <div className="rounded-none bg-stage p-5">
            <p className="text-xs font-semibold text-ink">{dictionary.auth.demoTitle}</p>
            <p className="mt-1.5 text-xs leading-6 text-muted">{dictionary.auth.demoBody}</p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => demo("customer")}
                disabled={pending !== null}
                className={cn(
                  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-4 text-xs font-medium text-white transition-[background-color,transform,opacity] duration-150 ease-out hover:bg-charcoal active:scale-[0.96] active:opacity-80 motion-reduce:active:scale-100 disabled:opacity-40",
                  pending === "customer" && "opacity-75",
                )}
              >
                <UserRound aria-hidden="true" className="size-3.5" />
                {dictionary.auth.demoCustomer}
              </button>
              <button
                type="button"
                onClick={() => demo("admin")}
                disabled={pending !== null}
                className={cn(
                  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-canvas px-4 text-xs font-medium text-ink transition-[border-color,transform,opacity] duration-150 ease-out hover:border-ink active:scale-[0.96] active:opacity-80 motion-reduce:active:scale-100 disabled:opacity-40",
                  pending === "admin" && "border-ink",
                )}
              >
                <ShieldCheck aria-hidden="true" className="size-3.5" />
                {dictionary.auth.demoAdmin}
              </button>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-muted">{dictionary.auth.demoNote}</p>
          </div>
        </div>
      ) : null}

      <div className="mt-6 border-t border-hairline-soft pt-5 text-xs text-muted">
        <p className="flex items-center gap-2">
          <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-ink" />
          {dictionary.checkout.securePayment}
        </p>
      </div>
    </div>
  );
}
