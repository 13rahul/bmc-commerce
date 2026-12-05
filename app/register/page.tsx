'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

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
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'Could not register');
      return;
    }
    router.push('/login');
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <h1 className="font-display text-3xl font-extrabold">Create account</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          Name
          <input className="mt-1 w-full rounded border border-stone/30 bg-forest px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block text-sm">
          Email
          <input className="mt-1 w-full rounded border border-stone/30 bg-forest px-3 py-2" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="block text-sm">
          Password
          <input className="mt-1 w-full rounded border border-stone/30 bg-forest px-3 py-2" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
        </label>
        {error && <p className="text-sm text-signal">{typeof error === 'string' ? error : 'Check your details'}</p>}
        <button disabled={loading} className="w-full rounded bg-signal py-2 font-semibold text-night" type="submit">
          {loading ? 'Creating…' : 'Register'}
        </button>
      </form>
      <p className="mt-6 text-sm text-stone">
        Already have an account? <Link className="underline" href="/login">Sign in</Link>
      </p>
    </main>
  );
}
