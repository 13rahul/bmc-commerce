import prisma from '@/lib/db';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const [products, available, orders, users] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { status: 'available' } }),
    prisma.order.count(),
    prisma.user.count(),
  ]);

  const cards = [
    { label: 'Products', value: products, href: '/admin/products' },
    { label: 'Available to buy', value: available, href: '/admin/products' },
    { label: 'Orders', value: orders, href: '/admin/orders' },
    { label: 'Users', value: users, href: '/admin' },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold">Dashboard</h1>
      <p className="mt-2 text-stone">Publish products here — the existing site cart picks them up via API.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded border border-stone/20 bg-forest/50 p-5">
            <p className="text-xs uppercase tracking-widest text-stone">{c.label}</p>
            <p className="mt-2 font-display text-3xl font-bold">{c.value}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
