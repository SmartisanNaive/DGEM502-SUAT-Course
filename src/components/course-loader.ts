export type CourseManifest = { version: string; assets: string[] };
export type CourseProgress = { completed: number; total: number; failed: number };

export async function prepareCourse(onProgress?: (progress: CourseProgress) => void) {
  const response = await fetch('/course-assets.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error('课程资源清单不可用');
  const manifest: CourseManifest = await response.json();
  const cache = await caches.open(`dgem502-course-${manifest.version}`);
  let completed = 0;
  let failed = 0;
  await Promise.all(manifest.assets.map(async url => {
    try {
      const cached = await cache.match(url);
      if (!cached) {
        const response = await fetch(url, { cache: 'force-cache' });
        if (!response.ok) throw new Error(url);
        await cache.put(url, response.clone());
      }
      completed++;
    } catch { failed++; }
    onProgress?.({ completed: completed + failed, total: manifest.assets.length, failed });
  }));
  if (failed) throw new Error(`${failed} course resources could not be cached`);
  if ('serviceWorker' in navigator) {
    try { await navigator.serviceWorker.register('/course-sw.js'); } catch {}
  }
  return { completed, failed, version: manifest.version };
}
