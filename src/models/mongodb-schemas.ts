/**
 * MongoDB / Mongoose-Ready Collection Schemas
 * -------------------------------------------
 * Prepared for future integration with Node.js + Express backend hosted on Render,
 * MongoDB Atlas database, and Cloudflare R2 media URLs.
 *
 * Relationships:
 * - Product.associatedBlogId -> ref 'Blogs' (_id)
 * - Blog.relatedProductIds -> array of ref 'Products' (_id)
 * - Policies stored independently by unique `type` / `slug`
 */

export const MONGODB_COLLECTIONS = {
  PRODUCTS: 'products',
  BRANDS: 'brands',
  BLOGS: 'blogs',
  POLICIES: 'policies',
  SITE_SETTINGS: 'site_settings',
  ORDERS: 'orders',
  USERS: 'users'
} as const;

export const MONGOOSE_SCHEMA_BLUEPRINTS = {
  ProductSchema: {
    name: { type: 'String', required: true, trim: true },
    slug: { type: 'String', required: true, unique: true, index: true },
    sku: { type: 'String', index: true },
    brandId: { type: 'String', required: true, index: true },
    brandName: { type: 'String', required: true },
    category: { type: 'String', required: true, index: true },
    shortDescription: { type: 'String', required: true },
    fullDescription: { type: 'String' },
    regularPrice: { type: 'Number', required: true },
    salePrice: { type: 'Number' },
    stockStatus: { type: 'String', enum: ['in_stock', 'low_stock', 'out_of_stock'], default: 'in_stock' },
    stockCount: { type: 'Number', default: 25 },
    weightQuantity: { type: 'String' },
    weightGrams: { type: 'Number' },
    lengthCm: { type: 'Number' },
    widthCm: { type: 'Number' },
    heightCm: { type: 'Number' },
    status: { type: 'String', enum: ['active', 'draft', 'out_of_stock'], default: 'active', index: true },
    featured: { type: 'Boolean', default: false },
    bestseller: { type: 'Boolean', default: false },
    image: { type: 'String', required: true },
    gallery: [{ type: 'String' }],
    variants: [{ id: 'String', label: 'String', price: 'Number', regularPrice: 'Number' }],
    // Ayurvedic product details
    mainIngredients: { type: 'String' },
    ingredientsDetails: [{ name: 'String', description: 'String' }],
    indications: { type: 'String' },
    directionsForUsage: { type: 'String' },
    storageInstructions: { type: 'String' },
    presentation: { type: 'String' },
    classicalReference: { type: 'String' },
    precautions: { type: 'String' },
    additionalInfo: { type: 'String' },
    manufacturerInfo: { type: 'String' },
    // SEO & linked blog reference
    seo: {
      metaTitle: 'String',
      metaDescription: 'String',
      canonicalUrl: 'String'
    },
    enableEducationalArticle: { type: 'Boolean', default: false },
    associatedBlogId: { type: 'ObjectId', ref: 'Blog', default: null }
  },
  BlogSchema: {
    title: { type: 'String', required: true, trim: true },
    slug: { type: 'String', required: true, unique: true, index: true },
    category: { type: 'String', required: true, index: true },
    featuredImage: { type: 'String', required: true },
    shortIntro: { type: 'String', required: true },
    content: { type: 'String', required: true },
    keywords: [{ type: 'String' }],
    metaTitle: { type: 'String', required: true },
    metaDescription: { type: 'String', required: true },
    canonicalUrl: { type: 'String' },
    authorName: { type: 'String', required: true },
    publishedDate: { type: 'Date', required: true },
    status: { type: 'String', enum: ['draft', 'published'], default: 'draft', index: true },
    relatedProductIds: [{ type: 'ObjectId', ref: 'Product' }]
  },
  PolicySchema: {
    type: { type: 'String', enum: ['return-refund', 'cancellation', 'shipping'], required: true, unique: true },
    slug: { type: 'String', required: true, unique: true },
    title: { type: 'String', required: true },
    subtitle: { type: 'String' },
    clientReviewNote: { type: 'String' },
    sections: [{ heading: 'String', body: 'String' }],
    updatedAt: { type: 'Date', default: 'Date.now' }
  }
} as const;
