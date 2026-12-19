import { Product } from '@/types/store';

/**
 * Products are now stored and managed dynamically in MongoDB (`products` collection)
 * with images hosted in Cloudflare R2. Manage products via `/admin`.
 */
export const PRODUCTS: Product[] = [];
