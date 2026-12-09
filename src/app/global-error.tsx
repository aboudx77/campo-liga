"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#F7F6F2",
          color: "#111318",
          fontFamily: "'IBM Plex Sans Arabic', 'Segoe UI', system-ui, sans-serif",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: 560 }}>
          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              letterSpacing: "0.2em",
              color: "#B9231B",
              margin: 0,
            }}
          >
            CAMPO LIGA · 500
          </p>
          <h1 style={{ fontSize: 36, lineHeight: 1.15, margin: "16px 0 0" }}>
            حدث خطأ غير متوقع
          </h1>
          <p style={{ color: "#5B616E", lineHeight: 1.9, marginTop: 12 }}>
            Bir hata oluştu. حدّث الصفحة للمحاولة مرة أخرى.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              height: 44,
              padding: "0 24px",
              borderRadius: 999,
              border: 0,
              background: "#B9231B",
              color: "#fff",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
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
