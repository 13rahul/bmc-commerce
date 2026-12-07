import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { isAdmin } from '@/lib/auth';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const category = searchParams.get('category');
  const collection = searchParams.get('collection');
  const featured = searchParams.get('featured');
  const admin = await isAdmin();

  // Public catalogue defaults to buyable + coming-soon; drafts/archived only for admin
  const statusFilter = status
    ? { status }
    : admin
      ? {}
      : { status: { in: ['available', 'coming-soon'] } };

  const products = await prisma.product.findMany({
    where: {
      ...statusFilter,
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
