/** AWS Signature Version 4, which S3-compatible storage asks for. */
import { createHash, createHmac } from "node:crypto";

export function sha256Hex(data: string | Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

export interface SignedRequest {
  readonly method: string;
  readonly path: string;
  /** Names in small letters; `host` and `x-amz-date` must be among them. All of them are signed. */
  readonly headers: Readonly<Record<string, string>>;
  readonly payloadHash: string;
  readonly region: string;
  readonly accessKeyId: string;
  readonly secretAccessKey: string;
  /** YYYYMMDDTHHMMSSZ */
  readonly time: string;
}

/** The Authorization header of a request without a query. */
export function authorizationHeader(request: SignedRequest): string {
  const headers = Object.entries(request.headers).sort(([a], [b]) => (a < b ? -1 : 1));
  const signedHeaders = headers.map(([name]) => name).join(";");
  const canonicalRequest = [
    request.method,
    request.path,
    "",
    ...headers.map(([name, value]) => `${name}:${value.trim()}`),
    "",
    signedHeaders,
    request.payloadHash,
  ].join("\n");

  const day = request.time.slice(0, 8);
  const scope = `${day}/${request.region}/s3/aws4_request`;
  const toSign = ["AWS4-HMAC-SHA256", request.time, scope, sha256Hex(canonicalRequest)].join("\n");
  const key = [day, request.region, "s3", "aws4_request"].reduce<Buffer>(
    (previous, part) => createHmac("sha256", previous).update(part).digest(),
    Buffer.from(`AWS4${request.secretAccessKey}`),
  );
  const signature = createHmac("sha256", key).update(toSign).digest("hex");
  return `AWS4-HMAC-SHA256 Credential=${request.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
}
