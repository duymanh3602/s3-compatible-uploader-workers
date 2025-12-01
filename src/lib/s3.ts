import { AwsClient } from "aws4fetch";

export type MinioEnv = {
  MINIO_ENDPOINT: string;
  MINIO_REGION?: string;
  MINIO_ACCESS_KEY: string;
  MINIO_SECRET_KEY: string;
  MINIO_BUCKET: string;
};

function buildAwsClient(env: MinioEnv) {
  const region = env.MINIO_REGION || "us-east-1";
  return new AwsClient({
    accessKeyId: env.MINIO_ACCESS_KEY,
    secretAccessKey: env.MINIO_SECRET_KEY,
    service: "s3",
    region,
  });
}

function urlFor(env: MinioEnv, key: string, query?: string) {
  const base = env.MINIO_ENDPOINT.replace(/\/$/, "");
  const safeKey = key.replace(/^\/+/, "");
  const u = `${base}/${env.MINIO_BUCKET}/${safeKey}`;
  return query ? `${u}?${query}` : u;
}

export async function s3Get(env: MinioEnv, key: string) {
  const aws = buildAwsClient(env);
  const res = await aws.fetch(urlFor(env, key), { method: "GET" });
  if (!res.ok) return res;
  return res;
}

export async function s3Put(env: MinioEnv, key: string, body: BodyInit, contentType?: string) {
  const aws = buildAwsClient(env);
  const headers: Record<string, string> = {};
  if (contentType) headers["content-type"] = contentType;
  const res = await aws.fetch(urlFor(env, key), { method: "PUT", body, headers });
  return res;
}

export async function s3Delete(env: MinioEnv, key: string) {
  const aws = buildAwsClient(env);
  const res = await aws.fetch(urlFor(env, key), { method: "DELETE" });
  return res;
}

export async function s3CreateMultipart(env: MinioEnv, key: string): Promise<{ uploadId: string } | Response> {
  const aws = buildAwsClient(env);
  const res = await aws.fetch(urlFor(env, key, "uploads"), { method: "POST" });
  if (!res.ok) return res;
  const xml = await res.text();
  const match = xml.match(/<UploadId>([^<]+)<\/UploadId>/);
  const uploadId = match?.[1] || "";
  return { uploadId };
}

export async function s3UploadPart(env: MinioEnv, key: string, uploadId: string, partNumber: number, body: BodyInit) {
  const aws = buildAwsClient(env);
  const q = `partNumber=${partNumber}&uploadId=${encodeURIComponent(uploadId)}`;
  const res = await aws.fetch(urlFor(env, key, q), { method: "PUT", body });
  return res;
}

export type CompletedPart = { PartNumber: number; ETag: string };

function buildCompleteXml(parts: CompletedPart[]) {
  const items = parts
    .sort((a, b) => a.PartNumber - b.PartNumber)
    .map((p) => `<Part><PartNumber>${p.PartNumber}</PartNumber><ETag>${p.ETag}</ETag></Part>`)
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<CompleteMultipartUpload>${items}</CompleteMultipartUpload>`;
}

export async function s3CompleteMultipart(env: MinioEnv, key: string, uploadId: string, parts: CompletedPart[]) {
  const aws = buildAwsClient(env);
  const body = buildCompleteXml(parts);
  const res = await aws.fetch(urlFor(env, key, `uploadId=${encodeURIComponent(uploadId)}`), {
    method: "POST",
    headers: { "content-type": "application/xml" },
    body,
  });
  return res;
}

export async function s3AbortMultipart(env: MinioEnv, key: string, uploadId: string) {
  const aws = buildAwsClient(env);
  const res = await aws.fetch(urlFor(env, key, `uploadId=${encodeURIComponent(uploadId)}`), { method: "DELETE" });
  return res;
}

export type S3ListedObject = {
  Key: string;
  Size?: number;
  ETag?: string;
  LastModified?: string;
};

export async function s3List(env: MinioEnv, continuationToken?: string) {
  const aws = buildAwsClient(env);
  const base = env.MINIO_ENDPOINT.replace(/\/$/, "");
  const url = new URL(`${base}/${env.MINIO_BUCKET}`);
  url.searchParams.set("list-type", "2");
  if (continuationToken) {
    url.searchParams.set("continuation-token", continuationToken);
  }

  const res = await aws.fetch(url.toString(), { method: "GET" });
  if (!res.ok) return { ok: false, status: res.status } as const;

  const xml = await res.text();
  const contentsMatches = xml.match(/<Contents>[\s\S]*?<\/Contents>/g) || [];
  const objects: S3ListedObject[] = contentsMatches.map((block) => {
    const get = (tag: string) => block.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`))?.[1] || undefined;
    const key = get("Key") || "";
    const sizeStr = get("Size");
    const size = sizeStr ? Number(sizeStr) : undefined;
    const etag = get("ETag");
    const lastModified = get("LastModified");
    return { Key: key, Size: size, ETag: etag, LastModified: lastModified };
  });

  const nextCursor = xml.match(/<NextContinuationToken>([^<]+)<\/NextContinuationToken>/)?.[1];

  return { ok: true, objects, cursor: nextCursor || undefined } as const;
}


