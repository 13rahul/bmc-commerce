import Link from 'next/link';

export function PolicyLayout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 py-12">
      <p className="text-xs uppercase tracking-[0.2em] text-stone">Beard Man Company</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold">{title}</h1>
      <div className="prose-invert mt-8 space-y-4 text-sm leading-relaxed text-stone">{children}</div>
      <p className="mt-10 text-sm">
        <Link className="underline" href={process.env.FRONTEND_ORIGIN || 'http://localhost:8080/'}>
          Back to site
        </Link>
        {' · '}
        <Link className="underline" href="/shipping">
          Shipping
        </Link>
        {' · '}
        <Link className="underline" href="/returns">
          Returns
        </Link>
        {' · '}
        <Link className="underline" href="/privacy">
          Privacy
        </Link>
        {' · '}
        <Link className="underline" href="/terms">
          Terms
        </Link>
        {' · '}
        <Link className="underline" href="/faq">
          FAQ
        </Link>
      </p>
    </main>
  );
}
