import Link from 'next/link';
import { redirect } from 'next/navigation';
import prisma from '@/lib/db';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function inr(paise: number) {
  return `₹${(paise / 100).toFixed(2)}`;
}

export default async function AccountOrdersPage() {
  const session = await getSession();
  if (!session?.user?.email) redirect('/login?callbackUrl=/account/orders');

  const orders = await prisma.order.findMany({
    where: {
      OR: [{ userId: session.user.id }, { email: session.user.email }],
    },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-12">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="font-display text-3xl font-extrabold">Your orders</h1>
        <Link href="/checkout" className="text-sm text-stone underline">
          Checkout
        </Link>
      </div>
      <p className="mt-2 text-sm text-stone">Signed in as {session.user.email}</p>
      {!orders.length && <p className="mt-8 text-stone">No orders yet.</p>}
      <ul className="mt-8 space-y-4">
        {orders.map((o) => (
          <li key={o.id} className="rounded border border-stone/20 bg-forest/40 p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <strong className="text-sm">{o.id}</strong>
              <span className="text-signal">{inr(o.total)}</span>
            </div>
            <p className="mt-1 text-xs uppercase tracking-wider text-stone">
              {o.status} · {o.createdAt.toISOString().slice(0, 16).replace('T', ' ')}
            </p>
            <ul className="mt-3 text-sm text-stone">
              {o.items.map((i) => (
                <li key={i.id}>
                  {i.quantity}× {i.name}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </main>
  );
}
