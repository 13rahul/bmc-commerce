'use client';

import { FormEvent, Suspense, useState } from 'react';
import { getSession, signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { safeCallbackUrl } from '@/lib/safe-callback';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await signIn('credentials', { email: email.toLowerCase().trim(), password, redirect: false });
    if (res?.error) {
      setLoading(false);
      setError('Invalid email or password');
      return;
    }

    const session = await getSession();
    const role = (session?.user as { role?: string } | undefined)?.role;
    const fallback = role === 'admin' ? '/admin' : '/account';
    const dest = safeCallbackUrl(params.get('callbackUrl'), fallback);
    router.push(dest);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <label className="block text-sm">
        Email
        <input
          className="mt-1 w-full rounded border border-stone/30 bg-forest px-3 py-2"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
      </label>
      <label className="block text-sm">
        Password
        <input
          className="mt-1 w-full rounded border border-stone/30 bg-forest px-3 py-2"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </label>
      {error && <p className="text-sm text-signal">{error}</p>}
      <button disabled={loading} className="w-full rounded bg-signal py-2.5 font-semibold text-night" type="submit">
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <Link href="/" className="mb-6 text-sm text-stone hover:text-paper">
        ← Back to store
      </Link>
      <h1 className="font-display text-3xl font-extrabold">Sign in</h1>
      <p className="mt-2 text-sm text-stone">
        Customers go to their account. Admins open the store dashboard.
      </p>
      <Suspense fallback={<p className="mt-8 text-stone">Loading…</p>}>
        <LoginForm />
      </Suspense>
      <p className="mt-6 text-sm text-stone">
        New here?{' '}
        <Link className="text-paper underline" href="/register">
          Create a customer account
        </Link>
      </p>
    </main>
  );
}
