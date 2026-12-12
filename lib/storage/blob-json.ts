import { get, put } from "@vercel/blob";

export function isBlobStorageEnabled(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN?.trim() ||
      process.env.BLOB_STORE_ID?.trim()
  );
}

export async function readBlobJson<T>(pathname: string): Promise<T | null> {
  if (!isBlobStorageEnabled()) return null;
  try {
    const result = await get(pathname, {
      access: "private",
      useCache: false,
    });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return null;
    }
    const text = await new Response(result.stream).text();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function writeBlobJson<T>(pathname: string, data: T): Promise<boolean> {
  if (!isBlobStorageEnabled()) return false;
  try {
    await put(pathname, JSON.stringify(data), {
      access: "private",
      contentType: "application/json",
      allowOverwrite: true,
      addRandomSuffix: false,
    });
    return true;
  } catch {
    return false;
  }
}
