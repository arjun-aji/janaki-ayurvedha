import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ENDPOINT &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME &&
      process.env.R2_PUBLIC_URL
  );
}

function createR2Client(): S3Client {
  return new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || ''
    }
  });
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, '-')
    .replace(/-+/g, '-');
}

export async function uploadImageToR2(
  buffer: Buffer,
  originalName: string,
  contentType: string,
  folder: 'products' | 'blogs' = 'products'
): Promise<{ url: string; key: string }> {
  if (!isR2Configured()) {
    throw new Error('Cloudflare R2 environment variables are incomplete.');
  }

  const bucket = process.env.R2_BUCKET_NAME!;
  const publicBase = process.env.R2_PUBLIC_URL!.replace(/\/$/, '');
  const cleanName = sanitizeFilename(originalName || 'image.jpg');
  const key = `${folder}/${Date.now()}-${cleanName}`;

  const client = createR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType
    })
  );

  return {
    key,
    url: `${publicBase}/${key}`
  };
}
