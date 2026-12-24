import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { handleCmsApiError, revalidateStorefrontPaths } from '@/lib/apiUtils';
import {
  createProduct,
  getAllProducts,
  getAllProductSummaries,
  reorderProducts
} from '@/lib/cmsStore';
import { Product } from '@/types/store';

const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120'
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get('includeAll') === 'true';
  const view = searchParams.get('view');

  if (includeAll) {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const products = await getAllProducts(true);
    return NextResponse.json(
      { products },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const products =
    view === 'summary' ? await getAllProductSummaries() : await getAllProducts(false);
  return NextResponse.json({ products }, { headers: PUBLIC_CACHE_HEADERS });
}

export async function POST(request: Request) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<Product>;
    if (!body.name?.trim() || !body.brandId?.trim() || !body.regularPrice) {
      return NextResponse.json(
        { error: 'Product name, brand, and regular price are required.' },
        { status: 400 }
      );
    }

    const created = await createProduct({
      slug: body.slug || body.name,
      name: body.name.trim(),
      shortDescription: body.shortDescription?.trim() || 'Classical Ayurvedic formulation',
      fullDescription: body.fullDescription?.trim(),
      brandId: body.brandId,
      brandName: body.brandName || body.brandId,
      category: body.category?.trim() || 'Ayurvedic Wellness',
      regularPrice: Number(body.regularPrice),
      salePrice: body.salePrice ? Number(body.salePrice) : undefined,
      price: body.salePrice ? Number(body.salePrice) : Number(body.regularPrice),
      stockStatus: body.stockStatus || 'in_stock',
      stockCount: body.stockCount !== undefined ? Number(body.stockCount) : 25,
      weightQuantity: body.weightQuantity?.trim(),
      weightGrams:
        body.weightGrams !== undefined && body.weightGrams !== null
          ? Number(body.weightGrams) || undefined
          : undefined,
      lengthCm:
        body.lengthCm !== undefined && body.lengthCm !== null
          ? Number(body.lengthCm) || undefined
          : undefined,
      widthCm:
        body.widthCm !== undefined && body.widthCm !== null
          ? Number(body.widthCm) || undefined
          : undefined,
      heightCm:
        body.heightCm !== undefined && body.heightCm !== null
          ? Number(body.heightCm) || undefined
          : undefined,
      sku: body.sku?.trim(),
      status: body.status || 'active',
      featured: Boolean(body.featured),
      bestseller: Boolean(body.bestseller),
      popularity: body.popularity ?? 80,
      image: body.image?.trim() || '',
      gallery: Array.isArray(body.gallery)
        ? body.gallery.filter(Boolean)
        : body.image?.trim()
        ? [body.image.trim()]
        : [],
      variants: body.variants || [],
      mainIngredients: body.mainIngredients?.trim(),
      ingredientsDetails: body.ingredientsDetails || [],
      indications: body.indications?.trim(),
      directionsForUsage: body.directionsForUsage?.trim(),
      storageInstructions: body.storageInstructions?.trim(),
      presentation: body.presentation?.trim(),
      classicalReference: body.classicalReference?.trim(),
      precautions: body.precautions?.trim(),
      additionalInfo: body.additionalInfo?.trim(),
      manufacturerInfo: body.manufacturerInfo?.trim(),
      seo: body.seo,
      enableEducationalArticle: Boolean(body.enableEducationalArticle),
      associatedBlogId: body.associatedBlogId || undefined,
      isPlaceholderInfo: Boolean(body.isPlaceholderInfo)
    });

    revalidateStorefrontPaths([`/product/${created.slug}`]);
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    return handleCmsApiError(err, 'Unable to create product.');
  }
}

export async function PUT(request: Request) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { orderedIds?: string[] };
    if (!Array.isArray(body.orderedIds) || body.orderedIds.length === 0) {
      return NextResponse.json(
        { error: 'orderedIds array is required.' },
        { status: 400 }
      );
    }
    const products = await reorderProducts(body.orderedIds);
    revalidateStorefrontPaths();
    return NextResponse.json({ products });
  } catch (err) {
    return handleCmsApiError(err, 'Unable to reorder products.');
  }
}
