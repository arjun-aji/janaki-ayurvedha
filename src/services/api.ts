import { BlogArticle, Brand, CartItem, CheckoutFormData, Order, Product } from '@/types/store';

export interface ProductQueryParams {
  brandId?: string;
  search?: string;
  maxPrice?: number;
  sortBy?: 'popularity' | 'price-asc' | 'price-desc';
}

const CLIENT_CACHE_TTL_MS = 60_000;

let cachedProducts: { data: Product[]; expiresAt: number } | null = null;
let inflightProducts: Promise<Product[]> | null = null;

async function getClientProductSummaries(): Promise<Product[]> {
  if (typeof window === 'undefined') return [];
  if (cachedProducts && Date.now() < cachedProducts.expiresAt) {
    return cachedProducts.data;
  }
  if (inflightProducts) return inflightProducts;

  inflightProducts = fetch('/api/products?view=summary')
    .then(async (res) => {
      if (!res.ok) return [];
      const data = (await res.json()) as { products?: Product[] };
      const list = Array.isArray(data.products) ? data.products : [];
      cachedProducts = { data: list, expiresAt: Date.now() + CLIENT_CACHE_TTL_MS };
      return list;
    })
    .catch(() => [])
    .finally(() => {
      inflightProducts = null;
    });

  return inflightProducts;
}

export function filterAndSortProducts(
  source: Product[],
  params: ProductQueryParams = {}
): Product[] {
  let result = source;

  if (params.brandId && params.brandId !== 'all') {
    result = result.filter((p) => p.brandId === params.brandId);
  }

  if (params.search && params.search.trim().length > 0) {
    const q = params.search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.shortDescription || '').toLowerCase().includes(q) ||
        (p.brandName || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
    );
  }

  if (typeof params.maxPrice === 'number') {
    result = result.filter((p) => (p.price ?? 0) <= params.maxPrice!);
  }

  const sorted = [...result];
  if (params.sortBy === 'price-asc') {
    sorted.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
  } else if (params.sortBy === 'price-desc') {
    sorted.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  } else {
    sorted.sort(
      (a, b) =>
        (a.order ?? 999999) - (b.order ?? 999999) ||
        (b.popularity ?? 0) - (a.popularity ?? 0)
    );
  }

  return sorted;
}

export async function fetchBrands(): Promise<Brand[]> {
  if (typeof window === 'undefined') return [];
  try {
    const res = await fetch('/api/brands');
    if (!res.ok) return [];
    const data = (await res.json()) as { brands?: Brand[] };
    return Array.isArray(data.brands) ? data.brands : [];
  } catch {
    return [];
  }
}

export async function fetchProducts(params: ProductQueryParams = {}): Promise<Product[]> {
  const list = await getClientProductSummaries();
  return filterAndSortProducts(list, params);
}

export async function fetchBlogs(category?: string, search?: string): Promise<BlogArticle[]> {
  let result: BlogArticle[] = [];

  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/blogs');
      if (res.ok) {
        const data = (await res.json()) as { blogs?: BlogArticle[] };
        if (Array.isArray(data.blogs)) {
          result = data.blogs;
        }
      }
    } catch {
      return [];
    }
  }

  if (category && category !== 'all') {
    result = result.filter((b) => b.category === category);
  }

  if (search && search.trim().length > 0) {
    const q = search.trim().toLowerCase();
    result = result.filter(
      (b) =>
        (b.title || '').toLowerCase().includes(q) ||
        (b.shortIntro || '').toLowerCase().includes(q) ||
        (b.keywords || []).some((kw) => kw.toLowerCase().includes(q))
    );
  }

  return result;
}

export async function submitStoreOrder(
  formData: CheckoutFormData,
  items: CartItem[]
): Promise<Order> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...formData, items })
  });
  const data = (await res.json()) as { order?: Order; error?: string };
  if (!res.ok || !data.order) {
    throw new Error(data.error || 'Unable to place order');
  }
  return data.order;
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
