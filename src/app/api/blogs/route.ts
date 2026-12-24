import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { handleCmsApiError, revalidateStorefrontPaths } from '@/lib/apiUtils';
import { createBlog, getAllBlogs } from '@/lib/cmsStore';
import { BlogArticle } from '@/types/store';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeDrafts = searchParams.get('includeDrafts') === 'true';

  if (includeDrafts) {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const blogs = await getAllBlogs(true);
    return NextResponse.json({ blogs }, { headers: { 'Cache-Control': 'no-store' } });
  }

  const blogs = await getAllBlogs(false);
  return NextResponse.json(
    { blogs },
    { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } }
  );
}

export async function POST(request: Request) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<BlogArticle>;
    if (!body.title?.trim() || !body.content?.trim()) {
      return NextResponse.json(
        { error: 'Blog title and article content are required.' },
        { status: 400 }
      );
    }

    const created = await createBlog({
      title: body.title.trim(),
      slug: body.slug?.trim() || body.title.trim(),
      category: body.category?.trim() || 'Ayurveda Knowledge',
      featuredImage:
        body.featuredImage?.trim() ||
        'https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/ayurveda-way.jpg',
      shortIntro:
        body.shortIntro?.trim() ||
        'Educational guide prepared by Janaki Ayurvedha Store.',
      content: body.content,
      keywords: Array.isArray(body.keywords) ? body.keywords : [],
      metaTitle: body.metaTitle?.trim() || body.title.trim(),
      metaDescription:
        body.metaDescription?.trim() ||
        body.shortIntro?.trim() ||
        body.title.trim(),
      canonicalUrl: body.canonicalUrl?.trim() || undefined,
      authorName: body.authorName?.trim() || 'Janaki Ayurvedha Editorial Desk',
      publishedDate: body.publishedDate || new Date().toISOString().slice(0, 10),
      status: body.status === 'published' ? 'published' : 'draft',
      relatedProductIds: Array.isArray(body.relatedProductIds) ? body.relatedProductIds : []
    });

    revalidateStorefrontPaths([`/blogs/${created.slug}`]);
    return NextResponse.json({ blog: created }, { status: 201 });
  } catch (err) {
    return handleCmsApiError(err, 'Unable to create article.');
  }
}
