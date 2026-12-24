import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, put } from "@vercel/blob";
import { LINK_DAYS } from "../shared-gift";

/** Private file storage: Vercel Blob when it is connected, a local folder otherwise. */
interface Storage {
  write(key: string, data: Buffer, contentType: string): Promise<void>;
  read(key: string): Promise<Uint8Array<ArrayBuffer> | null>;
  remove(keys: string[]): Promise<void>;
}

const blobStorage: Storage = {
  async write(key, data, contentType) {
    await put(key, data, { access: "private", contentType, ttlDays: LINK_DAYS });
  },
  async read(key) {
    const found = await get(key, { access: "private", useCache: false });
    if (found?.statusCode !== 200) return null;
    return new Uint8Array(await new Response(found.stream).arrayBuffer());
  },
  async remove(keys) {
    await del(keys);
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
  },
};

/** Null when deployed to Vercel without a Blob store, where local files would be lost. */
export function getStorage(): Storage | null {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return blobStorage;
  return process.env.VERCEL ? null : localStorage;
}
