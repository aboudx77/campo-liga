"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, ShieldCheck, UserRound, Zap } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";
import type { User } from "@/lib/services/types";

type AuthFormProps = {
  locale: Locale;
  mode: "login" | "register";
};

export function AuthForm({ locale, mode }: AuthFormProps) {
  const dictionary = getDictionary(locale);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"form" | "customer" | "admin" | null>(null);

  const rawReturnTo = searchParams.get("returnTo");
  const returnTo =
    rawReturnTo && rawReturnTo.startsWith("/") && !rawReturnTo.startsWith("//")
      ? rawReturnTo
      : null;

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
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-20">
      <div className="order-2 rounded-2xl border border-line bg-ink p-7 text-white lg:order-1 lg:p-10">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
          CAMPO LIGA · {dictionary.brand.latin}
        </p>
        <h2 className="mt-4 text-3xl font-bold tracking-tight">
          {mode === "login" ? dictionary.auth.loginTitle : dictionary.auth.registerTitle}
        </h2>
        <p className="mt-3 text-sm leading-7 text-white/60">
          {mode === "login" ? dictionary.auth.loginSubtitle : dictionary.auth.registerSubtitle}
        </p>

        <ul className="mt-8 space-y-4 border-t border-white/10 pt-6 text-sm text-white/70">
          <li className="flex items-start gap-3">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white/45" />
            {dictionary.checkout.securePayment}
          </li>
          <li className="flex items-start gap-3">
            <UserRound aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white/45" />
            {dictionary.home.trust3Body}
          </li>
          <li className="flex items-start gap-3">
            <Zap aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white/45" />
            {dictionary.auth.demoNote}
          </li>
        </ul>

        <div className="mt-8 rounded-xl bg-white/[0.06] p-4">
          <p className="text-xs font-semibold">{dictionary.auth.demoTitle}</p>
          <p className="mt-1.5 text-[11px] leading-6 text-white/55">{dictionary.auth.demoBody}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => demo("customer")}
              disabled={pending !== null}
              className={cn(
                "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/25 px-4 text-xs font-semibold transition-colors hover:bg-white hover:text-ink disabled:opacity-50",
                pending === "customer" && "bg-white text-ink",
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
                "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-accent/50 bg-accent/20 px-4 text-xs font-semibold transition-colors hover:bg-accent disabled:opacity-50",
                pending === "admin" && "bg-accent",
              )}
            >
              <ShieldCheck aria-hidden="true" className="size-3.5" />
              {dictionary.auth.demoAdmin}
            </button>
          </div>
          <p className="mt-2 text-[10px] text-white/40">{dictionary.auth.demoNote}</p>
        </div>
      </div>

      <div className="order-1 lg:order-2">
        <div className="mx-auto w-full max-w-md">
          <p className="eyebrow">{mode === "login" ? dictionary.auth.loginButton : dictionary.auth.registerButton}</p>
          <h1 className="mt-3 text-h2 font-bold tracking-tight text-ink">
            {mode === "login" ? dictionary.auth.loginTitle : dictionary.auth.registerTitle}
          </h1>
          <p className="mt-2 text-sm leading-7 text-muted">
            {mode === "login" ? dictionary.auth.loginSubtitle : dictionary.auth.registerSubtitle}
          </p>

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
                  className="absolute end-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-stage hover:text-ink"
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
              className="font-semibold text-accent hover:underline"
            >
              {mode === "login" ? dictionary.auth.createAccount : dictionary.auth.loginButton}
            </Link>
          </p>

          <div className="mt-6 rounded-xl border border-line bg-stage/60 p-4 text-[11px] leading-6 text-muted">
            <p className="font-mono uppercase tracking-[0.14em]">{dictionary.auth.demoTitle}</p>
            <p className="mt-1.5">
              {dictionary.auth.customerDemoEmail} · {dictionary.auth.adminDemoEmail}
            </p>
            <p>
              {dictionary.common.password}: {dictionary.auth.demoPassword}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
