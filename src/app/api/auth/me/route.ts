import { getCurrentUser } from "@/lib/services/local/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  return Response.json({ user }, { headers: { "cache-control": "no-store" } });
}
