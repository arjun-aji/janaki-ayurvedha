import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { handleCmsApiError, revalidateStorefrontPaths } from '@/lib/apiUtils';
import { createBrand, getAllBrands, reorderBrands } from '@/lib/cmsStore';
import { Brand } from '@/types/store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get('includeInactive') === 'true';

  if (includeInactive) {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const brands = await getAllBrands(true);
    return NextResponse.json({ brands }, { headers: { 'Cache-Control': 'no-store' } });
  }

  const brands = await getAllBrands(false);
  return NextResponse.json(
    { brands },
    { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } }
  );
}

export async function POST(request: Request) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<Brand>;
    if (!body.name?.trim()) {
      return NextResponse.json({ error: 'Brand name is required.' }, { status: 400 });
    }

    const created = await createBrand({
      slug: body.slug?.trim() || body.name.trim(),
      name: body.name.trim(),
      subtitle: body.subtitle?.trim() || undefined,
      established: body.established?.trim() || undefined,
      origin: body.origin?.trim() || 'Kerala, India',
      description:
        body.description?.trim() ||
        `Authentic Ayurvedic formulations from ${body.name.trim()}.`,
      logoUrl: body.logoUrl?.trim() || undefined,
      order: body.order !== undefined ? Number(body.order) : undefined,
      active: body.active !== undefined ? Boolean(body.active) : true
    });

    revalidateStorefrontPaths();
    return NextResponse.json({ brand: created }, { status: 201 });
  } catch (err) {
    return handleCmsApiError(err, 'Unable to create brand.');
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

    const brands = await reorderBrands(body.orderedIds);
    revalidateStorefrontPaths();
    return NextResponse.json({ brands });
  } catch (err) {
    return handleCmsApiError(err, 'Unable to reorder brands.');
  }
}
