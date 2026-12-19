import { promises as fs } from 'fs';
import path from 'path';
import { Db } from 'mongodb';
import { BLOGS } from '@/data/blogs';
import { POLICIES } from '@/data/policies';
import { PRODUCTS } from '@/data/products';
import { getMongoDb, isMongoConfigured } from '@/lib/mongodb';
import { MONGODB_COLLECTIONS } from '@/models/mongodb-schemas';
import { BlogArticle, PolicyDocument, PolicyType, Product } from '@/types/store';

interface CmsDatabase {
  products: Product[];
  blogs: BlogArticle[];
  policies: PolicyDocument[];
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'cms-store.json');

let memoryStore: CmsDatabase | null = null;
let mongoSeededPromise: Promise<void> | null = null;

function createSeedDatabase(): CmsDatabase {
  return {
    products: JSON.parse(JSON.stringify(PRODUCTS)) as Product[],
    blogs: JSON.parse(JSON.stringify(BLOGS)) as BlogArticle[],
    policies: JSON.parse(JSON.stringify(POLICIES)) as PolicyDocument[]
  };
}

function stripMongoId<T extends Record<string, unknown>>(doc: T): Omit<T, '_id'> {
  const { _id, ...rest } = doc;
  void _id;
  return rest;
}

async function ensureMongoSeeded(db: Db): Promise<void> {
  if (mongoSeededPromise) return mongoSeededPromise;

  mongoSeededPromise = (async () => {
    const productsCol = db.collection(MONGODB_COLLECTIONS.PRODUCTS);
    const blogsCol = db.collection(MONGODB_COLLECTIONS.BLOGS);
    const policiesCol = db.collection(MONGODB_COLLECTIONS.POLICIES);

    const [pCount, bCount, polCount] = await Promise.all([
      productsCol.countDocuments(),
      blogsCol.countDocuments(),
      policiesCol.countDocuments()
    ]);

    const seed = createSeedDatabase();

    if (pCount === 0 && seed.products.length > 0) {
      await productsCol.insertMany(seed.products);
    }
    if (bCount === 0 && seed.blogs.length > 0) {
      await blogsCol.insertMany(seed.blogs);
    }
    if (polCount === 0 && seed.policies.length > 0) {
      await policiesCol.insertMany(seed.policies);
    }

    // Ensure unique lookup indexes (best-effort)
    await Promise.allSettled([
      productsCol.createIndex({ slug: 1 }, { unique: true }),
      productsCol.createIndex({ id: 1 }, { unique: true }),
      blogsCol.createIndex({ slug: 1 }, { unique: true }),
      blogsCol.createIndex({ id: 1 }, { unique: true }),
      policiesCol.createIndex({ type: 1 }, { unique: true })
    ]);
  })().catch((err) => {
    mongoSeededPromise = null;
    throw err;
  });

  return mongoSeededPromise;
}

async function getReadyMongoDb(): Promise<Db | null> {
  if (!isMongoConfigured()) return null;
  try {
    const db = await getMongoDb();
    if (!db) return null;
    await ensureMongoSeeded(db);
    return db;
  } catch {
    return null;
  }
}

async function readLocalDb(): Promise<CmsDatabase> {
  try {
    const raw = await fs.readFile(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as CmsDatabase;
    if (parsed.products && parsed.blogs && parsed.policies) {
      memoryStore = parsed;
      return parsed;
    }
  } catch {
    // Initialize from seed if missing
  }

  if (memoryStore) return memoryStore;

  const seeded = createSeedDatabase();
  memoryStore = seeded;
  await writeLocalDb(seeded);
  return seeded;
}

async function writeLocalDb(db: CmsDatabase): Promise<void> {
  memoryStore = db;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch {
    // Fallback gracefully to in-memory store
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// ---------- Products ----------

export async function getAllProducts(includeNonActive = false): Promise<Product[]> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const filter = includeNonActive ? {} : { status: { $ne: 'draft' } };
    const docs = await mongoDb
      .collection(MONGODB_COLLECTIONS.PRODUCTS)
      .find(filter)
      .sort({ popularity: -1 })
      .toArray();
    return docs.map((d) => stripMongoId(d) as unknown as Product);
  }

  const db = await readLocalDb();
  if (includeNonActive) return db.products;
  return db.products.filter((p) => p.status !== 'draft');
}

export async function getProductBySlug(
  slug: string,
  includeDraft = false
): Promise<Product | undefined> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const filter = includeDraft ? { slug } : { slug, status: { $ne: 'draft' } };
    const doc = await mongoDb.collection(MONGODB_COLLECTIONS.PRODUCTS).findOne(filter);
    return doc ? (stripMongoId(doc) as unknown as Product) : undefined;
  }

  const db = await readLocalDb();
  return db.products.find((p) => p.slug === slug && (includeDraft || p.status !== 'draft'));
}

export async function getProductById(id: string): Promise<Product | undefined> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const doc = await mongoDb.collection(MONGODB_COLLECTIONS.PRODUCTS).findOne({ id });
    return doc ? (stripMongoId(doc) as unknown as Product) : undefined;
  }

  const db = await readLocalDb();
  return db.products.find((p) => p.id === id);
}

