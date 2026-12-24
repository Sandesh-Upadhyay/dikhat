import { FriendlyError } from "./friendly-error";
import type { CreatedLink, SharedGift } from "./shared-gift";

export interface GiftLink extends CreatedLink {
  url: string;
}

export async function createGiftLink(
  gift: SharedGift,
  photo: Blob,
  song: Blob | null,
): Promise<GiftLink> {
  const form = new FormData();
  form.set("gift", JSON.stringify(gift));
  form.set("photo", photo, "photo.jpg");
  if (song) form.set("song", song, "song.mp3");
  const res = await fetch("/api/gifts", { method: "POST", body: form });
  const body = (await res.json().catch(() => ({}))) as Partial<CreatedLink> & { error?: string };
  if (!res.ok || !body.id || !body.deleteToken)
    throw new FriendlyError(body.error ?? "The link could not be made. Try again.");
  return { id: body.id, deleteToken: body.deleteToken, url: `${location.origin}/g/${body.id}` };
}

export async function deleteGiftLink({ id, deleteToken }: GiftLink) {
  const res = await fetch(`/api/gifts/${id}`, {
    method: "DELETE",
    headers: { "x-delete-token": deleteToken },
  });
  // Already gone is as good as deleted.
  if (!res.ok && res.status !== 404) throw new Error("Delete failed");
}
