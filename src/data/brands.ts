import { Brand } from '@/types/store';

/**
 * Brands and display order are now stored and managed dynamically in MongoDB (`brands` collection).
 * Manage brands and reorder them via `/admin`.
 */
export const BRANDS: Brand[] = [];