export async function createProduct(input: Omit<Product, 'id'>): Promise<Product> {
  const mongoDb = await getReadyMongoDb();
  const baseSlug = slugify(input.slug || input.name) || `product-${Date.now()}`;
  const effectivePrice =
    input.salePrice && input.salePrice > 0 ? input.salePrice : input.regularPrice;
  const now = new Date().toISOString();

  if (mongoDb) {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.PRODUCTS);
    const exists = await col.findOne({ slug: baseSlug });
    const uniqueSlug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created: Product = {
      ...input,
      id: `prod-${Date.now()}`,
      slug: uniqueSlug,
      price: effectivePrice,
      gallery: input.gallery?.length ? input.gallery : [input.image],
      variants: input.variants?.length
        ? input.variants
        : [
            {
              id: `var-${Date.now()}`,
              label: input.weightQuantity || 'Standard Pack',
              price: effectivePrice,
              regularPrice: input.regularPrice
            }
          ],
      createdAt: now,
      updatedAt: now
    };
    await col.insertOne({ ...created });
    return created;
  }

  const db = await readLocalDb();
  const uniqueSlug = db.products.some((p) => p.slug === baseSlug)
    ? `${baseSlug}-${Date.now().toString().slice(-4)}`
    : baseSlug;

  const created: Product = {
    ...input,
    id: `prod-${Date.now()}`,
    slug: uniqueSlug,
    price: effectivePrice,
    gallery: input.gallery?.length ? input.gallery : [input.image],
    variants: input.variants?.length
      ? input.variants
      : [
          {
            id: `var-${Date.now()}`,
            label: input.weightQuantity || 'Standard Pack',
            price: effectivePrice,
            regularPrice: input.regularPrice
          }
        ],
    createdAt: now,
    updatedAt: now
  };

  db.products.unshift(created);
  await writeLocalDb(db);
  return created;
}

export async function updateProduct(id: string, patch: Partial<Product>): Promise<Product | null> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.PRODUCTS);
    const currentDoc = await col.findOne({ id });
    if (!currentDoc) return null;

    const current = stripMongoId(currentDoc) as unknown as Product;
    const nextRegular = patch.regularPrice ?? current.regularPrice;
    const nextSale = patch.salePrice !== undefined ? patch.salePrice : current.salePrice;
    const effectivePrice = nextSale && nextSale > 0 ? nextSale : nextRegular;

    const updated: Product = {
      ...current,
      ...patch,
      id: current.id,
      slug: patch.slug ? slugify(patch.slug) : current.slug,
      regularPrice: nextRegular,
      salePrice: nextSale,
      price: effectivePrice,
      updatedAt: new Date().toISOString()
    };
    await col.replaceOne({ id }, updated);
    return updated;
  }

  const db = await readLocalDb();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const current = db.products[idx];
  const nextRegular = patch.regularPrice ?? current.regularPrice;
  const nextSale = patch.salePrice !== undefined ? patch.salePrice : current.salePrice;
  const effectivePrice = nextSale && nextSale > 0 ? nextSale : nextRegular;

  const updated: Product = {
    ...current,
    ...patch,
    id: current.id,
    slug: patch.slug ? slugify(patch.slug) : current.slug,
    regularPrice: nextRegular,
    salePrice: nextSale,
    price: effectivePrice,
    updatedAt: new Date().toISOString()
  };

  db.products[idx] = updated;
  await writeLocalDb(db);
  return updated;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const res = await mongoDb.collection(MONGODB_COLLECTIONS.PRODUCTS).deleteOne({ id });
    return res.deletedCount > 0;
  }

  const db = await readLocalDb();
  const nextProducts = db.products.filter((p) => p.id !== id);
  if (nextProducts.length === db.products.length) return false;
  db.products = nextProducts;
  await writeLocalDb(db);
  return true;
}

// ---------- Blogs ----------

export async function getAllBlogs(includeDrafts = false): Promise<BlogArticle[]> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const filter = includeDrafts ? {} : { status: 'published' };
    const docs = await mongoDb
      .collection(MONGODB_COLLECTIONS.BLOGS)
      .find(filter)
      .sort({ publishedDate: -1 })
      .toArray();
    return docs.map((d) => stripMongoId(d) as unknown as BlogArticle);
  }

  const db = await readLocalDb();
  const list = includeDrafts ? db.blogs : db.blogs.filter((b) => b.status === 'published');
  return [...list].sort(
    (a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
  );
}

export async function getBlogBySlug(
  slug: string,
  includeDrafts = false
): Promise<BlogArticle | undefined> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const filter = includeDrafts ? { slug } : { slug, status: 'published' };
    const doc = await mongoDb.collection(MONGODB_COLLECTIONS.BLOGS).findOne(filter);
    return doc ? (stripMongoId(doc) as unknown as BlogArticle) : undefined;
  }

  const db = await readLocalDb();
  return db.blogs.find((b) => b.slug === slug && (includeDrafts || b.status === 'published'));
}

