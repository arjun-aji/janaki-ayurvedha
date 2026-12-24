import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { handleCmsApiError, revalidateStorefrontPaths } from '@/lib/apiUtils';
import { deleteBrand, updateBrand } from '@/lib/cmsStore';
import { Brand } from '@/types/store';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const patch = (await request.json()) as Partial<Brand>;
    const updated = await updateBrand(id, patch);
    if (!updated) {
      return NextResponse.json({ error: 'Brand not found' }, { status: 404 });
    }
    revalidateStorefrontPaths();
    return NextResponse.json({ brand: updated });
  } catch (err) {
    return handleCmsApiError(err, 'Failed to update brand.');
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const deleted = await deleteBrand(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Brand not found' }, { status: 404 });
    }
    revalidateStorefrontPaths();
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return handleCmsApiError(err, 'Failed to delete brand.');
  }
}
