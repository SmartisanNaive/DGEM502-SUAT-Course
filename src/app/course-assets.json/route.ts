import { readFile } from 'node:fs/promises';
import { source } from '@/lib/source';

// Development has no out/ directory yet. Serve the same content manifest that
// next build generates for the static deployment.
export async function GET() {
  let manifest = { version: 'development', assets: ['/', '/practice', '/formulas', '/mistakes', '/about', ...source.getPages().map(page => page.url)] };
  if (process.env.NODE_ENV !== 'development') {
    try {
      manifest = JSON.parse(await readFile('out/course-assets.json', 'utf8'));
    } catch {}
  }
  return Response.json(manifest, { headers: { 'Cache-Control': 'no-store' } });
}

export const dynamic = 'force-static';
export const revalidate = false;
