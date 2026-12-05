'use client';

import { useState } from 'react';

export function UserRoleForm({ userId, role }: { userId: string; role: string }) {
  const [value, setValue] = useState(role);
  const [busy, setBusy] = useState(false);

  async function onChange(next: string) {
    setValue(next);
    setBusy(true);
    await fetch(`/api/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: next }),
    });
    setBusy(false);
  }

  return (
    <select
      disabled={busy}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded border border-stone/30 bg-forest px-2 py-1 text-xs"
    >
      <option value="user">user</option>
      <option value="admin">admin</option>
    </select>
  );
}
