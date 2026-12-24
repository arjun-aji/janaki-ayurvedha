import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

const DEFAULT_REVALIDATE_PATHS = ['/', '/shop', '/about', '/contact', '/blogs'];

/** Revalidates affected Next.js storefront routes after CMS mutations without throwing. */
export function revalidateStorefrontPaths(extraPaths: string[] = []): void {
  try {
    revalidatePath('/', 'layout');
    for (const p of [...DEFAULT_REVALIDATE_PATHS, ...extraPaths]) {
      revalidatePath(p);
    }
  } catch {
    // Ignore when executed outside a standard Next.js request context
  }
}

/** Extracts an actionable HTTP error response for CMS API mutations. */
export function handleCmsApiError(err: unknown, fallbackMessage: string) {
  const message = err instanceof Error ? err.message : '';
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? (err as { code?: number | string }).code
      : undefined;

  if (code === 11000 || /duplicate key/i.test(message)) {
    return NextResponse.json(
      { error: 'A record with that slug or ID already exists. Please use a unique slug.' },
      { status: 409 }
    );
  }

  if (
    /mongo|topology|socket|timeout|network|ECONN|ENOTFOUND|server selection/i.test(message)
  ) {
    return NextResponse.json(
      { error: 'Temporary database connection hiccup. Please try saving again.' },
      { status: 503 }
    );
  }

  return NextResponse.json(
    { error: message || fallbackMessage },
    { status: 400 }
  );
}
