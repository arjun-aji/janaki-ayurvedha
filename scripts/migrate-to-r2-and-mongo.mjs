import fs from 'node:fs/promises';
import path from 'node:path';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { MongoClient } from 'mongodb';

const PUBLIC_DIR = path.join(process.cwd(), 'public');
const PRODUCTS_IMG_DIR = path.join(PUBLIC_DIR, 'assets', 'products');
const ROOT_ASSETS_DIR = path.join(PUBLIC_DIR, 'assets');

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif'
};

function requireEnv(name) {
  const val = process.env[name]?.trim();
  if (!val) throw new Error(`Missing required environment variable: ${name}`);
  return val;
}

async function uploadDirectory(s3, bucket, publicUrl, localDir, r2Prefix, urlMap) {
  const entries = await fs.readdir(localDir, { withFileTypes: true });
  let uploaded = 0;

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    const contentType = MIME_BY_EXT[ext];
    if (!contentType) continue;

    const fullPath = path.join(localDir, entry.name);
    const buffer = await fs.readFile(fullPath);
    const key = `${r2Prefix}/${entry.name}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType
      })
    );

    const localRelPath = `/${path.relative(PUBLIC_DIR, fullPath).replace(/\\/g, '/')}`;
    urlMap.set(localRelPath, `${publicUrl}/${key}`);
    uploaded += 1;
  }

  return uploaded;
}

async function main() {
  const mongoUri = requireEnv('MONGODB_URI');
  const dbName = process.env.MONGODB_DB_NAME?.trim() || 'janaki_ayurvedha_store';
  const endpoint = requireEnv('R2_ENDPOINT');
  const accessKeyId = requireEnv('R2_ACCESS_KEY_ID');
  const secretAccessKey = requireEnv('R2_SECRET_ACCESS_KEY');
  const bucket = requireEnv('R2_BUCKET_NAME');
  const publicUrl = requireEnv('R2_PUBLIC_URL').replace(/\/$/, '');

  const s3 = new S3Client({
    region: 'auto',
    endpoint,
    credentials: { accessKeyId, secretAccessKey }
  });

  const urlMap = new Map();

  console.log(`Uploading product images to R2 bucket "${bucket}"...`);
  const prodCount = await uploadDirectory(
    s3,
    bucket,
    publicUrl,
    PRODUCTS_IMG_DIR,
    'products',
    urlMap
  );
  console.log(`Uploaded ${prodCount} product images.`);

  console.log(`Uploading shared site assets to R2 bucket "${bucket}"...`);
  const siteCount = await uploadDirectory(
    s3,
    bucket,
    publicUrl,
    ROOT_ASSETS_DIR,
    'site',
    urlMap
  );
  console.log(`Uploaded ${siteCount} shared site assets.`);

  const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();
  const db = client.db(dbName);

  const productsCol = db.collection('products');
  const products = await productsCol.find({}).toArray();
  let updatedProducts = 0;

  for (const product of products) {
    const nextImage = urlMap.get(product.image) || product.image;
    const nextGallery = Array.isArray(product.gallery)
      ? product.gallery.map((g) => urlMap.get(g) || g)
      : [nextImage];

    if (
      nextImage !== product.image ||
      JSON.stringify(nextGallery) !== JSON.stringify(product.gallery)
    ) {
      await productsCol.updateOne(
        { _id: product._id },
        {
          $set: {
            image: nextImage,
            gallery: nextGallery,
            updatedAt: new Date().toISOString()
          }
        }
      );
      updatedProducts += 1;
    }
  }

  const blogsCol = db.collection('blogs');
  const blogs = await blogsCol.find({}).toArray();
  let updatedBlogs = 0;

  for (const blog of blogs) {
    const nextFeatured = urlMap.get(blog.featuredImage) || blog.featuredImage;
    if (nextFeatured !== blog.featuredImage) {
      await blogsCol.updateOne(
        { _id: blog._id },
        {
          $set: {
            featuredImage: nextFeatured,
            updatedAt: new Date().toISOString()
          }
        }
      );
      updatedBlogs += 1;
    }
  }

  const settingsCol = db.collection('site_settings');
  const settingsDoc = await settingsCol.findOne({ id: 'default' });
  let updatedSettings = 0;
  if (settingsDoc && settingsDoc.storeImage && urlMap.has(settingsDoc.storeImage)) {
    await settingsCol.updateOne(
      { _id: settingsDoc._id },
      {
        $set: {
          storeImage: urlMap.get(settingsDoc.storeImage),
          updatedAt: new Date().toISOString()
        }
      }
    );
    updatedSettings = 1;
  }

  await client.close();
  console.log(
    `Migration complete: ${urlMap.size} images in R2, ${updatedProducts} products, ${updatedBlogs} blogs & ${updatedSettings} site_settings updated in MongoDB (${dbName}).`
  );
}

main().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
