import { promises as fs } from 'fs';
import path from 'path';
import { cache } from 'react';
import { Db } from 'mongodb';
import { BLOGS } from '@/data/blogs';
import { BRANDS } from '@/data/brands';
import {
  AYURVEDA_FAQS,
  SAMPLE_TESTIMONIALS,
  STORE_INFO,
  WHY_CHOOSE_US
} from '@/data/content';
import { POLICIES } from '@/data/policies';
import { PRODUCTS } from '@/data/products';
import { getMongoDb, isMongoConfigured, resetMongoClient } from '@/lib/mongodb';
import { MONGODB_COLLECTIONS } from '@/models/mongodb-schemas';
import {
  BlogArticle,
  Brand,
  Order,
  OrderStatus,
  PolicyDocument,
  PolicyType,
  Product,
  SiteSettings
} from '@/types/store';

interface CmsDatabase {
  brands: Brand[];
  products: Product[];
  blogs: BlogArticle[];
  policies: PolicyDocument[];
  siteSettings: SiteSettings;
  orders?: Order[];
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'cms-store.json');
const FALLBACK_IMAGE =
  'https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/product-chyawanprash.jpg';
const CACHE_TTL_MS = 30_000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const isolateCache = new Map<string, CacheEntry<unknown>>();
const inflightReads = new Map<string, Promise<unknown>>();

let memoryStore: CmsDatabase | null = null;
let mongoSeededPromise: Promise<void> | null = null;

