import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { getSiteSettings, updateSiteSettings } from '@/lib/cmsStore';
import { SiteSettings } from '@/types/store';

export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json(
    { settings },
    { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' } }
  );
}

export async function PUT(request: Request) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const patch = (await request.json()) as Partial<SiteSettings>;
    const settings = await updateSiteSettings(patch);
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: 'Unable to update site settings.' }, { status: 400 });
  }
}
