import Link from 'next/link';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';
import { formatDate, inr, shortId } from '@/lib/format';
import { StatusBadge } from '@/components/StatusBadge';
import { backfillGuestOrders, customerOrderWhere } from '@/lib/orders-access';

export const dynamic = 'force-dynamic';

export default async function AccountHomePage() {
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

  const recent = orders.slice(0, 5);
  const totalSpent = orders
    .filter((o) => !['cancelled', 'pending'].includes(o.status))
    .reduce((s, o) => s + o.total, 0);
  const open = orders.filter((o) => ['pending', 'paid', 'packing', 'shipped'].includes(o.status)).length;

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-wide">Your account</h1>
      <p className="mt-2 text-sm text-stone">Track orders, review purchases, and manage your profile.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="border border-white/10 bg-forest/40 p-4">
          <p className="text-xs uppercase tracking-wider text-stone">Orders</p>
          <p className="mt-2 font-display text-3xl font-bold">{orders.length}</p>
        </div>
        <div className="border border-white/10 bg-forest/40 p-4">
          <p className="text-xs uppercase tracking-wider text-stone">In progress</p>
          <p className="mt-2 font-display text-3xl font-bold">{open}</p>
        </div>
        <div className="border border-white/10 bg-forest/40 p-4">
          <p className="text-xs uppercase tracking-wider text-stone">Paid total</p>
          <p className="mt-2 font-display text-3xl font-bold">{inr(totalSpent)}</p>
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-bold">Recent orders</h2>
        <Link href="/account/orders" className="text-sm text-signal hover:underline">
          View all
        </Link>
      </div>

      {!orders.length ? (
        <div className="mt-4 border border-dashed border-white/15 p-8 text-center">
          <p className="text-stone">No orders yet.</p>
          <Link href="/" className="mt-4 inline-block rounded bg-signal px-4 py-2 text-sm font-semibold text-night">
            Browse the shop
          </Link>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-white/10 border border-white/10">
          {recent.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
              <div>
                <Link href={`/account/orders/${o.id}`} className="font-semibold hover:text-signal">
                  Order #{shortId(o.id)}
                </Link>
                <p className="mt-1 text-xs text-stone">
                  {formatDate(o.createdAt)} · {o.items.length} item{o.items.length === 1 ? '' : 's'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={o.status} />
                <span className="font-semibold">{inr(o.total)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
