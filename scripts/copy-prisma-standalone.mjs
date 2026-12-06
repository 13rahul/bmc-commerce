import { cpSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const root = process.cwd();
const standalone = join(root, '.next', 'standalone');
const targetNm = join(standalone, 'node_modules');

if (!existsSync(standalone)) {
  console.log('No .next/standalone — skip prisma copy');
  process.exit(0);
}

mkdirSync(targetNm, { recursive: true });

for (const name of ['.prisma', '@prisma']) {
  const from = join(root, 'node_modules', name);
  const to = join(targetNm, name);
  if (!existsSync(from)) {
    console.warn('missing', from);
    continue;
  }
  cpSync(from, to, { recursive: true });
  console.log('copied', name, '-> standalone/node_modules');
}

const staticFrom = join(root, '.next', 'static');
const staticTo = join(standalone, '.next', 'static');
if (existsSync(staticFrom)) {
  mkdirSync(join(standalone, '.next'), { recursive: true });
  cpSync(staticFrom, staticTo, { recursive: true });
  console.log('copied .next/static -> standalone');
}

const publicFrom = join(root, 'public');
const publicTo = join(standalone, 'public');
if (existsSync(publicFrom)) {
  cpSync(publicFrom, publicTo, { recursive: true });
  console.log('copied public -> standalone');
}
