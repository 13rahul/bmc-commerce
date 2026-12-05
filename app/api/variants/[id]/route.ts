import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { isAdmin } from '@/lib/auth';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await ctx.params;
  const body = await req.json();
  const variant = await prisma.productVariant.update({
    where: { id },
    data: {
      ...(body.price != null ? { price: Number(body.price) } : {}),
      ...(body.stock != null ? { stock: Number(body.stock) } : {}),
      ...(body.ready != null ? { ready: !!body.ready } : {}),
      ...(body.size != null ? { size: body.size } : {}),
    },
  });
  return NextResponse.json({ variant });
}
