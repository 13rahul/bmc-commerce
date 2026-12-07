import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { getSession, isAdmin } from '@/lib/auth';
import { backfillGuestOrders, customerOrderWhere } from '@/lib/orders-access';
import { mintCheckoutToken } from '@/lib/checkout-token';

type Ctx = { params: Promise<{ id: string }> };

const STATUSES = ['pending', 'paid', 'packing', 'shipped', 'delivered', 'cancelled'] as const;
const statusSchema = z.object({
  status: z.enum(STATUSES),
});

const ALLOWED: Record<string, string[]> = {
  pending: ['paid', 'cancelled', 'packing'],
  paid: ['packing', 'cancelled', 'shipped'],
  packing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

export async function GET(_req: Request, ctx: Ctx) {
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const admin = await isAdmin();
  if (!admin) {
    const email = (session.user.email || '').toLowerCase().trim();
    await backfillGuestOrders(session.user.id, email);
    const where = await customerOrderWhere(session.user.id, email);
    const allowed = await prisma.order.findFirst({ where: { AND: [{ id }, where] } });
    if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const checkoutToken = order.status === 'pending' ? mintCheckoutToken(order.id) : null;
  return NextResponse.json({ order, checkoutToken });
}

export async function PATCH(req: Request, ctx: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await ctx.params;
  try {
    const body = statusSchema.parse(await req.json());
    const current = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!current) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const allowed = ALLOWED[current.status] || [];
    if (current.status !== body.status && !allowed.includes(body.status)) {
      return NextResponse.json(
        { error: `Cannot change status from ${current.status} to ${body.status}` },
        { status: 400 }
      );
    }

    const order = await prisma.$transaction(async (tx) => {
      if (body.status === 'cancelled' && current.status !== 'cancelled') {
        for (const item of current.items) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }
      return tx.order.update({
        where: { id },
        data: { status: body.status },
        include: { items: true },
      });
    });

    return NextResponse.json({ order });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.flatten() }, { status: 400 });
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}
