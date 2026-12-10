"use client";

import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="m-0 grid min-h-screen place-items-center bg-canvas p-6 text-ink">
        <main className="max-w-xl">
          <p className="m-0 font-mono text-[11px] tracking-[0.2em] text-accent">
            CAMPO LIGA · 500
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight">
            حدث خطأ غير متوقع
          </h1>
          <p className="mt-3 leading-8 text-muted">
            Bir hata oluştu. حدّث الصفحة للمحاولة مرة أخرى.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 h-11 cursor-pointer rounded-full border-0 bg-accent px-6 text-sm font-bold text-white"
          >
            إعادة المحاولة / Tekrar dene
          </button>
          {error.digest ? (
            <p
              style={{
                marginTop: 24,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                letterSpacing: "0.16em",
                color: "#5B616E",
              }}
            >
              DIGEST · {error.digest}
            </p>
          ) : null}
        </main>
      </body>
    </html>
  );
}
