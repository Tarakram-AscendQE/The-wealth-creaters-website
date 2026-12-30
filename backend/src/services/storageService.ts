/**
 * Where uploaded pictures go: S3-compatible storage when it is set up, and the database otherwise. Never the server's
 * own disk, which the host empties on every deploy.
 */
import type { Db } from "../config/database.ts";
import type { StorageSettings } from "../config/index.ts";
import { authorizationHeader, sha256Hex } from "./awsSignature.ts";
import { insertImage, UPLOADS_PATH } from "./imageStore.ts";

export interface NewImage {
  readonly name: string;
  readonly contentType: string;
  readonly data: Buffer;
}

async function putObject(storage: StorageSettings, key: string, { contentType, data }: NewImage): Promise<void> {
  // The bucket in the path, rather than in the host name, works for both R2 and S3.
  const url = new URL(`${storage.endpoint}/${storage.bucket}/${key}`);
  const time = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
  const payloadHash = sha256Hex(data);
  const headers = {
    "cache-control": "public, max-age=31536000, immutable",
    "content-type": contentType,
    host: url.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": time,
  };
  const authorization = authorizationHeader({
    method: "PUT",
    path: url.pathname,
    headers,
    payloadHash,
    region: storage.region,
    accessKeyId: storage.accessKeyId,
    secretAccessKey: storage.secretAccessKey,
    time,
  });
  const response = await fetch(url, {
    method: "PUT",
    headers: { ...headers, authorization },
    body: new Uint8Array(data),
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) {
    throw new Error(`The picture storage answered ${response.status}: ${(await response.text()).slice(0, 500)}`);
  }
}

/** Keeps a picture and returns its address for the essay. */
export async function saveImage(db: Db, storage: StorageSettings | null, image: NewImage): Promise<string> {
  if (storage) {
    const key = `blogs/${image.name}`;
    await putObject(storage, key, image);
    return `${storage.publicUrl}/${key}`;
  }
  await insertImage(db, image.name, image.contentType, image.data);
  return `${UPLOADS_PATH}/${image.name}`;
}
