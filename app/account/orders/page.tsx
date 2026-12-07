import Link from 'next/link';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';
import { formatDate, inr, shortId } from '@/lib/format';
import { StatusBadge } from '@/components/StatusBadge';
import { backfillGuestOrders, customerOrderWhere } from '@/lib/orders-access';

export const dynamic = 'force-dynamic';

export default async function AccountOrdersPage() {
  const session = await getSession();
  const email = (session!.user!.email || '').toLowerCase().trim();
  const userId = session!.user!.id;
  await backfillGuestOrders(userId, email);
  const where = await customerOrderWhere(userId, email);

  const orders = await prisma.order.findMany({
    where,
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-wide">Orders</h1>
      <p className="mt-2 text-sm text-stone">Orders placed while signed in, plus guest checkouts after you created this account.</p>

      {!orders.length ? (
        <div className="mt-8 border border-dashed border-white/15 p-8 text-center">
          <p className="text-stone">You have not placed any orders yet.</p>
          <Link href="/" className="mt-4 inline-block text-sm text-signal hover:underline">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto border border-white/10">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-white/10 bg-black/20 text-xs uppercase tracking-wider text-stone">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-white/5 hover:bg-white/[0.03]">
                  <td className="px-4 py-4">
                    <Link href={`/account/orders/${o.id}`} className="font-semibold hover:text-signal">
                      #{shortId(o.id)}
                    </Link>
                  </td>
                  <td className="px-4 py-4 text-stone">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-4 text-stone">{o.items.length}</td>
                  <td className="px-4 py-4">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-4 py-4 text-right font-semibold">{inr(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
