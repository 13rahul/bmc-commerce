import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'fs';
import { join } from 'path';

const prisma = new PrismaClient();
const P = process.env.BMC_ASSET_BASE || 'https://beardmancompany.com/assets/hq/';

type Colourway = { name: string; hex: string; img?: string | null; ready?: boolean };
type CatProduct = {
  id: string;
  sku: string;
  name: string;
  category: string;
  type: string;
  collection: string;
  status?: string;
  concept?: boolean;
  featured?: boolean;
  front?: string | null;
  back?: string | null;
  alt?: string;
  copy?: string;
  size?: string;
  colourways?: Colourway[];
  artOnly?: boolean;
};

async function loadCatalogue(): Promise<{ collections: Record<string, { no: string; name: string; palette: string[]; line: string }>; products: CatProduct[] }> {
  // Parse the live site catalogue via a Node-friendly eval of exported literals is brittle;
  // instead duplicate seed from a JSON dump we generate from known structure.
  const seedPath = join(__dirname, 'catalogue.seed.json');
  return JSON.parse(readFileSync(seedPath, 'utf8'));
}

async function main() {
  const { collections, products } = await loadCatalogue();

  for (const [id, c] of Object.entries(collections)) {
    await prisma.collection.upsert({
      where: { id },
      create: { id, no: c.no, name: c.name, palette: JSON.stringify(c.palette), line: c.line },
      update: { no: c.no, name: c.name, palette: JSON.stringify(c.palette), line: c.line },
    });
  }

  for (const p of products) {
    if (!p.id || p.artOnly) continue;
    const front = p.front ? p.front.replace(/^assets\/hq\//, P) : null;
    const back = p.back ? p.back.replace(/^assets\/hq\//, P) : null;

    await prisma.product.upsert({
      where: { id: p.id },
      create: {
        id: p.id,
        slug: p.id,
        sku: p.sku,
        name: p.name,
        category: p.category,
        type: p.type,
        status: p.status || 'coming-soon',
        concept: p.concept ?? true,
        featured: !!p.featured,
        frontImage: front,
        backImage: back,
        alt: p.alt || null,
        copy: p.copy || null,
        sizeLabel: p.size || null,
        collectionId: p.collection,
      },
      update: {
        name: p.name,
        category: p.category,
        type: p.type,
        status: p.status || 'coming-soon',
        featured: !!p.featured,
        frontImage: front,
        backImage: back,
        alt: p.alt || null,
        copy: p.copy || null,
        sizeLabel: p.size || null,
        collectionId: p.collection,
      },
    });

    // Never wipe variants that are linked to orders (live DB safe).
    await prisma.productVariant.deleteMany({
      where: { productId: p.id, orderItems: { none: {} } },
    });

    const colourways = p.colourways?.length
      ? p.colourways
      : [{ name: 'Default', hex: '#111', img: p.front, ready: !!p.front }];

    const sizes = p.category === 'streetwear' ? ['S', 'M', 'L', 'XL'] : ['One Size'];
    const remaining = await prisma.productVariant.findMany({
      where: { productId: p.id },
      select: { name: true, size: true },
    });
    const have = new Set(remaining.map((v) => `${v.name}::${v.size || 'One Size'}`));

    for (const cw of colourways) {
      for (const size of sizes) {
        const key = `${cw.name}::${size}`;
        if (have.has(key)) continue;
        await prisma.productVariant.create({
          data: {
            productId: p.id,
            name: cw.name,
            hex: cw.hex,
            image: cw.img ? String(cw.img).replace(/^assets\/hq\//, P) : front,
            ready: !!cw.ready || !!cw.img,
            size,
            price: 0,
            stock: 0,
            sku: `${p.sku}-${cw.name.replace(/\s+/g, '').slice(0, 8).toUpperCase()}-${size}`,
          },
        });
      }
    }
  }

  // Demo shop: open featured drops with buyable variants
  const demoPrices: Record<string, number> = {
    'liquid-metal-tee': 249900,
    'cosmic-drive': 249900,
    'geometric-mineral': 229900,
    'elemental-terrain': 249900,
    'desert-nomad': 219900,
    'arctic-expedition': 249900,
    'nature-abstract': 219900,
    speedometer: 199900,
    'beard-balm': 89900,
    'beard-oil': 99900,
  };

  for (const [id, price] of Object.entries(demoPrices)) {
    const exists = await prisma.product.findUnique({ where: { id } });
    if (!exists) continue;
    await prisma.product.update({
      where: { id },
      data: { status: 'available', concept: false },
    });
    const readyVariant = await prisma.productVariant.findFirst({
      where: { productId: id, OR: [{ image: { not: null } }, { ready: true }] },
      orderBy: { name: 'asc' },
    });
    if (readyVariant) {
      await prisma.productVariant.updateMany({
        where: { productId: id, name: readyVariant.name },
        data: { price, stock: 25, ready: true },
      });
    } else {
      await prisma.productVariant.updateMany({
        where: { productId: id },
        data: { price, stock: 25, ready: true },
      });
    }
  }

  const email = process.env.ADMIN_EMAIL || 'admin@beardmancompany.com';
  const password = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
  await prisma.user.upsert({
    where: { email },
    create: { email, password, name: 'BMC Admin', role: 'admin' },
    update: { password, role: 'admin' },
  });

  const customerEmail = process.env.DEMO_CUSTOMER_EMAIL || 'customer@beardmancompany.com';
  const customerPassword = await bcrypt.hash(process.env.DEMO_CUSTOMER_PASSWORD || 'Customer8807!', 10);
  await prisma.user.upsert({
    where: { email: customerEmail },
    create: {
      email: customerEmail,
      password: customerPassword,
      name: 'Demo Customer',
      role: 'user',
    },
    update: { password: customerPassword, role: 'user', name: 'Demo Customer' },
  });

  console.log(`Seeded ${products.length} products. Admin: ${email} · Customer: ${customerEmail}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
