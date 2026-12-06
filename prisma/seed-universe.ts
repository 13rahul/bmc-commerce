/**
 * Seed BMC Universe worlds + designs into commerce DB.
 * Product ids: u:origin/deconstructed → u-origin-deconstructed
 * Demo-available: Featured home tees + liquid-metal-tee + 2 universe SKUs
 */
import { PrismaClient } from '@prisma/client';
import { join } from 'path';
import { pathToFileURL } from 'url';

const prisma = new PrismaClient();
const SITE = process.env.BMC_SITE_ORIGIN || 'https://beardmancompany.com';
const ROOT = join(__dirname, '..', '..', 'newbeardmancompany-site', 'site');

function pid(id: string) {
  return id.replace(/^u:/, 'u-').replace(/\//g, '-');
}

async function main() {
  const mod = await import(pathToFileURL(join(ROOT, 'universe-data.js')).href);
  const worlds = mod.worlds as { id: string; no: string; name: string; line: string }[];
  const products = mod.uproducts as {
    id: string;
    collection: string;
    slug: string;
    name: string;
    tagline: string;
    colour: string;
    colourways: {
      name: string;
      hex: string;
      fits: Record<string, { front?: { src: string }; back?: { src: string } }>;
    }[];
  }[];

  for (const w of worlds) {
    await prisma.collection.upsert({
      where: { id: w.id },
      create: {
        id: w.id,
        no: w.no,
        name: w.name,
        palette: JSON.stringify(['#101612', '#F47721', '#F4F0E6']),
        line: w.line,
      },
      update: { no: w.no, name: w.name, line: w.line },
    });
  }

  for (const p of products) {
    const id = pid(p.id);
    const cw0 = p.colourways?.[0];
    const fit = cw0?.fits?.Oversized || Object.values(cw0?.fits || {})[0];
    const front = fit?.front?.src ? `${SITE}/${fit.front.src}` : null;
    const back = fit?.back?.src ? `${SITE}/${fit.back.src}` : null;

    await prisma.product.upsert({
      where: { id },
      create: {
        id,
        slug: id,
        sku: `BMC-U-${p.collection.slice(0, 3).toUpperCase()}-${p.slug.slice(0, 8).toUpperCase()}`,
        name: p.name,
        category: 'streetwear',
        type: 'Oversized T-Shirt',
        status: 'coming-soon',
        concept: true,
        featured: false,
        frontImage: front,
        backImage: back,
        alt: `${p.name} — ${p.colour}`,
        copy: p.tagline,
        collectionId: p.collection,
      },
      update: {
        name: p.name,
        frontImage: front,
        backImage: back,
        copy: p.tagline,
        collectionId: p.collection,
      },
    });

    await prisma.productVariant.deleteMany({ where: { productId: id } });
    const colourways = p.colourways?.length ? p.colourways : [{ name: p.colour || 'Default', hex: '#141414', fits: {} }];
    const sizes = ['S', 'M', 'L', 'XL'];
    for (const cw of colourways) {
      const f = cw.fits?.Oversized || Object.values(cw.fits || {})[0];
      const img = f?.front?.src ? `${SITE}/${f.front.src}` : front;
      for (const size of sizes) {
        await prisma.productVariant.create({
          data: {
            productId: id,
            name: cw.name,
            hex: cw.hex,
            image: img,
            ready: !!img,
            size,
            price: 0,
            stock: 0,
            sku: `${id}-${cw.name.replace(/\s+/g, '').slice(0, 6)}-${size}`.toUpperCase(),
          },
        });
      }
    }
  }

  // Demo buyables for local solid flow — Featured home tees + universe samples
  const demos = [
    { id: 'liquid-metal-tee', price: 249900, stock: 25 },
    { id: 'cosmic-drive', price: 239900, stock: 20 },
    { id: 'geometric-mineral', price: 229900, stock: 20 },
    { id: 'elemental-terrain', price: 239900, stock: 20 },
    { id: 'desert-nomad', price: 219900, stock: 25 },
    { id: 'arctic-expedition', price: 219900, stock: 25 },
    { id: 'speedometer', price: 229900, stock: 20 },
    { id: 'u-origin-deconstructed', price: 229900, stock: 20 },
    { id: 'u-ignite-orbit', price: 239900, stock: 15 },
  ];

  for (const d of demos) {
    const exists = await prisma.product.findUnique({ where: { id: d.id } });
    if (!exists) continue;
    await prisma.product.update({ where: { id: d.id }, data: { status: 'available', concept: false } });
    await prisma.productVariant.updateMany({
      where: { productId: d.id },
      data: { price: d.price, stock: d.stock, ready: true },
    });
  }

  const avail = await prisma.product.count({ where: { status: 'available' } });
  console.log(`Universe seeded. Available products: ${avail}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
