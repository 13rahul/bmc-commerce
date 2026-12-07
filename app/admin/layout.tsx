import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SignOutButton } from '@/components/SignOutButton';
import { getSession } from '@/lib/auth';

const nav = [
  { href: '/admin', label: 'Home' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/users', label: 'Customers' },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session?.user) redirect('/login?callbackUrl=/admin');
  if ((session.user as { role?: string }).role !== 'admin') redirect('/account');

  return (
    <div className="min-h-screen bg-night lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-white/10 bg-black/40 lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="px-5 py-5">
          <Link href="/admin" className="font-display text-sm font-extrabold tracking-wide">
            BMC ADMIN
          </Link>
          <p className="mt-1 text-xs text-stone">Store operations</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap px-3 py-2 text-sm text-stone hover:bg-white/5 hover:text-paper"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-white/10 px-5 py-4 lg:block">
          <Link href="/" className="block text-sm text-stone hover:text-paper">
            View storefront
          </Link>
          <Link href="/account" className="mt-2 block text-sm text-stone hover:text-paper">
            Customer account
          </Link>
          <div className="mt-3">
            <SignOutButton />
          </div>
        </div>
      </aside>

      <div>
        <header className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6 lg:hidden">
          <Link href="/" className="text-sm text-stone">
            Storefront
          </Link>
          <SignOutButton />
        </header>
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</div>
      </div>
    </div>
  );
}
