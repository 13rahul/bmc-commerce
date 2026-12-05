import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { getSession, isAdmin } from '@/lib/auth';

type Ctx = { params: Promise<{ id: string }> };

const statusSchema = z.object({
  status: z.enum(['pending', 'paid', 'packing', 'shipped', 'delivered', 'cancelled']),
});

export async function GET(_req: Request, ctx: Ctx) {
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const admin = await isAdmin();
  if (!admin && order.userId !== session.user.id && order.email !== session.user.email) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return NextResponse.json({ order });
}

export async function PATCH(req: Request, ctx: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await ctx.params;
  try {
    const body = statusSchema.parse(await req.json());
    const order = await prisma.order.update({
      where: { id },
      data: { status: body.status },
      include: { items: true },
    });
    return NextResponse.json({ order });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.flatten() }, { status: 400 });
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}
