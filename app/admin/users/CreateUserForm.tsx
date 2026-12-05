'use client';

import { FormEvent, useState } from 'react';

export function CreateUserForm() {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    const fd = new FormData(e.currentTarget);
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: fd.get('email'),
        password: fd.get('password'),
        name: fd.get('name') || undefined,
        role: fd.get('role') || 'user',
      }),
    });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setMsg(typeof data.error === 'string' ? data.error : 'Could not create user');
      return;
    }
    setMsg('User created');
    e.currentTarget.reset();
    location.reload();
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-xl gap-3 rounded border border-stone/20 bg-forest/40 p-4 sm:grid-cols-2">
      <input name="name" placeholder="Name" className="rounded border border-stone/30 bg-night px-3 py-2 text-sm" />
      <input name="email" type="email" required placeholder="Email" className="rounded border border-stone/30 bg-night px-3 py-2 text-sm" />
      <input name="password" type="password" required minLength={6} placeholder="Password" className="rounded border border-stone/30 bg-night px-3 py-2 text-sm" />
      <select name="role" className="rounded border border-stone/30 bg-night px-3 py-2 text-sm">
        <option value="user">user</option>
        <option value="admin">admin</option>
      </select>
      <button disabled={busy} type="submit" className="rounded bg-signal px-3 py-2 text-sm font-semibold text-night sm:col-span-2">
        {busy ? 'Creating…' : 'Create user'}
      </button>
      {msg && <p className="text-xs text-stone sm:col-span-2">{msg}</p>}
    </form>
  );
}
