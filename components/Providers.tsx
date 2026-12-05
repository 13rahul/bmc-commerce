'use client';

import { SessionProvider } from 'next-auth/react';

const authBasePath = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/api/auth`.replace(
  /\/{2,}/g,
  '/'
);

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider basePath={authBasePath}>{children}</SessionProvider>;
}