function getCachedValue<T>(key: string): T | null {
  const entry = isolateCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    isolateCache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCachedValue<T>(key: string, value: T, ttlMs = CACHE_TTL_MS): T {
  isolateCache.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

function invalidateCache(prefix?: string): void {
  if (!prefix) {
    isolateCache.clear();
    return;
  }
  for (const key of isolateCache.keys()) {
    if (key.startsWith(prefix)) {
      isolateCache.delete(key);
    }
  }
}

async function cachedRead<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const hit = getCachedValue<T>(key);
  if (hit !== null) return hit;

  const existingInflight = inflightReads.get(key);
  if (existingInflight) return existingInflight as Promise<T>;

  const promise = loader()
    .then((result) => setCachedValue(key, result))
    .finally(() => {
      inflightReads.delete(key);
    });

  inflightReads.set(key, promise);
  return promise;
}

function normalizeBrand(raw: Partial<Brand>, idx = 0): Brand {
  return {
    id: raw.id || raw.slug || `brand-${idx}`,
    slug: raw.slug || raw.id || `brand-${idx}`,
    name: raw.name || 'Ayurvedic Brand',
    subtitle: raw.subtitle,
    established: raw.established,
    origin: raw.origin || 'Kerala, India',
    description: raw.description || '',
    logoUrl: raw.logoUrl,
    order: typeof raw.order === 'number' ? raw.order : idx + 1,
    active: raw.active !== false
  };
}

function normalizeProduct(raw: Partial<Product>): Product {
  const regularPrice = Number(raw.regularPrice ?? raw.price ?? 0) || 0;
  const salePrice =
    raw.salePrice !== undefined && raw.salePrice !== null && Number(raw.salePrice) > 0
      ? Number(raw.salePrice)
      : undefined;
  const price =
    typeof raw.price === 'number' && !Number.isNaN(raw.price)
      ? raw.price
      : salePrice ?? regularPrice;
  const image = typeof raw.image === 'string' ? raw.image.trim() : '';
  const gallery =
    Array.isArray(raw.gallery) && raw.gallery.length > 0
      ? raw.gallery
      : image
      ? [image]
      : [];
  const variants =
    Array.isArray(raw.variants) && raw.variants.length > 0
      ? raw.variants
      : [
          {
            id: `${raw.id || 'prod'}-std`,
            label: raw.weightQuantity || 'Standard Pack',
            price,
            regularPrice
          }
        ];

  return {
    ...raw,
    id: raw.id || `prod-${Date.now()}`,
    slug: raw.slug || raw.id || 'product',
    name: raw.name || 'Ayurvedic Formulation',
    shortDescription: raw.shortDescription || '',
    brandId: raw.brandId || 'janaki',
    brandName: raw.brandName || 'Janaki Ayurvedha',
    category: raw.category || 'Ayurvedic Wellness',
    regularPrice,
    salePrice,
    price,
    stockStatus: raw.stockStatus || 'in_stock',
    stockCount: typeof raw.stockCount === 'number' ? raw.stockCount : 25,
    status: raw.status || 'active',
    popularity: typeof raw.popularity === 'number' ? raw.popularity : 80,
    order: typeof raw.order === 'number' ? raw.order : undefined,
    image,
    gallery,
    variants
  };
}

function normalizeBlog(raw: Partial<BlogArticle>): BlogArticle {
  return {
    ...raw,
    id: raw.id || `blog-${Date.now()}`,
    slug: raw.slug || raw.id || 'article',
    title: raw.title || 'Ayurveda Knowledge Article',
    category: raw.category || 'Ayurveda Knowledge',
    featuredImage:
      raw.featuredImage ||
      'https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/ayurveda-way.jpg',
    shortIntro: raw.shortIntro || '',
    content: raw.content || '',
    keywords: Array.isArray(raw.keywords) ? raw.keywords : [],
    metaTitle: raw.metaTitle || raw.title || '',
    metaDescription: raw.metaDescription || raw.shortIntro || '',
    authorName: raw.authorName || 'Janaki Ayurvedha Editorial Desk',
    publishedDate: raw.publishedDate || '',
    status: raw.status === 'published' ? 'published' : 'draft',
    relatedProductIds: Array.isArray(raw.relatedProductIds) ? raw.relatedProductIds : [],
    createdAt: raw.createdAt || '',
    updatedAt: raw.updatedAt || ''
  };
}

function normalizeSiteSettings(raw: Partial<SiteSettings>): SiteSettings {
  const defaults = createDefaultSiteSettings();
  return {
    ...defaults,
    ...raw,
    id: 'default',
    heroSlides:
      Array.isArray(raw.heroSlides) && raw.heroSlides.length > 0
        ? raw.heroSlides
        : defaults.heroSlides,
    whyChooseUs: Array.isArray(raw.whyChooseUs) ? raw.whyChooseUs : defaults.whyChooseUs,
    testimonials: Array.isArray(raw.testimonials) ? raw.testimonials : defaults.testimonials,
    faqs: Array.isArray(raw.faqs) ? raw.faqs : defaults.faqs,
    licencePlaceholders: Array.isArray(raw.licencePlaceholders)
      ? raw.licencePlaceholders
      : defaults.licencePlaceholders
  };
}

export function createDefaultSiteSettings(): SiteSettings {
  return {
    id: 'default',
    name: STORE_INFO.name,
    subtitle: '',
    legacy: STORE_INFO.legacy,
    location: STORE_INFO.location,
    shortLocation: STORE_INFO.shortLocation,
    phoneDisplay: STORE_INFO.phoneDisplay,
    phoneRaw: STORE_INFO.phoneRaw,
    email: STORE_INFO.email,
    storeImage: STORE_INFO.storeImage,
    heroBannerImage: 'https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/hero-banner.jpg',
    whatsappUrl: STORE_INFO.whatsappUrl,
    timingsPlaceholder: STORE_INFO.timingsPlaceholder,
    licencePlaceholders: STORE_INFO.licencePlaceholders,
    heroSlides: [
      {
        eyebrow: 'ALL TRUSTED BRANDS • ONE STORE',
        title: 'Every Authentic Ayurveda Brand, One Trusted Store',
        description:
          'Shop genuine classical and modern formulations from India’s most respected Ayurvedic houses—curated under one roof.',
        ctaLabel: 'Shop Now',
        ctaTo: '/shop'
      },
      {
        eyebrow: 'KERALA OUSHADHI TRADITION',
        title: 'Classical Formulations, Trusted Houses',
        description:
          'Explore Vaidyaratnam, Oushadhi, Sreedhareeyam, Nagarjuna, Santhigiri, SNA Oushadhasala, and Dhootapapeshwar.',
        ctaLabel: 'Browse Brands',
        ctaTo: '/shop'
      },
      {
        eyebrow: 'VARKALA, KERALA',
        title: 'Rooted in Botanical Purity',
        description:
          'Carefully stored herbal oils, churnas, and rasayanas curated for everyday household wellness.',
        ctaLabel: 'Explore Bestsellers',
        ctaTo: '/shop'
      },
      {
        eyebrow: 'THE AYURVEDA WAY',
        title: 'Simple Rituals for Balanced Living',
        description:
          'Discover traditional wisdom and educational Ayurvedic articles tailored to daily routines.',
        ctaLabel: 'Explore Knowledge',
        ctaTo: '/blogs'
      }
    ],
    whyChooseUs: WHY_CHOOSE_US,
    testimonials: SAMPLE_TESTIMONIALS,
    faqs: AYURVEDA_FAQS,
    updatedAt: new Date().toISOString()
  };
}

function createSeedDatabase(): CmsDatabase {
  const orderedBrands = BRANDS.map((b, idx) => ({
    ...b,
    order: b.order ?? idx + 1,
    active: b.active ?? true
  }));
  return {
    brands: orderedBrands,
    products: JSON.parse(JSON.stringify(PRODUCTS)) as Product[],
    blogs: JSON.parse(JSON.stringify(BLOGS)) as BlogArticle[],
    policies: JSON.parse(JSON.stringify(POLICIES)) as PolicyDocument[],
    siteSettings: createDefaultSiteSettings()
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
    const brandsCol = db.collection(MONGODB_COLLECTIONS.BRANDS);
    const productsCol = db.collection(MONGODB_COLLECTIONS.PRODUCTS);
    const blogsCol = db.collection(MONGODB_COLLECTIONS.BLOGS);
    const policiesCol = db.collection(MONGODB_COLLECTIONS.POLICIES);
    const settingsCol = db.collection(MONGODB_COLLECTIONS.SITE_SETTINGS);

    const [brCount, pCount, bCount, polCount, setCount] = await Promise.all([
      brandsCol.countDocuments(),
      productsCol.countDocuments(),
      blogsCol.countDocuments(),
      policiesCol.countDocuments(),
      settingsCol.countDocuments()
    ]);

    const seed = createSeedDatabase();

    if (brCount === 0 && seed.brands.length > 0) {
      await brandsCol.insertMany(seed.brands);
    } else if (brCount > 0) {
      // Backfill order & active on pre-existing brand docs if missing
      const existingBrands = await brandsCol.find({}).toArray();
      for (let i = 0; i < existingBrands.length; i++) {
        const b = existingBrands[i];
        if (b.order === undefined || b.active === undefined) {
          await brandsCol.updateOne(
            { _id: b._id },
            {
              $set: {
                order: b.order ?? i + 1,
                active: b.active ?? true
              }
            }
          );
        }
      }
    }

    if (pCount === 0 && seed.products.length > 0) {
      await productsCol.insertMany(seed.products);
    }
    if (bCount === 0 && seed.blogs.length > 0) {
      await blogsCol.insertMany(seed.blogs);
    }
    if (polCount === 0 && seed.policies.length > 0) {
      await policiesCol.insertMany(seed.policies);
    }
    if (setCount === 0) {
      await settingsCol.insertOne({ ...seed.siteSettings });
    }

    await Promise.allSettled([
      brandsCol.createIndex({ id: 1 }, { unique: true }),
      brandsCol.createIndex({ slug: 1 }, { unique: true }),
      brandsCol.createIndex({ order: 1 }),
      productsCol.createIndex({ slug: 1 }, { unique: true }),
      productsCol.createIndex({ id: 1 }, { unique: true }),
      blogsCol.createIndex({ slug: 1 }, { unique: true }),
      blogsCol.createIndex({ id: 1 }, { unique: true }),
      policiesCol.createIndex({ type: 1 }, { unique: true }),
      settingsCol.createIndex({ id: 1 }, { unique: true })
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
    return await getMongoDb();
  } catch {
    resetMongoClient();
    try {
      return await getMongoDb();
    } catch {
      return null;
    }
  }
}

async function withMongoWrite<T>(operation: (db: Db) => Promise<T>): Promise<T | null> {
  if (!isMongoConfigured()) return null;

  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const db = await getMongoDb();
      if (!db) return null;
      return await operation(db);
    } catch (err) {
      lastError = err;
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? (err as { code?: number | string }).code
          : undefined;
      if (code === 11000) {
        throw err;
      }
      resetMongoClient();
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, 150 * attempt));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Database write failed after retries.');
}

async function withMongoDb<T>(operation: (db: Db) => Promise<T>, fallback: () => Promise<T>): Promise<T> {
  const db = await getReadyMongoDb();
  if (!db) return fallback();

  try {
    return await operation(db);
  } catch {
    resetMongoClient();
    try {
      const retryDb = await getMongoDb();
      if (retryDb) {
        return await operation(retryDb);
      }
    } catch {
      // Fall back to local/seed data cleanly
    }
    return fallback();
  }
}

async function readLocalDb(): Promise<CmsDatabase> {
  try {
    const raw = await fs.readFile(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<CmsDatabase>;
    if (parsed.products && parsed.blogs && parsed.policies) {
      const seed = createSeedDatabase();
      const full: CmsDatabase = {
        brands: parsed.brands || seed.brands,
        products: parsed.products,
        blogs: parsed.blogs,
        policies: parsed.policies,
        siteSettings: parsed.siteSettings || seed.siteSettings,
        orders: Array.isArray(parsed.orders) ? parsed.orders : []
      };
      memoryStore = full;
      return full;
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

// ---------- Brands ----------

async function loadBrandsUncached(includeInactive: boolean): Promise<Brand[]> {
  return withMongoDb(
    async (mongoDb) => {
      const filter = includeInactive ? {} : { active: { $ne: false } };
      let docs = await mongoDb
        .collection(MONGODB_COLLECTIONS.BRANDS)
        .find(filter)
        .sort({ order: 1, name: 1 })
        .toArray();
      if (docs.length === 0 && !includeInactive) {
        const total = await mongoDb.collection(MONGODB_COLLECTIONS.BRANDS).estimatedDocumentCount();
        if (total === 0) {
          await ensureMongoSeeded(mongoDb);
          docs = await mongoDb
            .collection(MONGODB_COLLECTIONS.BRANDS)
            .find(filter)
            .sort({ order: 1, name: 1 })
            .toArray();
        }
      }
      return docs.map((d, i) => normalizeBrand(stripMongoId(d) as unknown as Partial<Brand>, i));
    },
    async () => {
      const db = await readLocalDb();
      const list = includeInactive ? db.brands : db.brands.filter((b) => b.active !== false);
      return [...list]
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
        .map((b, i) => normalizeBrand(b, i));
    }
  );
}

export const getAllBrands = cache(async (includeInactive = false): Promise<Brand[]> => {
  if (includeInactive) return loadBrandsUncached(true);
  return cachedRead('brands:public', () => loadBrandsUncached(false));
});

export async function createBrand(input: Omit<Brand, 'id'>): Promise<Brand> {
  const baseSlug = slugify(input.slug || input.name) || `brand-${Date.now()}`;

  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.BRANDS);
    const exists = await col.findOne({ $or: [{ slug: baseSlug }, { id: baseSlug }] });
    const uniqueId = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
    const count = await col.countDocuments();

    const created: Brand = {
      ...input,
      id: uniqueId,
      slug: uniqueId,
      order: input.order ?? count + 1,
      active: input.active ?? true
    };
    await col.insertOne({ ...created });
    invalidateCache('brands:');
    return created;
  });
  if (mongoResult) return mongoResult;

  const db = await readLocalDb();
  const exists = db.brands.some((b) => b.slug === baseSlug || b.id === baseSlug);
  const uniqueId = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
  const created: Brand = {
    ...input,
    id: uniqueId,
    slug: uniqueId,
    order: input.order ?? db.brands.length + 1,
    active: input.active ?? true
  };
  db.brands.push(created);
  await writeLocalDb(db);
  invalidateCache('brands:');
  return created;
}

export async function updateBrand(id: string, patch: Partial<Brand>): Promise<Brand | null> {
  let foundInMongo = false;
  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.BRANDS);
    const currentDoc = await col.findOne({ $or: [{ id }, { slug: id }] });
    if (!currentDoc) return null;
    foundInMongo = true;

    const current = stripMongoId(currentDoc) as unknown as Brand;
    const targetId = current.id || current.slug || id;
    const updated: Brand = {
      ...current,
      ...patch,
      id: targetId,
      slug: patch.slug ? slugify(patch.slug) : current.slug || targetId
    };
    await col.replaceOne({ _id: currentDoc._id }, updated);

    if (patch.name && patch.name !== current.name) {
      await mongoDb
        .collection(MONGODB_COLLECTIONS.PRODUCTS)
        .updateMany({ brandId: targetId }, { $set: { brandName: patch.name } });
    }
    invalidateCache('brands:');
    invalidateCache('products:');
    return updated;
  });
  if (isMongoConfigured()) return foundInMongo ? mongoResult : null;

  const db = await readLocalDb();
  const idx = db.brands.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const current = db.brands[idx];
  const updated: Brand = {
    ...current,
    ...patch,
    id: current.id,
    slug: patch.slug ? slugify(patch.slug) : current.slug
  };
  db.brands[idx] = updated;
  if (patch.name && patch.name !== current.name) {
    db.products = db.products.map((p) =>
      p.brandId === id ? { ...p, brandName: patch.name! } : p
    );
  }
  await writeLocalDb(db);
  invalidateCache('brands:');
  invalidateCache('products:');
  return updated;
}

