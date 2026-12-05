import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { getSession, isAdmin } from '@/lib/auth';

const itemSchema = z.object({
  variantId: z.string(),
  quantity: z.number().int().min(1),
});

const orderSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  lastname: z.string().optional(),
  phone: z.string().min(8),
  address: z.string().min(3),
  apartment: z.string().optional(),
  city: z.string().min(1),
  state: z.string().optional(),
  postalCode: z.string().min(4),
  country: z.string().default('IN'),
  orderNotice: z.string().optional(),
  items: z.array(itemSchema).min(1),
});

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

  const orders = await prisma.order.findMany({
    where: { OR: [{ userId: session.user.id }, { email: session.user.email || undefined }] },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const body = orderSchema.parse(await req.json());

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
      if (v.stock < item.quantity) {
        return NextResponse.json({ error: `Not enough stock for ${v.product.name}` }, { status: 400 });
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
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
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

    return NextResponse.json({ order }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Could not create order' }, { status: 500 });
  }
}
