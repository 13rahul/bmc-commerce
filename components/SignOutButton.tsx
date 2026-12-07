'use client';

import { signOut } from 'next-auth/react';

export function SignOutButton({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: '/' })}
      className={className || 'text-sm text-stone hover:text-paper'}
    >
      Sign out
    </button>
  );
}
