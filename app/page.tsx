import Link from 'next/link';

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-xs uppercase tracking-[0.2em] text-stone">Beard Man Company · Commerce</p>
      <h1 className="font-display text-4xl font-extrabold tracking-wide">Store backend is running</h1>
      <p className="text-stone">
        The marketing site stays on port 8080 with its existing design. This app serves APIs, admin, login and checkout.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link className="rounded bg-signal px-4 py-2 font-semibold text-night" href="http://localhost:8080/">
          Open site
        </Link>
        <Link className="rounded border border-stone/40 px-4 py-2" href="/admin">
          Admin
        </Link>
        <Link className="rounded border border-stone/40 px-4 py-2" href="/login">
          Login
        </Link>
        <Link className="rounded border border-stone/40 px-4 py-2" href="/checkout">
          Checkout
        </Link>
      </div>
    </main>
  );
}
