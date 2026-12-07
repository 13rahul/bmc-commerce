'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    if (!res.ok) {
      setLoading(false);
      const data = await res.json().catch(() => ({}));
      setError(typeof data.error === 'string' ? data.error : 'Could not register');
      return;
    }

    const login = await signIn('credentials', { email, password, redirect: false });
    setLoading(false);
    if (login?.error) {
      router.push('/login');
      return;
    }
    router.push('/account');
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <Link href="/" className="mb-6 text-sm text-stone hover:text-paper">
        ← Back to store
      </Link>
      <h1 className="font-display text-3xl font-extrabold">Create account</h1>
      <p className="mt-2 text-sm text-stone">Track orders and checkout faster next time.</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          Name
          <input
            className="mt-1 w-full rounded border border-stone/30 bg-forest px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </label>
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
            minLength={6}
            autoComplete="new-password"
            required
          />
        </label>
        {error && <p className="text-sm text-signal">{error}</p>}
        <button disabled={loading} className="w-full rounded bg-signal py-2.5 font-semibold text-night" type="submit">
          {loading ? 'Creating…' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-sm text-stone">
        Already have an account?{' '}
        <Link className="underline" href="/login">
          Sign in
        </Link>
      </p>
    </main>
  );
}
