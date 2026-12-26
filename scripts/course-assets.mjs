import { readFile, readdir, writeFile } from 'node:fs/promises';
import { sep } from 'node:path';
import { createHash } from 'node:crypto';

// The manifest describes the actual static deployment, not a hand-maintained list.
const files = (await readdir('out', { recursive: true })).map(file => file.split(sep).join('/')).sort();
const assets = files.filter(file =>
  /^_next\/static\/(chunks\/.*\.(js|css)|media\/.*\.woff2)$/.test(file) ||
  /^(?:__next\.|(?:(?:docs(?:\/ch\d+)?|practice|formulas|mistakes|about)\/)?__next\..+\.txt$)/.test(file) ||
  /^avatars\/.*\.(jpg|jpeg|png|webp)$/.test(file) ||
  /^images\/.*\.(jpg|jpeg|png|webp)$/.test(file) ||
  file === 'api/search',
);
if (!assets.includes('api/search') || !assets.some(path => path.startsWith('docs/ch01/'))) {
  throw new Error('Missing course data in static export');
}
const routes = ['/', '/practice', '/formulas', '/mistakes', '/about', '/docs', ...Array.from({ length: 9 }, (_, i) => `/docs/ch0${i + 1}`)];
const manifest = {
  version: createHash('sha256').update(assets.map(path => '/' + path).join('\n')).digest('hex').slice(0, 16),
  assets: [...routes, ...assets.map(path => '/' + path)],
};
await writeFile('out/course-assets.json', JSON.stringify(manifest));
const worker = await readFile('public/course-sw.js', 'utf8');
await writeFile('out/course-sw.js', worker.replaceAll('__COURSE_VERSION__', manifest.version));
console.log(`Course preloader: ${assets.length} resources, version ${manifest.version}`);