export async function reorderBrands(orderedIds: string[]): Promise<Brand[]> {
  const uniqueIds = Array.from(new Set(orderedIds.filter(Boolean)));

  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.BRANDS);
    const bulkOps = uniqueIds.map((id, index) => ({
      updateOne: {
        filter: { $or: [{ id }, { slug: id }] },
        update: { $set: { order: index + 1 } }
      }
    }));
    if (bulkOps.length > 0) {
      await col.bulkWrite(bulkOps, { ordered: false });
    }
    invalidateCache('brands:');
    const docs = await col.find({}).sort({ order: 1, name: 1 }).toArray();
    return docs.map((d, i) => normalizeBrand(stripMongoId(d) as unknown as Partial<Brand>, i));
  });
  if (mongoResult) return mongoResult;

  const db = await readLocalDb();
  const orderLookup = new Map(uniqueIds.map((id, index) => [id, index + 1]));
  db.brands = db.brands
    .map((b) => ({
      ...b,
      order: orderLookup.get(b.id) ?? b.order ?? 999
    }))
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  await writeLocalDb(db);
  invalidateCache('brands:');
  return db.brands;
}

export async function deleteBrand(id: string): Promise<boolean> {
  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const res = await mongoDb
      .collection(MONGODB_COLLECTIONS.BRANDS)
      .deleteOne({ $or: [{ id }, { slug: id }] });
    invalidateCache('brands:');
    return res.deletedCount > 0;
  });
  if (mongoResult !== null) return mongoResult;

  const db = await readLocalDb();
  const next = db.brands.filter((b) => b.id !== id);
  if (next.length === db.brands.length) return false;
  db.brands = next;
  await writeLocalDb(db);
  invalidateCache('brands:');
  return true;
}

