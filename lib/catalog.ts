import prisma from '@/lib/db';
import { mediaUrl } from '@/lib/media';

export async function getShopProducts(opts?: { featured?: boolean; status?: string }) {
  const products = await prisma.product.findMany({
    where: {
      ...(opts?.featured ? { featured: true } : {}),
      ...(opts?.status ? { status: opts.status } : { status: { in: ['available', 'coming-soon'] } }),
    },
    include: { collection: true, variants: true },
    orderBy: [{ featured: 'desc' }, { name: 'asc' }],
  });

  return products.map(shapeProduct);
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: { OR: [{ id: slug }, { slug }] },
    include: { collection: true, variants: true },
  });
  return product ? shapeProduct(product) : null;
}

export async function getCollections() {
  return prisma.collection.findMany({
    orderBy: { no: 'asc' },
    include: { _count: { select: { products: true } } },
  });
}

function shapeProduct<
  T extends {
    frontImage: string | null;
    backImage: string | null;
    variants: { image: string | null; price: number; stock: number; ready: boolean }[];
  },
>(product: T) {
  const prices = product.variants.filter((v) => v.price > 0).map((v) => v.price);
  const fromPrice = prices.length ? Math.min(...prices) : 0;
  const buyable = product.variants.some((v) => v.ready && v.stock > 0 && v.price > 0);

  return {
    ...product,
    frontImage: mediaUrl(product.frontImage),
    backImage: mediaUrl(product.backImage),
    variants: product.variants.map((v) => ({ ...v, image: mediaUrl(v.image) })),
    fromPrice,
    buyable,
  };
}
