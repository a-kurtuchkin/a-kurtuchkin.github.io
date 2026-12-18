import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(scriptsDir, '..');
const srcDir = path.join(siteDir, 'src');
const distDir = path.join(siteDir, 'dist');

await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });

for (const file of ['index.html', '404.html', 'privacy.html', 'partners.html', 'sitemap.xml', 'robots.txt', 'CNAME', 'yandex_422e48c3526ba99c.html']) {
  await cp(path.join(srcDir, file), path.join(distDir, file));
}

await cp(path.join(srcDir, 'assets'), path.join(distDir, 'assets'), {
  recursive: true,
  filter: (source) => !source.endsWith(`${path.sep}input.css`)
});

await writeFile(path.join(distDir, '.nojekyll'), '');

console.log('HTML and static assets copied to dist.');