// ---------- Products ----------

const PRODUCT_SUMMARY_PROJECTION = {
  _id: 0,
  id: 1,
  slug: 1,
  name: 1,
  shortDescription: 1,
  brandId: 1,
  brandName: 1,
  category: 1,
  regularPrice: 1,
  salePrice: 1,
  price: 1,
  stockStatus: 1,
  stockCount: 1,
  sku: 1,
  weightQuantity: 1,
  weightGrams: 1,
  lengthCm: 1,
  widthCm: 1,
  heightCm: 1,
  status: 1,
  featured: 1,
  bestseller: 1,
  popularity: 1,
  order: 1,
  image: 1,
  variants: 1,
  enableEducationalArticle: 1,
  associatedBlogId: 1
};

async function loadProductsUncached(
  includeNonActive: boolean,
  summaryOnly = false
): Promise<Product[]> {
  return withMongoDb(
    async (mongoDb) => {
      const filter = includeNonActive ? {} : { status: { $ne: 'draft' } };
      let cursor = mongoDb
        .collection(MONGODB_COLLECTIONS.PRODUCTS)
        .find(filter, summaryOnly ? { projection: PRODUCT_SUMMARY_PROJECTION } : undefined)
        .sort({ order: 1, popularity: -1 });
      let docs = await cursor.toArray();
      if (docs.length === 0 && !includeNonActive) {
        const total = await mongoDb.collection(MONGODB_COLLECTIONS.PRODUCTS).estimatedDocumentCount();
        if (total === 0) {
          await ensureMongoSeeded(mongoDb);
          cursor = mongoDb
            .collection(MONGODB_COLLECTIONS.PRODUCTS)
            .find(filter, summaryOnly ? { projection: PRODUCT_SUMMARY_PROJECTION } : undefined)
            .sort({ order: 1, popularity: -1 });
          docs = await cursor.toArray();
        }
      }
      return docs.map((d) => normalizeProduct(stripMongoId(d) as unknown as Partial<Product>));
    },
    async () => {
      const db = await readLocalDb();
      const filtered = includeNonActive
        ? db.products
        : db.products.filter((p) => p.status !== 'draft');
      return [...filtered]
        .sort((a, b) => (a.order ?? 999999) - (b.order ?? 999999) || (b.popularity ?? 0) - (a.popularity ?? 0))
        .map((p) =>
          summaryOnly
            ? normalizeProduct({
                id: p.id,
                slug: p.slug,
                name: p.name,
                shortDescription: p.shortDescription,
                brandId: p.brandId,
                brandName: p.brandName,
                category: p.category,
                regularPrice: p.regularPrice,
                salePrice: p.salePrice,
                price: p.price,
                stockStatus: p.stockStatus,
                stockCount: p.stockCount,
                sku: p.sku,
                weightQuantity: p.weightQuantity,
                weightGrams: p.weightGrams,
                lengthCm: p.lengthCm,
                widthCm: p.widthCm,
                heightCm: p.heightCm,
                status: p.status,
                featured: p.featured,
                bestseller: p.bestseller,
                popularity: p.popularity,
                order: p.order,
                image: p.image,
                variants: p.variants,
                enableEducationalArticle: p.enableEducationalArticle,
                associatedBlogId: p.associatedBlogId
              })
            : normalizeProduct(p)
        );
    }
  );
}

