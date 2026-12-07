import { getSession } from '@/lib/auth';
import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AccountProfilePage() {
  const session = await getSession();
  const user = await prisma.user.findUnique({
    where: { id: session!.user!.id },
    select: { email: true, name: true, role: true, createdAt: true },
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-wide">Profile</h1>
      <p className="mt-2 text-sm text-stone">Your customer account details.</p>

      <dl className="mt-8 max-w-lg divide-y divide-white/10 border border-white/10">
        <div className="grid gap-1 px-4 py-4 sm:grid-cols-[140px_1fr] sm:items-center">
          <dt className="text-xs uppercase tracking-wider text-stone">Name</dt>
          <dd className="font-semibold">{user?.name || '—'}</dd>
        </div>
        <div className="grid gap-1 px-4 py-4 sm:grid-cols-[140px_1fr] sm:items-center">
          <dt className="text-xs uppercase tracking-wider text-stone">Email</dt>
          <dd className="font-semibold">{user?.email}</dd>
        </div>
        <div className="grid gap-1 px-4 py-4 sm:grid-cols-[140px_1fr] sm:items-center">
          <dt className="text-xs uppercase tracking-wider text-stone">Account type</dt>
          <dd className="font-semibold capitalize">{user?.role === 'admin' ? 'Admin' : 'Customer'}</dd>
        </div>
        <div className="grid gap-1 px-4 py-4 sm:grid-cols-[140px_1fr] sm:items-center">
          <dt className="text-xs uppercase tracking-wider text-stone">Member since</dt>
          <dd className="font-semibold">
            {user?.createdAt
              ? user.createdAt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
              : '—'}
          </dd>
        </div>
      </dl>

      {user?.role === 'admin' && (
        <p className="mt-6 text-sm text-stone">
          You also have admin access →{' '}
          <a href="/admin" className="text-signal hover:underline">
            Open admin dashboard
          </a>
        </p>
      )}
    </div>
  );
}
