import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { handleCmsApiError, revalidateStorefrontPaths } from '@/lib/apiUtils';
import { deleteProduct, updateProduct } from '@/lib/cmsStore';
import { Product } from '@/types/store';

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
    const patch = (await request.json()) as Partial<Product>;
    const updated = await updateProduct(id, patch);
    if (!updated) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    revalidateStorefrontPaths([`/product/${updated.slug}`]);
    return NextResponse.json({ product: updated });
  } catch (err) {
    return handleCmsApiError(err, 'Failed to update product.');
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
    const deleted = await deleteProduct(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    revalidateStorefrontPaths();
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return handleCmsApiError(err, 'Failed to delete product.');
  }
}
