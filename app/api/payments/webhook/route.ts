import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { razorpayConfigured, verifyWebhookSignature } from '@/lib/razorpay';

export async function POST(req: Request) {
  if (!razorpayConfigured()) {
    return NextResponse.json({ error: 'Razorpay not configured' }, { status: 503 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature');
  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: { payment?: { entity?: { order_id?: string; id?: string; status?: string } } };
    };

    if (event.event === 'payment.captured') {
      const entity = event.payload?.payment?.entity;
      const razorpayOrderId = entity?.order_id;
      const paymentId = entity?.id;
      if (razorpayOrderId && paymentId) {
        const order = await prisma.order.findFirst({ where: { razorpayOrderId } });
        if (order && order.status === 'pending') {
          await prisma.order.update({
            where: { id: order.id },
            data: { status: 'paid', razorpayPaymentId: paymentId },
          });
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Webhook failed' }, { status: 500 });
  }
}
