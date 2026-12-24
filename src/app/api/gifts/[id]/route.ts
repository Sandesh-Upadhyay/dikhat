import { deleteGift, getGift } from "@/lib/server/gifts";

const noStore = { "Cache-Control": "no-store" };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const gift = await getGift((await params).id);
  if (!gift) return Response.json({ error: "Not found" }, { status: 404, headers: noStore });
  return Response.json(gift, { headers: noStore });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = request.headers.get("x-delete-token") ?? "";
  const deleted = await deleteGift((await params).id, token);
  return new Response(null, { status: deleted ? 204 : 404 });
}
