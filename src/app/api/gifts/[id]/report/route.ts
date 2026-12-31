import { reportGift } from "@/lib/server/gifts";
import { allow, isSameSite } from "@/lib/server/request";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameSite(request)) return new Response(null, { status: 403 });
  if (!allow(request, "report", 5, 600_000)) return new Response(null, { status: 429 });
  const reported = await reportGift((await params).id);
  return new Response(null, { status: reported ? 204 : 404 });
}