export const getAllProducts = cache(async (includeNonActive = false): Promise<Product[]> => {
  if (includeNonActive) return loadProductsUncached(true, false);
  return cachedRead('products:public:full', () => loadProductsUncached(false, false));
});

export const getAllProductSummaries = cache(async (): Promise<Product[]> => {
  return cachedRead('products:public:summary', () => loadProductsUncached(false, true));
});

export const getProductBySlug = cache(
  async (slug: string, includeDraft = false): Promise<Product | undefined> => {
    if (!includeDraft) {
      return cachedRead(`products:slug:${slug}`, async () => {
        return withMongoDb(
          async (mongoDb) => {
            const doc = await mongoDb
              .collection(MONGODB_COLLECTIONS.PRODUCTS)
              .findOne({ slug, status: { $ne: 'draft' } });
            return doc
              ? normalizeProduct(stripMongoId(doc) as unknown as Partial<Product>)
              : undefined;
          },
          async () => {
            const db = await readLocalDb();
            const found = db.products.find((p) => p.slug === slug && p.status !== 'draft');
            return found ? normalizeProduct(found) : undefined;
          }
        );
      });
    }

    return withMongoDb(
      async (mongoDb) => {
        const doc = await mongoDb.collection(MONGODB_COLLECTIONS.PRODUCTS).findOne({ slug });
        return doc
          ? normalizeProduct(stripMongoId(doc) as unknown as Partial<Product>)
          : undefined;
      },
      async () => {
        const db = await readLocalDb();
        const found = db.products.find((p) => p.slug === slug);
        return found ? normalizeProduct(found) : undefined;
      }
    );
  }
);

export async function getProductById(id: string): Promise<Product | undefined> {
  return withMongoDb(
    async (mongoDb) => {
      const doc = await mongoDb.collection(MONGODB_COLLECTIONS.PRODUCTS).findOne({ id });
      return doc
        ? normalizeProduct(stripMongoId(doc) as unknown as Partial<Product>)
        : undefined;
    },
    async () => {
      const db = await readLocalDb();
      const found = db.products.find((p) => p.id === id);
      return found ? normalizeProduct(found) : undefined;
    }
  );
}

