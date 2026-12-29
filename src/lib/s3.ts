import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const endpoint = process.env.S3_ENDPOINT || "https://s3-id-jkt-1.kilatstorage.id";
const region = process.env.S3_REGION || "id-jkt-1";
const bucket = process.env.S3_BUCKET || "keriva";
const accessKeyId = process.env.S3_ACCESS_KEY_ID || "";
const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY || "";

export const s3Bucket = bucket;

export const s3Client = new S3Client({
  region,
  endpoint,
  forcePathStyle: true,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

/**
 * Mengunggah buffer/file ke bucket S3 KilatStorage.
 */
export async function uploadToS3(params: {
  key: string;
  body: Buffer | Uint8Array | string;
  contentType: string;
  acl?: "private" | "public-read";
}) {
  await s3Client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
      ...(params.acl ? { ACL: params.acl } : {}),
    })
  );

  return {
    key: params.key,
    bucket,
    url: getS3ObjectUrl(params.key),
  };
}

/**
 * Menghasilkan URL presigned sementara untuk mengunduh/melihat objek privat di S3.
 */
export async function getS3SignedUrl(key: string, expiresInSeconds = 3600) {
  return getSignedUrl(
    s3Client,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn: expiresInSeconds }
  );
}

/**
 * Menghapus objek dari bucket S3.
 */
export async function deleteFromS3(key: string) {
  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    })
  );
}

/**
 * URL langsung objek S3 (path-style KilatStorage).
 */
export function getS3ObjectUrl(key: string) {
  const cleanEndpoint = endpoint.replace(/\/+$/, "");
  const cleanKey = key.replace(/^\/+/, "");
  return `${cleanEndpoint}/${bucket}/${cleanKey}`;
}
