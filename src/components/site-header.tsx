"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LogIn, Menu, PackageSearch, ShieldCheck, ShoppingBag, UserRound, X } from "lucide-react";
import { useCartHydrated, useCartStore } from "@/stores/cart";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { formatKurus } from "@/lib/business/pricing";
import { FREE_SHIPPING_THRESHOLD_KURUS } from "@/lib/business/shipping";
import { cn } from "@/lib/utils/cn";
import type { User } from "@/lib/services/types";

type SiteHeaderProps = {
  locale: Locale;
};

export function SiteHeader({ locale }: SiteHeaderProps) {
  const dictionary = getDictionary(locale);
  const pathname = usePathname();
  const hydrated = useCartHydrated();
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const openCart = useCartStore((state) => state.openCart);

  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { user: null }))
      .then((data: { user: User | null }) => {
        if (active) setUser(data.user);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, [menuOpen]);

  const otherLocale: Locale = locale === "ar" ? "tr" : "ar";
  const switchedPath = (() => {
    if (!pathname) return `/${otherLocale}`;
    const segments = pathname.split("/");
    segments[1] = otherLocale;
    return segments.join("/") || `/${otherLocale}`;
  })();

  const accountHref = user ? `/${locale}/account` : `/${locale}/login`;
  const navItems = [
    { href: `/${locale}/shop`, label: dictionary.nav.shop },
    { href: `/${locale}/shop?sort=featured`, label: dictionary.home.clubsEyebrow },
    { href: `/${locale}/track`, label: dictionary.nav.track },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/92 backdrop-blur-md">
      <div className="bg-ink text-white">
        <div className="mx-auto flex h-9 w-full max-w-7xl items-center justify-between gap-4 px-5 text-[11px] font-medium tracking-wide sm:px-8">
          <p className="truncate">{dictionary.common.freeShipping}</p>
          <p className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-white/60 sm:block">
            {dictionary.common.showcaseNotice}
          </p>
          <p className="hidden shrink-0 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] text-white/70 sm:block">
            {locale === "ar" ? "إسطنبول" : "İstanbul"} · 2026/27
          </p>
        </div>
      </div>

      <div className="mx-auto flex h-[68px] w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href={`/${locale}`} className="flex shrink-0 items-center gap-2.5" aria-label={dictionary.brand.latin}>
          <Image
            src="/brand/crest.svg"
            alt=""
            width={36}
            height={36}
            className="size-9"
            priority
          />
          <span className="flex flex-col leading-none">
            <span className="font-latin text-[17px] font-extrabold tracking-tight text-ink">
              {dictionary.brand.latin}
            </span>
            <span className="mt-1 text-[10px] font-medium tracking-[0.14em] text-muted">
              {dictionary.brand.name}
            </span>
          </span>
        </Link>

        <nav aria-label={dictionary.nav.menu} className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative py-1 text-sm font-semibold text-ink transition-colors hover:text-accent",
                pathname === item.href && "text-accent",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <Link
            href={switchedPath}
            hrefLang={otherLocale}
            className="grid h-10 min-w-10 place-items-center rounded-full border border-line px-3 text-[11px] font-bold uppercase tracking-wide text-ink transition-colors hover:border-ink hover:bg-surface"
            aria-label={dictionary.common.language}
          >
            {otherLocale === "ar" ? "AR" : "TR"}
          </Link>

          <Link
            href={accountHref}
            className="hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink transition-colors hover:bg-stage sm:flex"
          >
            {user?.role === "admin" ? (
              <ShieldCheck aria-hidden="true" className="size-4" />
            ) : user ? (
              <UserRound aria-hidden="true" className="size-4" />
            ) : (
              <LogIn aria-hidden="true" className="size-4" />
            )}
            <span className="max-w-28 truncate">
              {user ? (user.role === "admin" ? dictionary.nav.admin : user.fullName.split(" ")[0]) : dictionary.nav.login}
            </span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative grid size-11 place-items-center rounded-full bg-ink text-white transition-colors hover:bg-dark"
            aria-label={`${dictionary.cart.open} — ${hydrated ? cartCount : 0}`}
          >
            <ShoppingBag aria-hidden="true" className="size-5" />
            {hydrated && cartCount > 0 ? (
              <span className="absolute -end-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-5 text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            ) : null}
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-stage lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? dictionary.common.close : dictionary.nav.menu}
          >
            {menuOpen ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="fixed inset-0 top-[105px] z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/35 backdrop-blur-[1px]"
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
          />
          <div
            ref={menuRef}
            id="mobile-menu"
            className="absolute inset-x-4 top-3 rounded-2xl border border-line bg-canvas p-5 shadow-lift"
          >
            <nav aria-label={dictionary.nav.menu} className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-3 text-base font-semibold text-ink transition-colors hover:bg-stage"
                >
                  {item.label}
                  <span aria-hidden="true" className="text-muted">
                    {locale === "ar" ? "←" : "→"}
                  </span>
                </Link>
              ))}
              <Link
                href={`/${locale}/track`}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-3 text-base font-semibold text-ink transition-colors hover:bg-stage"
              >
                <span className="flex items-center gap-2">
                  <PackageSearch aria-hidden="true" className="size-4" />
                  {dictionary.track.title}
                </span>
              </Link>
              <Link
                href={accountHref}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-3 text-base font-semibold text-ink transition-colors hover:bg-stage"
              >
                <span className="flex items-center gap-2">
                  <UserRound aria-hidden="true" className="size-4" />
                  {user ? dictionary.nav.account : dictionary.nav.login}
                </span>
              </Link>
            </nav>
            <div className="mt-4 rounded-xl bg-stage p-4 text-xs leading-6 text-muted">
              {dictionary.common.freeShipping}
              <span className="mt-1 block font-semibold text-ink">
                {formatKurus(locale, FREE_SHIPPING_THRESHOLD_KURUS)}+
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
