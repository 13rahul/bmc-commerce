import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { razorpayConfigured, verifyPaymentSignature } from '@/lib/razorpay';
import { authorizeOrderPayment } from '@/lib/payment-auth';

const schema = z.object({
  orderId: z.string(),
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
  checkoutToken: z.string().optional(),
});

export async function POST(req: Request) {
  if (!razorpayConfigured()) {
    return NextResponse.json({ error: 'Razorpay not configured' }, { status: 503 });
  }

  try {
    const body = schema.parse(await req.json());
    const order = await prisma.order.findUnique({ where: { id: body.orderId } });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    if (!(await authorizeOrderPayment(order, body.checkoutToken))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (order.status === 'paid') {
      return NextResponse.json({ order, verified: true, alreadyPaid: true });
    }
    if (order.status === 'cancelled') {
      return NextResponse.json({ error: 'Order cancelled' }, { status: 400 });
    }
    if (order.razorpayOrderId && order.razorpayOrderId !== body.razorpayOrderId) {
      return NextResponse.json({ error: 'Order mismatch' }, { status: 400 });
    }

    const ok = verifyPaymentSignature({
      orderId: body.razorpayOrderId,
      paymentId: body.razorpayPaymentId,
      signature: body.razorpaySignature,
    });
    if (!ok) return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'paid',
        razorpayOrderId: body.razorpayOrderId,
        razorpayPaymentId: body.razorpayPaymentId,
      },
      include: { items: true },
    });

    return NextResponse.json({ order: updated, verified: true });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
