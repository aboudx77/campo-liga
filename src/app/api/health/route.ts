export function GET() {
  return Response.json({
    status: "ok",
    service: "campo-liga",
    mode: process.env.NEXT_PUBLIC_DATA_ADAPTER ?? "showcase",
    timestamp: new Date().toISOString(),
  });
}
