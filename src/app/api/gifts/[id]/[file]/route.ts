import { getGiftFile, GIFT_FILES, type GiftFile } from "@/lib/server/gifts";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; file: string }> },
) {
  const { id, file } = await params;
  const data = Object.hasOwn(GIFT_FILES, file) ? await getGiftFile(id, file as GiftFile) : null;
  if (!data) return new Response(null, { status: 404 });
  return new Response(data, {
    headers: {
      "Content-Type": GIFT_FILES[file as GiftFile],
      "Cache-Control": "private, max-age=600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
