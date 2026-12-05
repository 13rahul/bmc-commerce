import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const category = searchParams.get('category');
  const collection = searchParams.get('collection');
  const featured = searchParams.get('featured');

  const products = await prisma.product.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(category ? { category } : {}),
      ...(collection ? { collectionId: collection } : {}),
      ...(featured === '1' ? { featured: true } : {}),
    },
    include: {
      collection: true,
      variants: true,
    },
    orderBy: { name: 'asc' },
  });

  return NextResponse.json({ products });
}
