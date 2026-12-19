import { BLOGS } from '@/data/blogs';
import { BRANDS } from '@/data/brands';
import { PRODUCTS } from '@/data/products';
import { BlogArticle, Brand, CheckoutFormData, Product } from '@/types/store';

export interface ProductQueryParams {
  brandId?: string;
  search?: string;
  maxPrice?: number;
  sortBy?: 'popularity' | 'price-asc' | 'price-desc';
}

export async function fetchBrands(): Promise<Brand[]> {
  return Promise.resolve(BRANDS);
}

/**
 * Fetches live products from `/api/products` on the client (reflecting Admin CMS changes),
 * falling back cleanly to local seed data when called outside a browser origin.
 */
export async function fetchProducts(params: ProductQueryParams = {}): Promise<Product[]> {
  let result: Product[] = [...PRODUCTS];

  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/products', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { products?: Product[] };
        if (Array.isArray(data.products)) {
          result = data.products;
        }
      }
    } catch {
      // Fallback to local seed
    }
  }

  if (params.brandId && params.brandId !== 'all') {
    result = result.filter((p) => p.brandId === params.brandId);
  }

  if (params.search && params.search.trim().length > 0) {
    const q = params.search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.brandName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  if (typeof params.maxPrice === 'number') {
    result = result.filter((p) => p.price <= params.maxPrice!);
  }

  if (params.sortBy === 'price-asc') {
    result.sort((a, b) => a.price - b.price);
  } else if (params.sortBy === 'price-desc') {
    result.sort((a, b) => b.price - a.price);
  } else {
    result.sort((a, b) => b.popularity - a.popularity);
  }

  return result;
}

export async function fetchBlogs(category?: string, search?: string): Promise<BlogArticle[]> {
  let result: BlogArticle[] = BLOGS.filter((b) => b.status === 'published');

  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/blogs', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { blogs?: BlogArticle[] };
        if (Array.isArray(data.blogs)) {
          result = data.blogs;
        }
      }
    } catch {
      // Fallback to local seed
    }
  }

  if (category && category !== 'all') {
    result = result.filter((b) => b.category === category);
  }

  if (search && search.trim().length > 0) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.shortIntro.toLowerCase().includes(q) ||
        b.keywords.some((kw) => kw.toLowerCase().includes(q))
    );
  }

  return result;
}

export async function prepareCheckoutDraft(
  formData: CheckoutFormData,
  subtotal: number
): Promise<{ draftReference: string; payload: CheckoutFormData; subtotal: number }> {
  return Promise.resolve({
    draftReference: `DRAFT-JANAKI-${Date.now().toString().slice(-6)}`,
    payload: formData,
    subtotal
  });
}
