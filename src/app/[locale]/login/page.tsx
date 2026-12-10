import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { Skeleton } from "@/components/ui/skeleton";
import { isDemoModeEnabled } from "@/lib/auth/demo-mode";
import { sanitizeReturnTo } from "@/lib/auth/return-to";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getCurrentUser } from "@/lib/services/local/auth";

type LoginPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ returnTo?: string; next?: string }>;
};

export async function generateMetadata({ params }: LoginPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  return { title: dictionary.meta.loginTitle, robots: { index: false } };
}

export default async function LoginPage({ params, searchParams }: LoginPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;

  const user = await getCurrentUser();
  if (user) {
    const { returnTo, next } = await searchParams;
    const requested = typeof returnTo === "string" ? returnTo : typeof next === "string" ? next : null;
    redirect(sanitizeReturnTo(requested) ?? `/${locale}/account`);
  }

  return (
    <Suspense
      fallback={
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      }
    >
      <AuthForm locale={locale} mode="login" demoMode={isDemoModeEnabled()} />
    </Suspense>
  );
}
