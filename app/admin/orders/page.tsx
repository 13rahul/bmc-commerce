import prisma from '@/lib/db';
import { OrderStatusForm } from './OrderStatusForm';

export const dynamic = 'force-dynamic';

function inr(paise: number) {
  return `₹${(paise / 100).toFixed(2)}`;
}

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold">Orders</h1>
      {!orders.length && <p className="mt-6 text-stone">No orders yet.</p>}
      <ul className="mt-8 space-y-4">
        {orders.map((o) => (
          <li key={o.id} className="rounded border border-stone/20 bg-forest/40 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <strong>{o.name} {o.lastname}</strong>
              <span className="text-signal">{inr(o.total)}</span>
            </div>
            <p className="mt-1 text-xs text-stone">
              {o.email} · {o.phone} · {o.createdAt.toISOString().slice(0, 16).replace('T', ' ')}
              {o.razorpayPaymentId ? ` · Razorpay ${o.razorpayPaymentId}` : ''}
            </p>
            <ul className="mt-3 text-sm text-stone">
              {o.items.map((i) => (
                <li key={i.id}>
                  {i.quantity}× {i.name}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-stone">
              {o.address}, {o.city} {o.postalCode}
            </p>
            <OrderStatusForm orderId={o.id} status={o.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}
