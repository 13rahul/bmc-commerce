import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { isAdmin } from '@/lib/auth';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const product = await prisma.product.findFirst({
    where: { OR: [{ id }, { slug: id }, { sku: id }] },
    include: { collection: true, variants: true },
  });
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ product });
}

export async function PATCH(req: Request, ctx: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await ctx.params;
  const body = await req.json();
  const product = await prisma.product.update({
    where: { id },
    data: {
      ...(body.status != null ? { status: body.status } : {}),
      ...(body.featured != null ? { featured: !!body.featured } : {}),
      ...(body.name != null ? { name: body.name } : {}),
      ...(body.copy != null ? { copy: body.copy } : {}),
    },
    include: { variants: true, collection: true },
  });
  return NextResponse.json({ product });
}
