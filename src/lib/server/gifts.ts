import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { LINK_DAYS, readSharedGift, type CreatedLink, type SharedGift } from "../shared-gift";
import { getStorage } from "./storage";

export const GIFT_FILES = { photo: "image/jpeg", song: "audio/mpeg" } as const;
export type GiftFile = keyof typeof GIFT_FILES;

interface Stored extends SharedGift {
  expiresAt: number;
  deleteHash: string;
}

const isId = (id: string) => /^[A-Za-z0-9_-]{16}$/.test(id);
const key = (id: string, file: GiftFile | "gift") => `gifts/${id}/${file}`;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

function storage() {
  const found = getStorage();
  if (!found) throw new Error("Gift links need a Blob store");
  return found;
}

export async function createGift(
  gift: SharedGift,
  photo: Buffer,
  song: Buffer | null,
): Promise<CreatedLink> {
  const id = randomBytes(12).toString("base64url");
  const deleteToken = randomBytes(24).toString("base64url");
  const stored: Stored = {
    ...gift,
    expiresAt: Date.now() + LINK_DAYS * 86_400_000,
    deleteHash: hash(deleteToken),
  };
  const store = storage();
  await Promise.all([
    store.write(key(id, "photo"), photo, GIFT_FILES.photo),
    song && store.write(key(id, "song"), song, GIFT_FILES.song),
  ]);
  // Written last, so a link never points at a half-saved gift.
  await store.write(key(id, "gift"), Buffer.from(JSON.stringify(stored)), "application/json");
  return { id, deleteToken };
}

async function readStored(id: string): Promise<Stored | null> {
  if (!isId(id)) return null;
  const data = await storage().read(key(id, "gift"));
  if (!data) return null;
  const stored = JSON.parse(new TextDecoder().decode(data)) as Stored;
  if (stored.expiresAt > Date.now()) return stored;
  await removeFiles(id);
  return null;
}

const removeFiles = (id: string) =>
  storage().remove([key(id, "gift"), key(id, "photo"), key(id, "song")]);

export async function getGift(id: string): Promise<SharedGift | null> {
  return readSharedGift(await readStored(id));
}

export async function getGiftFile(id: string, file: GiftFile) {
  return (await readStored(id)) ? storage().read(key(id, file)) : null;
}

/** Leaves a note for the site's owner to review. False when the gift is gone. */
export async function reportGift(id: string): Promise<boolean> {
  if (!(await readStored(id))) return false;
  const report = JSON.stringify({ id, reportedAt: new Date().toISOString() });
  await storage().write(`reports/${id}`, Buffer.from(report), "application/json");
  console.warn(`Gift ${id} was reported`);
  return true;
}

/** False when the gift is gone or the token is wrong. */
export async function deleteGift(id: string, token: string): Promise<boolean> {
  const stored = await readStored(id);
  if (!stored || !timingSafeEqual(Buffer.from(stored.deleteHash), Buffer.from(hash(token))))
    return false;
  await removeFiles(id);
  return true;
}