export async function createProduct(input: Omit<Product, 'id'>): Promise<Product> {
  const baseSlug = slugify(input.slug || input.name) || `product-${Date.now()}`;
  const effectivePrice =
    input.salePrice && input.salePrice > 0 ? input.salePrice : input.regularPrice;
  const now = new Date().toISOString();

  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.PRODUCTS);
    const exists = await col.findOne({ slug: baseSlug });
    const uniqueSlug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created: Product = {
      ...input,
      id: `prod-${Date.now()}`,
      slug: uniqueSlug,
      price: effectivePrice,
      gallery: input.gallery?.length ? input.gallery : input.image ? [input.image] : [],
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
    invalidateCache('products:');
    return created;
  });
  if (mongoResult) return mongoResult;

  const db = await readLocalDb();
  const uniqueSlug = db.products.some((p) => p.slug === baseSlug)
    ? `${baseSlug}-${Date.now().toString().slice(-4)}`
    : baseSlug;

  const created: Product = {
    ...input,
    id: `prod-${Date.now()}`,
    slug: uniqueSlug,
    price: effectivePrice,
    gallery: input.gallery?.length ? input.gallery : input.image ? [input.image] : [],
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
  invalidateCache('products:');
  return created;
}

export async function updateProduct(id: string, patch: Partial<Product>): Promise<Product | null> {
  let foundInMongo = false;
  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.PRODUCTS);
    const currentDoc = await col.findOne({ $or: [{ id }, { slug: id }] });
    if (!currentDoc) return null;
    foundInMongo = true;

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
    await col.replaceOne({ _id: currentDoc._id }, updated);
    invalidateCache('products:');
    return updated;
  });
  if (isMongoConfigured()) return foundInMongo ? mongoResult : null;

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
  invalidateCache('products:');
  return updated;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const res = await mongoDb
      .collection(MONGODB_COLLECTIONS.PRODUCTS)
      .deleteOne({ $or: [{ id }, { slug: id }] });
    invalidateCache('products:');
    return res.deletedCount > 0;
  });
  if (mongoResult !== null) return mongoResult;

  const db = await readLocalDb();
  const nextProducts = db.products.filter((p) => p.id !== id);
  if (nextProducts.length === db.products.length) return false;
  db.products = nextProducts;
  await writeLocalDb(db);
  invalidateCache('products:');
  return true;
}

// ---------- Blogs ----------

async function loadBlogsUncached(includeDrafts: boolean): Promise<BlogArticle[]> {
  return withMongoDb(
    async (mongoDb) => {
      const filter = includeDrafts ? {} : { status: 'published' };
      const docs = await mongoDb
        .collection(MONGODB_COLLECTIONS.BLOGS)
        .find(filter)
        .sort({ publishedDate: -1 })
        .toArray();
      return docs.map((d) => normalizeBlog(stripMongoId(d) as unknown as Partial<BlogArticle>));
    },
    async () => {
      const db = await readLocalDb();
      const list = includeDrafts ? db.blogs : db.blogs.filter((b) => b.status === 'published');
      return [...list]
        .sort((a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime())
        .map((b) => normalizeBlog(b));
    }
  );
}

export const getAllBlogs = cache(async (includeDrafts = false): Promise<BlogArticle[]> => {
  if (includeDrafts) return loadBlogsUncached(true);
  return cachedRead('blogs:public', () => loadBlogsUncached(false));
});

export const getBlogBySlug = cache(
  async (slug: string, includeDrafts = false): Promise<BlogArticle | undefined> => {
    if (!includeDrafts) {
      return cachedRead(`blogs:slug:${slug}`, async () =>
        withMongoDb(
          async (mongoDb) => {
            const doc = await mongoDb
              .collection(MONGODB_COLLECTIONS.BLOGS)
              .findOne({ slug, status: 'published' });
            return doc
              ? normalizeBlog(stripMongoId(doc) as unknown as Partial<BlogArticle>)
              : undefined;
          },
          async () => {
            const db = await readLocalDb();
            const found = db.blogs.find((b) => b.slug === slug && b.status === 'published');
            return found ? normalizeBlog(found) : undefined;
          }
        )
      );
    }

    return withMongoDb(
      async (mongoDb) => {
        const doc = await mongoDb.collection(MONGODB_COLLECTIONS.BLOGS).findOne({ slug });
        return doc
          ? normalizeBlog(stripMongoId(doc) as unknown as Partial<BlogArticle>)
          : undefined;
      },
      async () => {
        const db = await readLocalDb();
        const found = db.blogs.find((b) => b.slug === slug);
        return found ? normalizeBlog(found) : undefined;
      }
    );
  }
);

export const getBlogById = cache(async (id: string): Promise<BlogArticle | undefined> => {
  return cachedRead(`blogs:id:${id}`, async () =>
    withMongoDb(
      async (mongoDb) => {
        const doc = await mongoDb.collection(MONGODB_COLLECTIONS.BLOGS).findOne({ id });
        return doc
          ? normalizeBlog(stripMongoId(doc) as unknown as Partial<BlogArticle>)
          : undefined;
      },
      async () => {
        const db = await readLocalDb();
        const found = db.blogs.find((b) => b.id === id);
        return found ? normalizeBlog(found) : undefined;
      }
    )
  );
});

export async function createBlog(
  input: Omit<BlogArticle, 'id' | 'createdAt' | 'updatedAt'>
): Promise<BlogArticle> {
  const baseSlug = slugify(input.slug || input.title) || `article-${Date.now()}`;
  const now = new Date().toISOString();

  const mongoResult = await withMongoWrite(async (mongoDb) => {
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
    invalidateCache('blogs:');
    return created;
  });
  if (mongoResult) return mongoResult;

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
  invalidateCache('blogs:');
  return created;
}

export async function updateBlog(
  id: string,
  patch: Partial<BlogArticle>
): Promise<BlogArticle | null> {
  let foundInMongo = false;
  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.BLOGS);
    const currentDoc = await col.findOne({ $or: [{ id }, { slug: id }] });
    if (!currentDoc) return null;
    foundInMongo = true;

    const current = stripMongoId(currentDoc) as unknown as BlogArticle;
    const updated: BlogArticle = {
      ...current,
      ...patch,
      id: current.id,
      slug: patch.slug ? slugify(patch.slug) : current.slug,
      updatedAt: new Date().toISOString()
    };
    await col.replaceOne({ _id: currentDoc._id }, updated);
    invalidateCache('blogs:');
    return updated;
  });
  if (isMongoConfigured()) return foundInMongo ? mongoResult : null;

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
  invalidateCache('blogs:');
  return updated;
}

