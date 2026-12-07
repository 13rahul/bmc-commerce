import Link from 'next/link';
import prisma from '@/lib/db';
import { formatDate, inr, shortId } from '@/lib/format';
import { StatusBadge } from '@/components/StatusBadge';
import { OrderStatusForm } from './OrderStatusForm';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { items: true, user: { select: { id: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-wide">Orders</h1>
      <p className="mt-2 text-sm text-stone">Update fulfilment status as you process each order.</p>

      {!orders.length ? (
        <p className="mt-8 border border-dashed border-white/15 p-8 text-center text-stone">No orders yet.</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((o) => (
            <li key={o.id} className="border border-white/10 bg-forest/30 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-lg font-bold">#{shortId(o.id)}</h2>
                    <StatusBadge status={o.status} />
                  </div>
                  <p className="mt-1 text-sm">
                    {o.name} {o.lastname} · {o.email} · {o.phone}
                  </p>
                  <p className="mt-1 text-xs text-stone">{formatDate(o.createdAt)}</p>
                </div>
                <p className="font-display text-2xl font-bold text-signal">{inr(o.total)}</p>
              </div>

              <ul className="mt-4 space-y-1 text-sm text-stone">
                {o.items.map((i) => (
                  <li key={i.id}>
                    {i.quantity}× {i.name} · {inr(i.unitPrice)}
                  </li>
                ))}
              </ul>

              <p className="mt-3 text-sm text-stone">
                Ship to: {o.address}
                {o.apartment ? `, ${o.apartment}` : ''}, {o.city}
                {o.state ? `, ${o.state}` : ''} {o.postalCode}
              </p>
              {o.razorpayPaymentId && (
                <p className="mt-2 text-xs text-stone">Razorpay payment: {o.razorpayPaymentId}</p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <OrderStatusForm orderId={o.id} status={o.status} />
                {o.userId && (
                  <Link href="/admin/users" className="text-xs text-stone underline">
                    Linked account
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