export async function getBlogById(id: string): Promise<BlogArticle | undefined> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const doc = await mongoDb.collection(MONGODB_COLLECTIONS.BLOGS).findOne({ id });
    return doc ? (stripMongoId(doc) as unknown as BlogArticle) : undefined;
  }

  const db = await readLocalDb();
  return db.blogs.find((b) => b.id === id);
}

export async function createBlog(
  input: Omit<BlogArticle, 'id' | 'createdAt' | 'updatedAt'>
): Promise<BlogArticle> {
  const mongoDb = await getReadyMongoDb();
  const baseSlug = slugify(input.slug || input.title) || `article-${Date.now()}`;
  const now = new Date().toISOString();

  if (mongoDb) {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.BLOGS);
    const exists = await col.findOne({ slug: baseSlug });
    const uniqueSlug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created: BlogArticle = {
      ...input,
      id: `blog-${Date.now()}`,
      slug: uniqueSlug,
      createdAt: now,
      updatedAt: now
    };
    await col.insertOne({ ...created });
    return created;
  }

  const db = await readLocalDb();
  const uniqueSlug = db.blogs.some((b) => b.slug === baseSlug)
    ? `${baseSlug}-${Date.now().toString().slice(-4)}`
    : baseSlug;

  const created: BlogArticle = {
    ...input,
    id: `blog-${Date.now()}`,
    slug: uniqueSlug,
    createdAt: now,
    updatedAt: now
  };

  db.blogs.unshift(created);
  await writeLocalDb(db);
  return created;
}

export async function updateBlog(
  id: string,
  patch: Partial<BlogArticle>
): Promise<BlogArticle | null> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.BLOGS);
    const currentDoc = await col.findOne({ id });
    if (!currentDoc) return null;

    const current = stripMongoId(currentDoc) as unknown as BlogArticle;
    const updated: BlogArticle = {
      ...current,
      ...patch,
      id: current.id,
      slug: patch.slug ? slugify(patch.slug) : current.slug,
      updatedAt: new Date().toISOString()
    };
    await col.replaceOne({ id }, updated);
    return updated;
  }

  const db = await readLocalDb();
  const idx = db.blogs.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const current = db.blogs[idx];
  const updated: BlogArticle = {
    ...current,
    ...patch,
    id: current.id,
    slug: patch.slug ? slugify(patch.slug) : current.slug,
    updatedAt: new Date().toISOString()
  };

  db.blogs[idx] = updated;
  await writeLocalDb(db);
  return updated;
}

export async function deleteBlog(id: string): Promise<boolean> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const res = await mongoDb.collection(MONGODB_COLLECTIONS.BLOGS).deleteOne({ id });
    if (res.deletedCount > 0) {
      await mongoDb
        .collection(MONGODB_COLLECTIONS.PRODUCTS)
        .updateMany(
          { associatedBlogId: id },
          { $unset: { associatedBlogId: '' }, $set: { enableEducationalArticle: false } }
        );
      return true;
    }
    return false;
  }

  const db = await readLocalDb();
  const nextBlogs = db.blogs.filter((b) => b.id !== id);
  if (nextBlogs.length === db.blogs.length) return false;
  db.blogs = nextBlogs;
  db.products = db.products.map((p) =>
    p.associatedBlogId === id
      ? { ...p, associatedBlogId: undefined, enableEducationalArticle: false }
      : p
  );
  await writeLocalDb(db);
  return true;
}

// ---------- Policies ----------

export async function getAllPolicies(): Promise<PolicyDocument[]> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const docs = await mongoDb.collection(MONGODB_COLLECTIONS.POLICIES).find({}).toArray();
    return docs.map((d) => stripMongoId(d) as unknown as PolicyDocument);
  }

  const db = await readLocalDb();
  return db.policies;
}

export async function getPolicyByType(type: PolicyType): Promise<PolicyDocument | undefined> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const doc = await mongoDb.collection(MONGODB_COLLECTIONS.POLICIES).findOne({ type });
    return doc ? (stripMongoId(doc) as unknown as PolicyDocument) : undefined;
  }

  const db = await readLocalDb();
  return db.policies.find((p) => p.type === type);
}

export async function updatePolicy(
  type: PolicyType,
  patch: Partial<PolicyDocument>
): Promise<PolicyDocument | null> {
  const mongoDb = await getReadyMongoDb();
  if (mongoDb) {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.POLICIES);
    const currentDoc = await col.findOne({ type });
    if (!currentDoc) return null;

    const current = stripMongoId(currentDoc) as unknown as PolicyDocument;
    const updated: PolicyDocument = {
      ...current,
      ...patch,
      id: current.id,
      type: current.type,
      slug: current.slug,
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    await col.replaceOne({ type }, updated);
    return updated;
  }

  const db = await readLocalDb();
  const idx = db.policies.findIndex((p) => p.type === type);
  if (idx === -1) return null;

  const current = db.policies[idx];
  const updated: PolicyDocument = {
    ...current,
    ...patch,
    id: current.id,
    type: current.type,
    slug: current.slug,
    updatedAt: new Date().toISOString().slice(0, 10)
  };
  db.policies[idx] = updated;
  await writeLocalDb(db);
  return updated;
}
