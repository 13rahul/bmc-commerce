import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { createRazorpayOrder, getRazorpayKeyId, razorpayConfigured } from '@/lib/razorpay';
import { authorizeOrderPayment } from '@/lib/payment-auth';
import { checkRateLimit, clientIp } from '@/lib/rate-limit';

const schema = z.object({
  orderId: z.string().min(1),
  checkoutToken: z.string().optional(),
});

export async function POST(req: Request) {
  if (!razorpayConfigured()) {
    return NextResponse.json({ error: 'Razorpay not configured', mode: 'manual' }, { status: 503 });
  }

  try {
    const ip = clientIp(req);
    const limited = checkRateLimit(`pay-create:${ip}`, 30, 60 * 60 * 1000);
    if (!limited.ok) {
      return NextResponse.json({ error: 'Too many payment attempts' }, { status: 429 });
    }

    const { orderId, checkoutToken } = schema.parse(await req.json());
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    if (!(await authorizeOrderPayment(order, checkoutToken))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (order.status === 'paid' || order.status === 'cancelled') {
      return NextResponse.json({ error: `Order is ${order.status}` }, { status: 400 });
    }

    const rz = await createRazorpayOrder({
      amountPaise: order.total,
      receipt: order.id,
      notes: { bmcOrderId: order.id },
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { razorpayOrderId: rz.id },
    });

    return NextResponse.json({
      keyId: getRazorpayKeyId(),
      razorpayOrderId: rz.id,
      amount: rz.amount,
      currency: rz.currency,
      orderId: order.id,
      name: 'Beard Man Company',
      description: `Order ${order.id.slice(-10).toUpperCase()}`,
      prefill: {
        name: `${order.name} ${order.lastname}`.trim(),
        email: order.email,
        contact: order.phone,
      },
    });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: 'Could not start payment' }, { status: 500 });
  }
}
