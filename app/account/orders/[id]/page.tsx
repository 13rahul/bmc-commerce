import Link from 'next/link';
import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';
import { formatDate, inr, shortId } from '@/lib/format';
import { StatusBadge } from '@/components/StatusBadge';
import { ResumePaymentButton } from '@/components/ResumePaymentButton';
import { backfillGuestOrders, customerOrderWhere } from '@/lib/orders-access';
import { mintCheckoutToken } from '@/lib/checkout-token';
import { razorpayConfigured } from '@/lib/razorpay';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export default async function AccountOrderDetailPage({ params }: Props) {
  const { id } = await params;
  const session = await getSession();
  const email = (session!.user!.email || '').toLowerCase().trim();
  const userId = session!.user!.id;
  await backfillGuestOrders(userId, email);
  const where = await customerOrderWhere(userId, email);

  const order = await prisma.order.findFirst({
    where: { AND: [{ id }, where] },
    include: { items: true },
  });
  if (!order) notFound();

  const canResume = order.status === 'pending' && razorpayConfigured();
  const checkoutToken = canResume ? mintCheckoutToken(order.id) : null;

  return (
    <div>
      <p className="text-sm text-stone">
        <Link href="/account/orders" className="hover:text-paper">
          Orders
        </Link>
        <span className="mx-2 opacity-40">/</span>
        <span>#{shortId(order.id)}</span>
      </p>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-wide">Order #{shortId(order.id)}</h1>
          <p className="mt-2 text-sm text-stone">Placed {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section className="border border-white/10 bg-forest/30 p-5 lg:col-span-2">
          <h2 className="font-display text-lg font-bold">Items</h2>
          <ul className="mt-4 divide-y divide-white/10">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-semibold">{i.name}</p>
                  <p className="text-stone">Qty {i.quantity}</p>
                </div>
                <p className="font-semibold">{inr(i.unitPrice * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-sm">
            <span className="text-stone">Order total</span>
            <span className="font-display text-xl font-bold">{inr(order.total)}</span>
          </div>
        </section>

        <section className="space-y-4">
          <div className="border border-white/10 bg-forest/30 p-5">
            <h2 className="font-display text-lg font-bold">Shipping</h2>
            <p className="mt-3 text-sm">
              {order.name} {order.lastname}
            </p>
            <p className="mt-1 text-sm text-stone">
              {order.address}
              {order.apartment ? `, ${order.apartment}` : ''}
              <br />
              {order.city}
              {order.state ? `, ${order.state}` : ''} {order.postalCode}
              <br />
              {order.country}
            </p>
            <p className="mt-3 text-sm text-stone">{order.phone}</p>
            <p className="text-sm text-stone">{order.email}</p>
          </div>
          <div className="border border-white/10 bg-forest/30 p-5">
            <h2 className="font-display text-lg font-bold">Payment</h2>
            <p className="mt-3 text-sm text-stone">
              {order.razorpayPaymentId
                ? `Paid · ${order.razorpayPaymentId}`
                : order.status === 'pending'
                  ? 'Awaiting payment'
                  : 'No Razorpay reference'}
            </p>
            {canResume && checkoutToken && <ResumePaymentButton orderId={order.id} checkoutToken={checkoutToken} />}
          </div>
        </section>
      </div>
    </div>
  );
}
