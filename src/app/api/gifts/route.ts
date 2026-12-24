import { createGift } from "@/lib/server/gifts";
import { getStorage } from "@/lib/server/storage";
import { MAX_PHOTO_BYTES, MAX_SONG_BYTES, readSharedGift } from "@/lib/shared-gift";

const fail = (status: number, error: string) => Response.json({ error }, { status });

async function readFile(value: FormDataEntryValue | null, maxBytes: number) {
  if (!(value instanceof File) || value.size === 0 || value.size > maxBytes) return null;
  return Buffer.from(await value.arrayBuffer());
}

const isJpeg = (b: Buffer) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
const isMp3 = (b: Buffer) => b[0] === 0xff && (b[1] & 0xe0) === 0xe0;

function isSameSite(request: Request) {
  const origin = request.headers.get("origin");
  return !!origin && URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}

export async function POST(request: Request) {
  if (!isSameSite(request)) return fail(403, "Links can only be made on this site.");
  if (!getStorage()) return fail(503, "Gift links are not switched on for this site yet.");
  const size = Number(request.headers.get("content-length"));
  if (!size || size > MAX_PHOTO_BYTES + MAX_SONG_BYTES + 100_000)
    return fail(413, "That gift is too large.");

  let form: FormData;
  let data: unknown;
  try {
    form = await request.formData();
    data = JSON.parse(String(form.get("gift")));
  } catch {
    return fail(400, "That gift could not be read.");
  }

  const gift = readSharedGift(data);
  const photo = await readFile(form.get("photo"), MAX_PHOTO_BYTES);
  if (!gift || !photo || !isJpeg(photo)) return fail(400, "That gift could not be read.");
  let song: Buffer | null = null;
  if (gift.music.kind === "song") {
    song = await readFile(form.get("song"), MAX_SONG_BYTES);
    if (!song || !isMp3(song)) return fail(400, "That song could not be read.");
  }

  try {
    return Response.json(await createGift(gift, photo, song), { status: 201 });
  } catch (error) {
    console.error("Saving a gift failed", error);
    return fail(500, "The link could not be made. Try again.");
  }
}
