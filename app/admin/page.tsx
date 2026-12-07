import Link from 'next/link';
import prisma from '@/lib/db';
import { formatDate, inr, shortId } from '@/lib/format';
import { StatusBadge } from '@/components/StatusBadge';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const [products, available, users, orders, pending, paidSum, recent] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { status: 'available' } }),
    prisma.user.count(),
    prisma.order.count(),
    prisma.order.count({ where: { status: 'pending' } }),
    prisma.order.aggregate({
      where: { status: { in: ['paid', 'packing', 'shipped', 'delivered'] } },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
  ]);

  const cards = [
    { label: 'Gross sales', value: inr(paidSum._sum.total || 0), href: '/admin/orders', hint: 'Paid + fulfilled' },
    { label: 'Orders', value: String(orders), href: '/admin/orders', hint: `${pending} awaiting payment` },
    { label: 'Products live', value: String(available), href: '/admin/products', hint: `${products} in catalogue` },
    { label: 'Customers', value: String(users), href: '/admin/users', hint: 'Registered accounts' },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-wide">Dashboard</h1>
          <p className="mt-2 text-sm text-stone">Orders, catalogue, and customers for the live demo store.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/orders" className="rounded border border-white/15 px-3 py-2 text-sm hover:bg-white/5">
            Manage orders
          </Link>
          <Link href="/admin/products" className="rounded bg-signal px-3 py-2 text-sm font-semibold text-night">
            Publish products
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="border border-white/10 bg-forest/40 p-5 hover:border-signal/40">
            <p className="text-xs uppercase tracking-wider text-stone">{c.label}</p>
            <p className="mt-2 font-display text-3xl font-bold">{c.value}</p>
            <p className="mt-2 text-xs text-stone">{c.hint}</p>
          </Link>
        ))}
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm text-signal hover:underline">
            View all
          </Link>
        </div>
        {!recent.length ? (
          <p className="border border-dashed border-white/15 p-8 text-center text-stone">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto border border-white/10">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-white/10 bg-black/20 text-xs uppercase tracking-wider text-stone">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id} className="border-b border-white/5">
                    <td className="px-4 py-3 font-semibold">#{shortId(o.id)}</td>
                    <td className="px-4 py-3">
                      <div>
                        {o.name} {o.lastname}
                      </div>
                      <div className="text-xs text-stone">{o.email}</div>
                    </td>
                    <td className="px-4 py-3 text-stone">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{inr(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