export async function deleteBlog(id: string): Promise<boolean> {
  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const res = await mongoDb
      .collection(MONGODB_COLLECTIONS.BLOGS)
      .deleteOne({ $or: [{ id }, { slug: id }] });
    if (res.deletedCount > 0) {
      await mongoDb
        .collection(MONGODB_COLLECTIONS.PRODUCTS)
        .updateMany(
          { associatedBlogId: id },
          { $unset: { associatedBlogId: '' }, $set: { enableEducationalArticle: false } }
        );
      invalidateCache('blogs:');
      invalidateCache('products:');
      return true;
    }
    return false;
  });
  if (mongoResult !== null) return mongoResult;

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
  invalidateCache('blogs:');
  invalidateCache('products:');
  return true;
}

// ---------- Policies ----------

export const getAllPolicies = cache(async (): Promise<PolicyDocument[]> => {
  return cachedRead('policies:all', async () =>
    withMongoDb(
      async (mongoDb) => {
        const docs = await mongoDb.collection(MONGODB_COLLECTIONS.POLICIES).find({}).toArray();
        return docs.map((d) => stripMongoId(d) as unknown as PolicyDocument);
      },
      async () => {
        const db = await readLocalDb();
        return db.policies;
      }
    )
  );
});

export const getPolicyByType = cache(async (type: PolicyType): Promise<PolicyDocument | undefined> => {
  return cachedRead(`policies:${type}`, async () =>
    withMongoDb(
      async (mongoDb) => {
        const doc = await mongoDb.collection(MONGODB_COLLECTIONS.POLICIES).findOne({ type });
        return doc ? (stripMongoId(doc) as unknown as PolicyDocument) : undefined;
      },
      async () => {
        const db = await readLocalDb();
        return db.policies.find((p) => p.type === type);
      }
    )
  );
});

export async function updatePolicy(
  type: PolicyType,
  patch: Partial<PolicyDocument>
): Promise<PolicyDocument | null> {
  let foundInMongo = false;
  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.POLICIES);
    const currentDoc = await col.findOne({ type });
    if (!currentDoc) return null;
    foundInMongo = true;

    const current = stripMongoId(currentDoc) as unknown as PolicyDocument;
    const updated: PolicyDocument = {
      ...current,
      ...patch,
      id: current.id,
      type: current.type,
      slug: current.slug,
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    await col.replaceOne({ _id: currentDoc._id }, updated);
    invalidateCache('policies:');
    return updated;
  });
  if (isMongoConfigured()) return foundInMongo ? mongoResult : null;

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
  invalidateCache('policies:');
  return updated;
}

// ---------- Site Settings (Dynamic Store Info, Hero Slides, Testimonials, FAQs) ----------

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  return cachedRead('settings:default', async () =>
    withMongoDb(
      async (mongoDb) => {
        const doc = await mongoDb
          .collection(MONGODB_COLLECTIONS.SITE_SETTINGS)
          .findOne({ id: 'default' });
        if (doc) return normalizeSiteSettings(stripMongoId(doc) as unknown as Partial<SiteSettings>);
        const fallback = createDefaultSiteSettings();
        await mongoDb.collection(MONGODB_COLLECTIONS.SITE_SETTINGS).insertOne({ ...fallback });
        return fallback;
      },
      async () => {
        const db = await readLocalDb();
        return normalizeSiteSettings(db.siteSettings);
      }
    )
  );
});

