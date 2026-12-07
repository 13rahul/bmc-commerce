import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { getSession, isAdmin } from '@/lib/auth';
import { mintCheckoutToken } from '@/lib/checkout-token';
import { backfillGuestOrders, customerOrderWhere } from '@/lib/orders-access';
import { checkRateLimit, clientIp } from '@/lib/rate-limit';

const itemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
});

const orderSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(80),
  lastname: z.string().max(80).optional(),
  phone: z.string().min(8).max(20),
  address: z.string().min(3).max(200),
  apartment: z.string().max(120).optional(),
  city: z.string().min(1).max(80),
  state: z.string().max(80).optional(),
  postalCode: z.string().min(4).max(12),
  country: z.string().default('IN'),
  orderNotice: z.string().max(500).optional(),
  items: z.array(itemSchema).min(1).max(30),
});

function mergeItems(items: { variantId: string; quantity: number }[]) {
  const map = new Map<string, number>();
  for (const i of items) {
    map.set(i.variantId, (map.get(i.variantId) || 0) + i.quantity);
  }
  return [...map.entries()].map(([variantId, quantity]) => ({ variantId, quantity }));
}

export async function GET() {
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (await isAdmin()) {
    const orders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return NextResponse.json({ orders });
  }

  const email = (session.user.email || '').toLowerCase().trim();
  await backfillGuestOrders(session.user.id, email);
  const where = await customerOrderWhere(session.user.id, email);
  const orders = await prisma.order.findMany({
    where,
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    const limited = checkRateLimit(`order:${ip}`, 20, 60 * 60 * 1000);
    if (!limited.ok) {
      return NextResponse.json({ error: 'Too many orders. Try later.' }, { status: 429 });
    }

    const session = await getSession();
    const raw = orderSchema.parse(await req.json());
    const body = {
      ...raw,
      email: raw.email.toLowerCase().trim(),
      items: mergeItems(raw.items),
    };

    const variants = await prisma.productVariant.findMany({
      where: { id: { in: body.items.map((i) => i.variantId) } },
      include: { product: true },
    });
    if (variants.length !== body.items.length) {
      return NextResponse.json({ error: 'Invalid variant in cart' }, { status: 400 });
    }

    for (const item of body.items) {
      const v = variants.find((x) => x.id === item.variantId)!;
      if (v.product.status !== 'available') {
        return NextResponse.json({ error: `${v.product.name} is not available` }, { status: 400 });
      }
      if (!v.ready) {
        return NextResponse.json({ error: `${v.product.name} variant is not ready` }, { status: 400 });
      }
      if (v.price <= 0) {
        return NextResponse.json({ error: `Price not set for ${v.product.name}` }, { status: 400 });
      }
    }

    const total = body.items.reduce((sum, item) => {
      const v = variants.find((x) => x.id === item.variantId)!;
      return sum + v.price * item.quantity;
    }, 0);

    const order = await prisma.$transaction(async (tx) => {
      for (const item of body.items) {
        const updated = await tx.productVariant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          const v = variants.find((x) => x.id === item.variantId)!;
          throw new Error(`STOCK:${v.product.name}`);
        }
      }
      return tx.order.create({
        data: {
          userId: session?.user?.id || null,
          email: body.email,
          name: body.name,
          lastname: body.lastname || '',
          phone: body.phone,
          address: body.address,
          apartment: body.apartment || '',
          city: body.city,
          state: body.state || '',
          postalCode: body.postalCode,
          country: body.country || 'IN',
          orderNotice: body.orderNotice,
          status: 'pending',
          total,
          items: {
            create: body.items.map((item) => {
              const v = variants.find((x) => x.id === item.variantId)!;
              return {
                variantId: item.variantId,
                quantity: item.quantity,
                unitPrice: v.price,
                name: `${v.product.name} — ${v.name}${v.size ? ` / ${v.size}` : ''}`,
              };
            }),
          },
        },
        include: { items: true },
      });
    });

    const checkoutToken = mintCheckoutToken(order.id);
    return NextResponse.json({ order, checkoutToken }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid checkout details' }, { status: 400 });
    }
    if (e instanceof Error && e.message.startsWith('STOCK:')) {
      return NextResponse.json({ error: `Not enough stock for ${e.message.slice(6)}` }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Could not create order' }, { status: 500 });
  }
}
