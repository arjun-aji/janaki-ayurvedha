import { BlogArticle, Product, SiteSettings } from '@/types/store';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://janakiayurvedha.example';

export function buildCanonicalUrl(path: string, customCanonical?: string): string {
  if (customCanonical && customCanonical.trim().length > 0) {
    if (customCanonical.startsWith('http://') || customCanonical.startsWith('https://')) {
      return customCanonical.trim();
    }
    const clean = customCanonical.startsWith('/') ? customCanonical : `/${customCanonical}`;
    return `${SITE_URL}${clean}`;
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${cleanPath}`;
}

export function buildOrganizationJsonLd(settings?: SiteSettings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: settings?.name || 'Janaki Ayurvedha Store',
    alternateName: settings?.subtitle || 'Oushadhi',
    url: SITE_URL,
    telephone: settings?.phoneDisplay || '+91 81291 56167',
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings?.location,
      addressLocality: 'Varkala',
      addressRegion: 'Kerala',
      addressCountry: 'IN'
    }
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path)
    }))
  };
}

export function buildProductJsonLd(product: Product) {
  const availability =
    product.status === 'out_of_stock' || product.stockStatus === 'out_of_stock'
      ? 'https://schema.org/OutOfStock'
      : 'https://schema.org/InStock';

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.seo?.metaDescription || product.shortDescription,
    sku: product.sku || product.id,
    image: product.gallery.map((img) => (img.startsWith('http') ? img : `${SITE_URL}${img}`)),
    brand: {
      '@type': 'Brand',
      name: product.brandName
    },
    offers: {
      '@type': 'Offer',
      url: buildCanonicalUrl(`/product/${product.slug}`, product.seo?.canonicalUrl),
      priceCurrency: 'INR',
      price: product.salePrice ?? product.regularPrice ?? product.price,
      availability
    }
  };
}

export function buildArticleJsonLd(article: BlogArticle) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.metaTitle || article.title,
    description: article.metaDescription || article.shortIntro,
    image: article.featuredImage.startsWith('http')
      ? article.featuredImage
      : `${SITE_URL}${article.featuredImage}`,
    datePublished: article.publishedDate,
    dateModified: article.updatedAt,
    author: {
      '@type': 'Person',
      name: article.authorName
    },
    publisher: {
      '@type': 'Organization',
      name: 'Janaki Ayurvedha Store'
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': buildCanonicalUrl(`/blogs/${article.slug}`, article.canonicalUrl)
    }
  };
}

/**
 * Lightweight HTML sanitizer for admin-authored rich article HTML before rendering.
 * Strips script/iframe/object tags and inline event handlers.
 */
export function sanitizeRichHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?>[\s\S]*?<\/object>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}
