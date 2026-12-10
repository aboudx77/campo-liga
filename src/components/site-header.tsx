"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, PackageSearch, Search, ShieldCheck, ShoppingBag, UserRound, X } from "lucide-react";
import { useCartHydrated, useCartStore } from "@/stores/cart";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { localeDirection, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";
import type { User } from "@/lib/services/types";

type SiteHeaderProps = {
  locale: Locale;
};

export function SiteHeader({ locale }: SiteHeaderProps) {
  const dictionary = getDictionary(locale);
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useCartHydrated();
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const openCart = useCartStore((state) => state.openCart);

  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [badgePop, setBadgePop] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let timeoutId: number | undefined;
    const onCartLand = () => {
      setBadgePop(false);
      window.requestAnimationFrame(() => {
        setBadgePop(true);
        window.clearTimeout(timeoutId);
        timeoutId = window.setTimeout(() => setBadgePop(false), 260);
      });
    };
    window.addEventListener("campo:cart-land", onCartLand);
    return () => {
      window.removeEventListener("campo:cart-land", onCartLand);
      window.clearTimeout(timeoutId);
    };
  }, []);

  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;
  const isTransparent = isHome && !scrolled && !menuOpen;

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = localeDirection[locale];
  }, [locale]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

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
  const accountLabel = user ? user.fullName.split(" ")[0] : dictionary.nav.login;

  const navItems = [
    { href: `/${locale}/shop`, label: dictionary.nav.shop, matchExact: true },
    { href: `/${locale}/shop?category=men`, label: dictionary.common.categories.men, matchExact: false },
    {
      href: `/${locale}/shop?category=women`,
      label: dictionary.common.categories.women,
      matchExact: false,
    },
    {
      href: `/${locale}/shop?category=kids`,
      label: dictionary.common.categories.kids,
      matchExact: false,
    },
    { href: `/${locale}/#clubs`, label: dictionary.nav.clubs, matchExact: false },
  ];

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    const destination = trimmed
      ? `/${locale}/shop?q=${encodeURIComponent(trimmed)}`
      : `/${locale}/shop`;
    setMenuOpen(false);
    router.push(destination);
  }

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 rounded-none transition-[background-color,color,box-shadow] duration-200",
          isHome && "-mb-16",
          isTransparent
            ? "bg-transparent text-ink"
            : "bg-canvas text-ink nav-inset-hairline",
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
          <Link
            href={`/${locale}`}
            className="flex shrink-0 items-center gap-2.5"
            aria-label={dictionary.brand.latin}
          >
            <Image
              src="/brand/crest.svg"
              alt=""
              width={32}
              height={32}
              className="size-8"
              priority
            />
            <span className="flex flex-col leading-none">
              <span className="font-latin text-base font-bold tracking-tight text-ink">
                {dictionary.brand.latin}
              </span>
              {dictionary.brand.name !== dictionary.brand.latin ? (
                <span
                  className={cn(
                    "mt-1 text-[10px] font-medium transition-colors duration-200",
                    isTransparent ? "text-ink/75" : "text-muted",
                  )}
                >
                  {dictionary.brand.name}
                </span>
              ) : null}
            </span>
          </Link>

          <nav aria-label={dictionary.nav.menu} className="hidden items-center gap-6 lg:flex">
            {navItems.map((item) => {
              const isActive = item.matchExact && pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex h-16 items-center border-b-2 text-[15px] font-medium transition-colors duration-150",
                    isActive
                      ? "border-ink text-ink"
                      : isTransparent
                        ? "border-transparent text-ink/85 hover:border-ink hover:text-ink"
                        : "border-transparent text-ink hover:border-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className={cn(
                "hidden h-9 w-40 items-center rounded-[24px] px-3 transition-all duration-150 focus-within:w-52 focus-within:ring-2 focus-within:ring-ink xl:flex",
                isTransparent
                  ? "bg-canvas/75 backdrop-blur-sm focus-within:bg-canvas"
                  : "bg-stage focus-within:bg-canvas",
              )}
            >
              <Search aria-hidden="true" className="size-4 shrink-0 text-ink" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={dictionary.nav.searchPlaceholder}
                aria-label={dictionary.nav.search}
                className={cn(
                  "ms-2 w-full bg-transparent text-xs text-ink focus:outline-none",
                  isTransparent ? "placeholder:text-charcoal" : "placeholder:text-muted",
                )}
              />
            </form>

            <Link
              href={`/${locale}/track`}
              className={cn(
                "hidden h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors duration-150 md:inline-flex",
                isTransparent
                  ? "text-ink hover:bg-ink/[0.06]"
                  : pathname === `/${locale}/track`
                    ? "bg-stage text-ink"
                    : "text-muted hover:bg-stage hover:text-ink",
              )}
            >
              <PackageSearch aria-hidden="true" className="size-3.5 shrink-0" />
              <span>{dictionary.nav.track}</span>
            </Link>

            {/* Full navigation ensures clean <html> dir/lang switch across [locale] root layouts */}
            <a
              href={switchedPath}
              hrefLang={otherLocale}
              className={cn(
                "inline-flex h-9 items-center rounded-full px-2.5 text-xs font-medium transition-colors duration-150",
                isTransparent
                  ? "text-ink hover:bg-ink/[0.06]"
                  : "text-muted hover:bg-stage hover:text-ink",
              )}
              aria-label={dictionary.common.language}
            >
              <span className="sm:hidden">{otherLocale === "ar" ? "AR" : "TR"}</span>
              <span className="hidden sm:inline">
                {otherLocale === "ar" ? "العربية" : "Türkçe"}
              </span>
            </a>

            <Link
              href={accountHref}
              prefetch={false}
              className={cn(
                "hidden h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors duration-150 sm:inline-flex",
                isTransparent ? "text-ink hover:bg-ink/[0.06]" : "text-ink hover:bg-stage",
              )}
            >
              <UserRound aria-hidden="true" className="size-4 shrink-0" />
              <span className="max-w-24 truncate">{accountLabel}</span>
            </Link>

            {user?.role === "admin" ? (
              <Link
                href={`/${locale}/admin`}
                prefetch={false}
                className={cn(
                  "hidden h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors duration-150 md:inline-flex",
                  isTransparent
                    ? "bg-canvas/75 text-ink hover:bg-canvas"
                    : "bg-stage text-ink hover:bg-hairline-soft",
                )}
              >
                <ShieldCheck aria-hidden="true" className="size-3.5 shrink-0" />
                <span>{dictionary.nav.admin}</span>
              </Link>
            ) : null}

            <button
              type="button"
              data-cart-trigger
              onClick={openCart}
              className={cn(
                "press-tactile relative grid size-10 place-items-center rounded-full text-ink",
                isTransparent ? "hover:bg-ink/[0.06]" : "hover:bg-stage",
              )}
              aria-label={`${dictionary.cart.open} (${hydrated ? cartCount : 0})`}
            >
              <ShoppingBag aria-hidden="true" className="size-5" />
              {hydrated && cartCount > 0 ? (
                <span
                  data-cart-badge
                  className={cn(
                    "absolute -end-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[10px] font-bold leading-none text-white tabular",
                    badgePop && "animate-badge-land",
                  )}
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className={cn(
                "grid size-10 place-items-center rounded-full text-ink transition-colors duration-150 lg:hidden",
                isTransparent ? "hover:bg-ink/[0.06]" : "hover:bg-stage",
              )}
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
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/40"
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
          />
          <div
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={dictionary.nav.menu}
            className="fixed inset-y-0 end-0 flex w-full max-w-sm flex-col overflow-y-auto rounded-none border-s border-line bg-canvas p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="font-latin text-base font-bold text-ink">
                {dictionary.brand.latin}
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={dictionary.common.close}
                className="grid size-10 place-items-center rounded-full text-ink transition-colors duration-150 hover:bg-stage"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="mt-5 flex h-11 items-center rounded-[24px] bg-stage px-4 focus-within:ring-2 focus-within:ring-ink"
            >
              <Search aria-hidden="true" className="size-4 shrink-0 text-ink" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={dictionary.nav.searchPlaceholder}
                aria-label={dictionary.nav.search}
                className="ms-2.5 w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
            </form>

            <nav aria-label={dictionary.nav.menu} className="mt-6">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block border-b border-hairline-soft py-4 text-lg font-medium text-ink transition-colors duration-150 hover:text-charcoal"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-6 space-y-3 text-sm font-medium text-ink">
              <Link
                href={`/${locale}/track`}
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 hover:text-charcoal"
              >
                {dictionary.nav.track}
              </Link>
              <Link
                href={accountHref}
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 hover:text-charcoal"
              >
                {user ? dictionary.nav.account : dictionary.nav.login}
              </Link>
              {user?.role === "admin" ? (
                <Link
                  href={`/${locale}/admin`}
                  onClick={() => setMenuOpen(false)}
                  className="block py-1.5 hover:text-charcoal"
                >
                  {dictionary.nav.admin}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
