import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { createRazorpayOrder, getRazorpayKeyId, razorpayConfigured } from '@/lib/razorpay';

const schema = z.object({
  orderId: z.string().min(1),
});

export async function POST(req: Request) {
  if (!razorpayConfigured()) {
    return NextResponse.json(
      { error: 'Razorpay not configured', mode: 'manual' },
      { status: 503 }
    );
  }

  try {
    const { orderId } = schema.parse(await req.json());
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    if (order.status === 'paid' || order.status === 'cancelled') {
      return NextResponse.json({ error: `Order is ${order.status}` }, { status: 400 });
    }

    const rz = await createRazorpayOrder({
      amountPaise: order.total,
      receipt: order.id,
      notes: { email: order.email, bmcOrderId: order.id },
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
      description: `Order ${order.id}`,
      prefill: { name: `${order.name} ${order.lastname}`.trim(), email: order.email, contact: order.phone },
    });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.flatten() }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: 'Could not start payment' }, { status: 500 });
  }
}