export async function updateSiteSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.SITE_SETTINGS);
    const existingDoc = await col.findOne({ id: 'default' });
    const current = existingDoc
      ? normalizeSiteSettings(stripMongoId(existingDoc) as unknown as Partial<SiteSettings>)
      : createDefaultSiteSettings();
    const updated: SiteSettings = {
      ...current,
      ...patch,
      id: 'default',
      updatedAt: new Date().toISOString()
    };
    await col.replaceOne({ id: 'default' }, updated, { upsert: true });
    invalidateCache('settings:');
    return updated;
  });
  if (mongoResult) return mongoResult;

  const db = await readLocalDb();
  const updated: SiteSettings = {
    ...db.siteSettings,
    ...patch,
    id: 'default',
    updatedAt: new Date().toISOString()
  };
  db.siteSettings = updated;
  await writeLocalDb(db);
  invalidateCache('settings:');
  return updated;
}

export async function reorderProducts(orderedIds: string[]): Promise<Product[]> {
  const uniqueIds = Array.from(new Set(orderedIds.filter(Boolean)));

  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.PRODUCTS);
    const bulkOps = uniqueIds.map((id, index) => ({
      updateOne: {
        filter: { $or: [{ id }, { slug: id }] },
        update: { $set: { order: index + 1 } }
      }
    }));
    if (bulkOps.length > 0) {
      await col.bulkWrite(bulkOps, { ordered: false });
    }
    invalidateCache('products:');
    const docs = await col.find({}).sort({ order: 1, popularity: -1 }).toArray();
    return docs.map((d) => normalizeProduct(stripMongoId(d) as unknown as Partial<Product>));
  });
  if (mongoResult) return mongoResult;

  const db = await readLocalDb();
  const orderLookup = new Map(uniqueIds.map((id, index) => [id, index + 1]));
  db.products = db.products
    .map((p) => ({
      ...p,
      order: orderLookup.get(p.id) ?? p.order ?? 999999
    }))
    .sort((a, b) => (a.order ?? 999999) - (b.order ?? 999999) || (b.popularity ?? 0) - (a.popularity ?? 0));
  await writeLocalDb(db);
  invalidateCache('products:');
  return db.products;
}

// ---------- Orders ----------

export async function getAllOrders(): Promise<Order[]> {
  return withMongoDb(
    async (mongoDb) => {
      const docs = await mongoDb
        .collection(MONGODB_COLLECTIONS.ORDERS)
        .find({})
        .sort({ createdAt: -1 })
        .toArray();
      return docs.map((d) => stripMongoId(d) as unknown as Order);
    },
    async () => {
      const db = await readLocalDb();
      return [...(db.orders || [])].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
  );
}

export async function createOrder(
  input: Omit<Order, 'id' | 'orderNumber' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<Order> {
  const now = new Date().toISOString();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const created: Order = {
    ...input,
    id: `ord-${Date.now()}-${suffix}`,
    orderNumber: `JA-${Date.now().toString().slice(-6)}-${suffix}`,
    status: 'pending',
    createdAt: now,
    updatedAt: now
  };

  const mongoResult = await withMongoWrite(async (mongoDb) => {
    await mongoDb.collection(MONGODB_COLLECTIONS.ORDERS).insertOne({ ...created });
    return created;
  });
  if (mongoResult) return mongoResult;

  const db = await readLocalDb();
  db.orders = [created, ...(db.orders || [])];
  await writeLocalDb(db);
  return created;
}

export async function updateOrder(
  id: string,
  patch: Partial<Pick<Order, 'status' | 'trackingInfo' | 'adminNotes'>> & { status?: OrderStatus }
): Promise<Order | null> {
  let foundInMongo = false;
  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const col = mongoDb.collection(MONGODB_COLLECTIONS.ORDERS);
    const currentDoc = await col.findOne({ id });
    if (!currentDoc) return null;
    foundInMongo = true;
    const current = stripMongoId(currentDoc) as unknown as Order;
    const updated: Order = {
      ...current,
      ...patch,
      id: current.id,
      orderNumber: current.orderNumber,
      updatedAt: new Date().toISOString()
    };
    await col.replaceOne({ _id: currentDoc._id }, updated);
    return updated;
  });
  if (isMongoConfigured()) return foundInMongo ? mongoResult : null;

  const db = await readLocalDb();
  const orders = db.orders || [];
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  const updated: Order = {
    ...orders[idx],
    ...patch,
    updatedAt: new Date().toISOString()
  };
  orders[idx] = updated;
  db.orders = orders;
  await writeLocalDb(db);
  return updated;
}

export async function deleteOrder(id: string): Promise<boolean> {
  const mongoResult = await withMongoWrite(async (mongoDb) => {
    const res = await mongoDb.collection(MONGODB_COLLECTIONS.ORDERS).deleteOne({ id });
    return res.deletedCount > 0;
  });
  if (mongoResult !== null) return mongoResult;

  const db = await readLocalDb();
  const orders = db.orders || [];
  const next = orders.filter((o) => o.id !== id);
  if (next.length === orders.length) return false;
  db.orders = next;
  await writeLocalDb(db);
  return true;
}
