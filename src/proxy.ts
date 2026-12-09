import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n/config";

const SESSION_COOKIE = "cl_session";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const segments = pathname.split("/");
  const maybeLocale = segments[1] ?? "";

  if (!isLocale(maybeLocale)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  const section = segments[2] ?? "";
  const isProtected = section === "admin" || section === "account";
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (isProtected && !hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = `/${maybeLocale}/auth/login`;
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
