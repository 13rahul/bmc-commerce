import Link from 'next/link';
import { SignOutButton } from '@/components/SignOutButton';

const links = [
  { href: '/account', label: 'Overview' },
  { href: '/account/orders', label: 'Orders' },
  { href: '/account/profile', label: 'Profile' },
];

export function AccountShell({
  email,
  name,
  children,
}: {
  email: string;
  name?: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-night">
      <header className="border-b border-white/10 bg-black/30">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <Link href="/" className="font-display text-sm font-extrabold tracking-wide">
              BEARD MAN COMPANY
            </Link>
            <p className="mt-0.5 text-xs text-stone">Customer account</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-stone hover:text-paper">
              Continue shopping
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-6">
          <div className="border border-white/10 bg-forest/40 p-4">
            <p className="font-display text-lg font-bold">{name || 'Customer'}</p>
            <p className="mt-1 break-all text-xs text-stone">{email}</p>
          </div>
          <nav className="flex flex-row gap-2 overflow-x-auto lg:flex-col lg:gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="whitespace-nowrap border border-transparent px-3 py-2 text-sm text-stone hover:border-white/10 hover:bg-white/5 hover:text-paper"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
