import "server-only";
import { mkdir, readFile, rm, rmdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, put } from "@vercel/blob";
import { LINK_DAYS } from "../shared-gift";

/** Private file storage: Vercel Blob when it is connected, a local folder otherwise. */
interface Storage {
  write(key: string, data: Buffer, contentType: string): Promise<void>;
  read(key: string): Promise<Uint8Array<ArrayBuffer> | null>;
  remove(keys: string[]): Promise<void>;
}

// Vercel names these after the prefix chosen when the store was connected.
const storeId = process.env.BLOB_STORE_ID || process.env.DILKHAT_GIFTS_STORE_ID;

const blobStorage: Storage = {
  async write(key, data, contentType) {
    await put(key, data, { access: "private", contentType, ttlDays: LINK_DAYS, storeId });
  },
  async read(key) {
    const found = await get(key, { access: "private", useCache: false, storeId });
    if (found?.statusCode !== 200) return null;
    return new Uint8Array(await new Response(found.stream).arrayBuffer());
  },
  async remove(keys) {
    await del(keys, { storeId });
  },
};

const localPath = (key: string) => path.join(process.cwd(), ".data", ...key.split("/"));

const localStorage: Storage = {
  async write(key, data) {
    await mkdir(path.dirname(localPath(key)), { recursive: true });
    await writeFile(localPath(key), data);
  },
  async read(key) {
    try {
      return new Uint8Array(await readFile(localPath(key)));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  },
  async remove(keys) {
    await Promise.all(keys.map((key) => rm(localPath(key), { force: true })));
    // Tidy away the folder once it is empty.
    for (const folder of new Set(keys.map((key) => path.dirname(localPath(key)))))
      await rmdir(folder).catch(() => {});
  },
};

/** Null when deployed to Vercel without a Blob store, where local files would be lost. */
export function getStorage(): Storage | null {
  if (storeId || process.env.BLOB_READ_WRITE_TOKEN) return blobStorage;
  return process.env.VERCEL ? null : localStorage;
}
