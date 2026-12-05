import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="flex items-center gap-6 border-b border-stone/20 bg-forest/80 px-6 py-4">
        <Link href="/admin" className="font-display text-sm font-extrabold tracking-wider">
          BMC ADMIN
        </Link>
        <nav className="flex gap-4 text-sm text-stone">
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/products">Products</Link>
          <Link href="/admin/orders">Orders</Link>
          <Link href="/admin/users">Users</Link>
          <Link href="/account/orders">My orders</Link>
          <Link href={process.env.FRONTEND_ORIGIN || 'http://localhost:8080/'}>View site</Link>
        </nav>
      </header>
      <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
    </div>
  );
}
