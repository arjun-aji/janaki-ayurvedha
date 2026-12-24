import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { handleCmsApiError, revalidateStorefrontPaths } from '@/lib/apiUtils';
import { deleteBlog, updateBlog } from '@/lib/cmsStore';
import { BlogArticle } from '@/types/store';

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
    const patch = (await request.json()) as Partial<BlogArticle>;
    const updated = await updateBlog(id, patch);
    if (!updated) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }
    revalidateStorefrontPaths([`/blogs/${updated.slug}`]);
    return NextResponse.json({ blog: updated });
  } catch (err) {
    return handleCmsApiError(err, 'Failed to update article.');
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
    const deleted = await deleteBlog(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }
    revalidateStorefrontPaths();
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return handleCmsApiError(err, 'Failed to delete article.');
  }
}
